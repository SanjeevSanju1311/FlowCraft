import { KNOWLEDGE_DATASET, LOCAL_BLUEPRINTS, type LocalFlowBlueprint } from '../data/assistantDataset';
import { DIAGRAM_TEMPLATES } from '../data/templates';
import type { AssistantAction, AssistantMessage, FlowEdge, FlowNode, ShapeType } from '../types/diagram';
import { createFlowEdge, createFlowNode, generateId } from '../utils/helpers';
import { autoLayoutAndRoute } from '../utils/layout';

export interface AssistantContext {
  inEditor: boolean;
  diagramTitle?: string;
  nodes: FlowNode[];
  edges: FlowEdge[];
}

export interface CanvasAuditReport {
  nodeCount: number;
  edgeCount: number;
  startNodes: FlowNode[];
  endNodes: FlowNode[];
  decisionNodes: FlowNode[];
  orphanNodes: FlowNode[];
  deadEndNodes: FlowNode[];
  underBranchedDecisions: FlowNode[];
  unlabeledDecisionEdges: FlowEdge[];
  hasCycle: boolean;
  issues: string[];
  strengths: string[];
}

const SYNONYMS: Record<string, string[]> = {
  login: ['signin', 'sign-in', 'auth', 'authentication', 'credentials'],
  signup: ['register', 'registration', 'onboarding', 'account'],
  cicd: ['ci', 'cd', 'pipeline', 'deploy', 'deployment', 'devops', 'release'],
  api: ['rest', 'http', 'endpoint', 'backend', 'server', 'request'],
  shopping: ['ecommerce', 'e-commerce', 'checkout', 'cart', 'store', 'order'],
  audit: ['analyze', 'check', 'review', 'inspect', 'validate', 'diagnose', 'lint', 'health'],
  explain: ['summarize', 'describe', 'walkthrough', 'read', 'understand'],
  layout: ['arrange', 'tidy', 'organize', 'beautify', 'align', 'clean'],
  generate: ['create', 'build', 'make', 'draw', 'design', 'flowchart', 'diagram'],
  shortcut: ['shortcuts', 'hotkey', 'hotkeys', 'keyboard', 'keys'],
  export: ['download', 'save as', 'pdf', 'png', 'svg', 'jpeg', 'json'],
};

function tokenize(input: string): string[] {
  const base = input
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 1);
  const expanded = new Set<string>(base);
  for (const token of base) {
    for (const [canon, alts] of Object.entries(SYNONYMS)) {
      if (token === canon || alts.includes(token)) {
        expanded.add(canon);
        alts.forEach((a) => expanded.add(a));
      }
    }
  }
  return Array.from(expanded);
}

function inferShapeFromText(text: string, isFirst: boolean, isLast: boolean): ShapeType {
  const lower = text.toLowerCase().trim();
  if (
    /^(start|begin|end|finish|stop|done|exit|complete|completed)\b/.test(lower) ||
    isFirst && /\b(start|open|trigger|kickoff|click|visit|receive)\b/.test(lower) ||
    isLast && /\b(end|done|complete|finish|close|redirect|confirmed)\b/.test(lower)
  ) {
    return 'start-end';
  }
  if (
    lower.endsWith('?') ||
    /^(if|is|are|has|have|can|does|do|check if|valid|verify if|whether)\b/.test(lower)
  ) {
    return 'decision';
  }
  if (/\b(db|database|sql|table|store|persist|save record|query|lookup|archive|redis|cache)\b/.test(lower)) {
    return 'database';
  }
  if (/\b(enter|type|form|submit|user input|credentials|password|email)\b/.test(lower)) {
    return 'manual-input';
  }
  if (/\b(read|input|output|print|display|return|show|response|400|401|404|200)\b/.test(lower)) {
    return 'input-output';
  }
  if (/\b(document|report|pdf|invoice|receipt|email|letter|ticket|postmortem|notify|notification)\b/.test(lower)) {
    return 'document';
  }
  if (/\b(wait|delay|sleep|timeout|schedule|queue|pause)\b/.test(lower)) {
    return 'delay';
  }
  if (/\b(init|initialize|setup|prepare|define|configure)\b/.test(lower)) {
    return 'preparation';
  }
  if (/\b(subprocess|module|service|gateway|committee|review|tests|verify token)\b/.test(lower)) {
    return 'subprocess';
  }
  return 'process';
}

function buildGraphFromBlueprint(blueprint: LocalFlowBlueprint): {
  title: string;
  nodes: FlowNode[];
  edges: FlowEdge[];
} {
  const idPrefix = generateId('ai');
  const idMap = new Map<string, string>();
  const rawNodes = blueprint.nodes.map((spec, idx) => {
    const newId = `${idPrefix}_${spec.id}`;
    idMap.set(spec.id, newId);
    return createFlowNode(spec.shape, { x: 0, y: idx * 110 }, spec.label, newId);
  });

  const rawEdges = blueprint.edges.map((spec, idx) =>
    createFlowEdge({
      id: `${idPrefix}_e_${idx}`,
      source: idMap.get(spec.source) || spec.source,
      target: idMap.get(spec.target) || spec.target,
      label: spec.label,
      strokeColor: '#111827',
    })
  );

  const { nodes, edges } = autoLayoutAndRoute(rawNodes, rawEdges, 'TB');
  return { title: blueprint.title, nodes, edges };
}

/**
 * Parses explicit arrow chains like "Start -> Input Data -> Valid? -> Yes: Save DB -> End | No: Show Error -> End"
 * or multiline numbered/bulleted steps into a live FlowNode[] / FlowEdge[] graph.
 */
function parseCustomFlowFromText(rawText: string): {
  title: string;
  nodes: FlowNode[];
  edges: FlowEdge[];
} | null {
  const hasArrows = /->|→|=>/.test(rawText);
  const lines = rawText
    .split(/\n+/)
    .map((l) => l.trim())
    .filter(Boolean);
  const hasStepList = lines.length >= 3 && lines.filter((l) => /^(\d+[.)]|[-*•])\s+/.test(l)).length >= 2;

  if (!hasArrows && !hasStepList) return null;

  const nodes: FlowNode[] = [];
  const edges: FlowEdge[] = [];
  const labelToId = new Map<string, string>();
  const prefix = generateId('custom');

  const getOrCreateNode = (rawLabel: string, isFirst: boolean, isLast: boolean): string => {
    const cleaned = rawLabel.replace(/^(\d+[.)]|[-*•])\s+/, '').trim();
    const key = cleaned.toLowerCase();
    const existing = labelToId.get(key);
    if (existing) return existing;
    const id = `${prefix}_n_${nodes.length + 1}`;
    const shape = inferShapeFromText(cleaned, isFirst, isLast);
    nodes.push(createFlowNode(shape, { x: 0, y: nodes.length * 110 }, cleaned, id));
    labelToId.set(key, id);
    return id;
  };

  if (hasArrows) {
    // Support parallel branches separated by "|" or newlines
    const branches = rawText
      .split(/\||\n+/)
      .map((b) => b.trim())
      .filter((b) => /->|→|=>/.test(b));

    let lastDecisionId: string | null = null;

    branches.forEach((branch, branchIdx) => {
      const segments = branch
        .split(/->|→|=>/)
        .map((s) => s.trim())
        .filter(Boolean);
      let prevId: string | null = null;

      segments.forEach((seg, segIdx) => {
        const labelMatch = seg.match(/^(yes|no|true|false|valid|invalid|pass|fail)\s*:\s*(.+)$/i);
        let edgeLabel: string | undefined;
        let stepText = seg;

        if (labelMatch) {
          edgeLabel = labelMatch[1].charAt(0).toUpperCase() + labelMatch[1].slice(1).toLowerCase();
          stepText = labelMatch[2].trim();
          if (segIdx === 0 && lastDecisionId) {
            prevId = lastDecisionId;
          }
        }

        const isFirst = branchIdx === 0 && segIdx === 0;
        const isLast = segIdx === segments.length - 1;
        const currentId = getOrCreateNode(stepText, isFirst, isLast);

        const createdNode = nodes.find((n) => n.id === currentId);
        if (createdNode?.data.shape === 'decision') {
          lastDecisionId = currentId;
        }

        if (prevId && prevId !== currentId) {
          edges.push(
            createFlowEdge({
              id: `${prefix}_e_${edges.length + 1}`,
              source: prevId,
              target: currentId,
              label: edgeLabel,
              strokeColor: '#111827',
            })
          );
        }
        prevId = currentId;
      });
    });
  } else {
    // Multiline numbered/bulleted steps
    const steps = lines.map((l) => l.replace(/^(\d+[.)]|[-*•])\s+/, '').trim()).filter(Boolean);
    let prevId: string | null = null;
    steps.forEach((step, idx) => {
      const currentId = getOrCreateNode(step, idx === 0, idx === steps.length - 1);
      if (prevId) {
        edges.push(
          createFlowEdge({
            id: `${prefix}_e_${edges.length + 1}`,
            source: prevId,
            target: currentId,
            strokeColor: '#111827',
          })
        );
      }
      prevId = currentId;
    });
  }

  if (nodes.length < 2) return null;

  const layouted = autoLayoutAndRoute(nodes, edges, 'TB');
  return {
    title: 'Custom Synthesized Flow',
    nodes: layouted.nodes,
    edges: layouted.edges,
  };
}

export function analyzeCanvasGraph(nodes: FlowNode[], edges: FlowEdge[]): CanvasAuditReport {
  const incoming = new Map<string, FlowEdge[]>();
  const outgoing = new Map<string, FlowEdge[]>();

  nodes.forEach((n) => {
    incoming.set(n.id, []);
    outgoing.set(n.id, []);
  });

  edges.forEach((e) => {
    incoming.get(e.source);
    if (outgoing.has(e.source)) outgoing.get(e.source)!.push(e);
    if (incoming.has(e.target)) incoming.get(e.target)!.push(e);
  });

  const nonAnnotations = nodes.filter((n) => n.data.shape !== 'annotation');
  const startNodes = nonAnnotations.filter(
    (n) =>
      n.data.shape === 'start-end' &&
      ((incoming.get(n.id)?.length || 0) === 0 || /start|begin|open|kickoff|insert/i.test(n.data.label))
  );
  const endNodes = nonAnnotations.filter(
    (n) =>
      n.data.shape === 'start-end' &&
      ((outgoing.get(n.id)?.length || 0) === 0 || /end|finish|done|complete|close/i.test(n.data.label))
  );
  const decisionNodes = nonAnnotations.filter((n) => n.data.shape === 'decision');

  const orphanNodes = nonAnnotations.filter(
    (n) => (incoming.get(n.id)?.length || 0) === 0 && (outgoing.get(n.id)?.length || 0) === 0
  );
  const deadEndNodes = nonAnnotations.filter(
    (n) =>
      n.data.shape !== 'start-end' &&
      (incoming.get(n.id)?.length || 0) > 0 &&
      (outgoing.get(n.id)?.length || 0) === 0
  );
  const underBranchedDecisions = decisionNodes.filter(
    (n) => (outgoing.get(n.id)?.length || 0) < 2
  );
  const unlabeledDecisionEdges = decisionNodes.flatMap((n) =>
    (outgoing.get(n.id) || []).filter((e) => !e.label || String(e.label).trim() === '')
  );

  // Detect cycle via DFS
  const visited = new Set<string>();
  const inStack = new Set<string>();
  let hasCycle = false;

  const dfs = (id: string) => {
    visited.add(id);
    inStack.add(id);
    for (const edge of outgoing.get(id) || []) {
      if (!visited.has(edge.target)) {
        dfs(edge.target);
      } else if (inStack.has(edge.target)) {
        hasCycle = true;
      }
    }
    inStack.delete(id);
  };
  for (const n of nonAnnotations) {
    if (!visited.has(n.id)) dfs(n.id);
  }

  const issues: string[] = [];
  const strengths: string[] = [];

  if (nonAnnotations.length === 0) {
    issues.push('Canvas is currently empty. Drag shapes from the left library or ask me to generate a flow.');
  } else {
    if (startNodes.length === 0) {
      issues.push('No Start terminator detected. Adding a Start/End shape makes the entry point explicit.');
    } else {
      strengths.push(`Clear entry point (${startNodes.map((n) => `"${n.data.label}"`).join(', ')}).`);
    }

    if (endNodes.length === 0) {
      issues.push('No End terminator detected. Every terminal branch should close with a Start/End shape.');
    } else {
      strengths.push(`Defined exit terminator (${endNodes.map((n) => `"${n.data.label}"`).join(', ')}).`);
    }

    if (orphanNodes.length > 0 && nonAnnotations.length > 1) {
      issues.push(
        `${orphanNodes.length} disconnected node${orphanNodes.length > 1 ? 's' : ''}: ${orphanNodes
          .slice(0, 3)
          .map((n) => `"${n.data.label}"`)
          .join(', ')}.`
      );
    }

    if (deadEndNodes.length > 0) {
      issues.push(
        `${deadEndNodes.length} non-terminal step${deadEndNodes.length > 1 ? 's have' : ' has'} no outgoing connector: ${deadEndNodes
          .slice(0, 3)
          .map((n) => `"${n.data.label}"`)
          .join(', ')}.`
      );
    }

    if (underBranchedDecisions.length > 0) {
      issues.push(
        `Decision node${underBranchedDecisions.length > 1 ? 's' : ''} missing a second branch: ${underBranchedDecisions
          .map((n) => `"${n.data.label}"`)
          .join(', ')}.`
      );
    }

    if (unlabeledDecisionEdges.length > 0) {
      issues.push(
        `${unlabeledDecisionEdges.length} decision branch connector${
          unlabeledDecisionEdges.length > 1 ? 's lack' : ' lacks'
        } a Yes/No or True/False label.`
      );
    } else if (decisionNodes.length > 0) {
      strengths.push('All decision branches carry explicit labels.');
    }

    if (hasCycle) {
      strengths.push('Contains a retry or iteration loop — verify an exit condition exists to avoid infinite loops.');
    }
  }

  return {
    nodeCount: nodes.length,
    edgeCount: edges.length,
    startNodes,
    endNodes,
    decisionNodes,
    orphanNodes,
    deadEndNodes,
    underBranchedDecisions,
    unlabeledDecisionEdges,
    hasCycle,
    issues,
    strengths,
  };
}

function narrateDiagram(nodes: FlowNode[], edges: FlowEdge[], title?: string): string {
  if (nodes.length === 0) {
    return 'Your canvas is currently empty. Add shapes from the Shape Library or ask me to generate a software or business flowchart.';
  }

  const nodeById = new Map(nodes.map((n) => [n.id, n]));
  const outgoing = new Map<string, FlowEdge[]>();
  const incomingCount = new Map<string, number>();

  nodes.forEach((n) => {
    outgoing.set(n.id, []);
    incomingCount.set(n.id, 0);
  });
  edges.forEach((e) => {
    outgoing.get(e.source)?.push(e);
    incomingCount.set(e.target, (incomingCount.get(e.target) || 0) + 1);
  });

  const roots = nodes.filter((n) => (incomingCount.get(n.id) || 0) === 0 && n.data.shape !== 'annotation');
  const startQueue = roots.length > 0 ? roots : [nodes[0]];
  const visited = new Set<string>();
  const steps: string[] = [];

  const queue: FlowNode[] = [...startQueue];
  while (queue.length > 0 && steps.length < 18) {
    const curr = queue.shift()!;
    if (visited.has(curr.id)) continue;
    visited.add(curr.id);

    const outs = outgoing.get(curr.id) || [];
    if (outs.length === 0) {
      steps.push(`• "${curr.data.label}" (${curr.data.shape}) terminates this branch.`);
    } else if (outs.length === 1) {
      const target = nodeById.get(outs[0].target);
      const via = outs[0].label ? ` [${outs[0].label}]` : '';
      steps.push(
        `• "${curr.data.label}" transitions${via} to "${target?.data.label || 'next step'}".`
      );
    } else {
      const branchSummary = outs
        .map((o) => {
          const target = nodeById.get(o.target);
          return `${o.label ? `[${o.label}] ` : ''}→ "${target?.data.label || 'next'}"`;
        })
        .join('; ');
      steps.push(`• "${curr.data.label}" branches: ${branchSummary}.`);
    }

    outs.forEach((o) => {
      const next = nodeById.get(o.target);
      if (next && !visited.has(next.id)) queue.push(next);
    });
  }

  return `Walkthrough of "${title || 'Current Flowchart'}" (${nodes.length} nodes, ${edges.length} connectors):\n\n${steps.join('\n')}`;
}

export function queryLocalAssistant(
  prompt: string,
  context: AssistantContext
): AssistantMessage {
  const trimmed = prompt.trim();
  const lower = trimmed.toLowerCase();
  const tokens = tokenize(trimmed);

  // 1. Check for explicit custom arrow or step-list flowchart synthesis
  const parsedCustom = parseCustomFlowFromText(trimmed);
  if (parsedCustom) {
    const actions: AssistantAction[] = context.inEditor
      ? [
          {
            id: generateId('act'),
            label: 'Replace Canvas With Flow',
            kind: 'replace-diagram',
            payload: parsedCustom,
          },
          {
            id: generateId('act'),
            label: 'Append to Canvas',
            kind: 'append-diagram',
            payload: parsedCustom,
          },
        ]
      : [
          {
            id: generateId('act'),
            label: 'Open in Editor',
            kind: 'replace-diagram',
            payload: parsedCustom,
          },
        ];

    return {
      id: generateId('msg'),
      role: 'assistant',
      timestamp: Date.now(),
      sourceTag: 'Flow Parser',
      content: `I parsed your custom workflow into ${parsedCustom.nodes.length} typed flowchart shapes and ${parsedCustom.edges.length} connectors using Dagre auto-layout.`,
      highlights: parsedCustom.nodes.slice(0, 6).map((n) => `${n.data.label} (${n.data.shape})`),
      actions,
    };
  }

  // 2. Check for live canvas audit / review intent
  const isAuditIntent = /\b(audit|analy[sz]e|check|review|validate|inspect|lint|health|diagnose|fix|issues|problems)\b/.test(
    lower
  );
  if (isAuditIntent && context.inEditor) {
    const report = analyzeCanvasGraph(context.nodes, context.edges);
    const actions: AssistantAction[] = [];

    if (context.nodes.length > 0) {
      actions.push({
        id: generateId('act'),
        label: 'Auto-Layout (Top-Down)',
        kind: 'auto-layout',
        payload: { direction: 'TB' },
      });
    }
    if (report.startNodes.length === 0 || report.endNodes.length === 0) {
      actions.push({
        id: generateId('act'),
        label: 'Add Missing Start/End',
        kind: 'add-missing-terminators',
      });
    }
    if (report.unlabeledDecisionEdges.length > 0) {
      actions.push({
        id: generateId('act'),
        label: 'Auto-Label Decision Branches',
        kind: 'label-decisions',
      });
    }
    if (context.nodes.length > 0) {
      actions.push({
        id: generateId('act'),
        label: 'Apply Clean Theme Palette',
        kind: 'apply-clean-palette',
      });
    }

    const summaryText =
      report.issues.length === 0
        ? `Your flowchart "${context.diagramTitle || 'Untitled'}" looks structurally sound (${report.nodeCount} nodes, ${report.edgeCount} connectors).`
        : `Graph audit for "${context.diagramTitle || 'Untitled'}" found ${report.issues.length} suggestion${
            report.issues.length > 1 ? 's' : ''
          } across ${report.nodeCount} nodes and ${report.edgeCount} connectors.`;

    return {
      id: generateId('msg'),
      role: 'assistant',
      timestamp: Date.now(),
      sourceTag: 'Diagram Audit',
      content: summaryText,
      highlights: [...report.issues, ...report.strengths],
      actions,
    };
  }

  // 3. Check for explain / narrate current diagram intent
  const isExplainIntent = /\b(explain|summarize|describe|walkthrough|read)\b/.test(lower) &&
    /\b(diagram|flowchart|flow|canvas|this|current|my)\b/.test(lower);
  if (isExplainIntent && context.inEditor) {
    return {
      id: generateId('msg'),
      role: 'assistant',
      timestamp: Date.now(),
      sourceTag: 'Diagram Summary',
      content: narrateDiagram(context.nodes, context.edges, context.diagramTitle),
      actions:
        context.nodes.length > 0
          ? [
              {
                id: generateId('act'),
                label: 'Auto-Layout Diagram',
                kind: 'auto-layout',
                payload: { direction: 'TB' },
              },
            ]
          : undefined,
    };
  }

  // 4. Check for direct auto-layout command
  if (/\b(auto[- ]?layout|arrange|tidy|clean up|organize)\b/.test(lower) && context.inEditor) {
    const dir = /\b(left|horizontal|lr)\b/.test(lower) ? 'LR' : 'TB';
    return {
      id: generateId('msg'),
      role: 'assistant',
      timestamp: Date.now(),
      sourceTag: 'Smart Layout',
      content: `I can arrange your ${context.nodes.length} nodes cleanly using FlowCraft's Dagre graph layout (${
        dir === 'LR' ? 'Left-to-Right' : 'Top-to-Bottom'
      }) while preserving every connector and pinned node.`,
      actions: [
        {
          id: generateId('act'),
          label: 'Auto-Layout Top-to-Bottom',
          kind: 'auto-layout',
          payload: { direction: 'TB' },
        },
        {
          id: generateId('act'),
          label: 'Auto-Layout Left-to-Right',
          kind: 'auto-layout',
          payload: { direction: 'LR' },
        },
      ],
    };
  }

  // 5. Score local blueprints + built-in templates for diagram generation requests
  const wantsGeneration = /\b(create|generate|build|make|draw|design|give me|show me|template|flowchart|flow|diagram|workflow|algorithm)\b/.test(
    lower
  );

  // Score blueprints
  let bestBlueprint: { bp: LocalFlowBlueprint; score: number } | null = null;
  for (const bp of LOCAL_BLUEPRINTS) {
    let score = 0;
    const titleLower = bp.title.toLowerCase();
    if (lower.includes(titleLower)) score += 10;
    for (const kw of bp.keywords) {
      if (lower.includes(kw)) score += 3;
      else if (tokens.includes(kw)) score += 2;
    }
    if (!bestBlueprint || score > bestBlueprint.score) {
      bestBlueprint = { bp, score };
    }
  }

  // Score templates
  let bestTemplate: { tpl: (typeof DIAGRAM_TEMPLATES)[number]; score: number } | null = null;
  for (const tpl of DIAGRAM_TEMPLATES) {
    let score = 0;
    const hay = `${tpl.title} ${tpl.category} ${tpl.description}`.toLowerCase();
    for (const token of tokens) {
      if (hay.includes(token)) score += 2;
    }
    if (lower.includes(tpl.title.toLowerCase())) score += 8;
    if (!bestTemplate || score > bestTemplate.score) {
      bestTemplate = { tpl, score };
    }
  }

  if (
    wantsGeneration &&
    ((bestBlueprint && bestBlueprint.score >= 3) || (bestTemplate && bestTemplate.score >= 4))
  ) {
    if (bestBlueprint && bestBlueprint.score >= (bestTemplate?.score || 0)) {
      const built = buildGraphFromBlueprint(bestBlueprint.bp);
      return {
        id: generateId('msg'),
        role: 'assistant',
        timestamp: Date.now(),
        sourceTag: `Blueprint · ${bestBlueprint.bp.domain}`,
        content: `Prepared "${built.title}" (${built.nodes.length} nodes, ${built.edges.length} connectors). ${bestBlueprint.bp.description}`,
        highlights: built.nodes.slice(0, 6).map((n) => `${n.data.label} (${n.data.shape})`),
        actions: context.inEditor
          ? [
              {
                id: generateId('act'),
                label: 'Replace Canvas',
                kind: 'replace-diagram',
                payload: built,
              },
              {
                id: generateId('act'),
                label: 'Append to Canvas',
                kind: 'append-diagram',
                payload: built,
              },
            ]
          : [
              {
                id: generateId('act'),
                label: 'Create & Open in Editor',
                kind: 'replace-diagram',
                payload: built,
              },
            ],
      };
    }

    if (bestTemplate) {
      const tpl = bestTemplate.tpl;
      const built = {
        title: tpl.title,
        nodes: tpl.nodes,
        edges: tpl.edges,
      };
      return {
        id: generateId('msg'),
        role: 'assistant',
        timestamp: Date.now(),
        sourceTag: `Template · ${tpl.category}`,
        content: `Found matching template "${tpl.title}" (${tpl.nodes.length} shapes, ${tpl.edges.length} connectors). ${tpl.description}`,
        highlights: tpl.nodes.slice(0, 6).map((n) => `${n.data.label} (${n.data.shape})`),
        actions: context.inEditor
          ? [
              {
                id: generateId('act'),
                label: 'Load Onto Canvas',
                kind: 'replace-diagram',
                payload: built,
              },
              {
                id: generateId('act'),
                label: 'Append to Canvas',
                kind: 'append-diagram',
                payload: built,
              },
            ]
          : [
              {
                id: generateId('act'),
                label: 'Open Editable Copy',
                kind: 'open-template',
                payload: { templateId: tpl.id },
              },
            ],
      };
    }
  }

  // 6. Score Knowledge Dataset articles (FlowCraft docs + Software engineering dataset)
  let bestArticle: { article: (typeof KNOWLEDGE_DATASET)[number]; score: number } | null = null;
  for (const article of KNOWLEDGE_DATASET) {
    let score = 0;
    const text = `${article.title} ${article.summary}`.toLowerCase();
    for (const kw of article.keywords) {
      if (lower.includes(kw)) score += 3;
      else if (tokens.includes(kw)) score += 2;
    }
    for (const tok of tokens) {
      if (text.includes(tok)) score += 1;
    }
    if (!bestArticle || score > bestArticle.score) {
      bestArticle = { article, score };
    }
  }

  if (bestArticle && bestArticle.score >= 3) {
    return {
      id: generateId('msg'),
      role: 'assistant',
      timestamp: Date.now(),
      sourceTag: `Guide · ${bestArticle.article.domain}`,
      content: `${bestArticle.article.title}: ${bestArticle.article.summary}`,
      highlights: bestArticle.article.bullets,
      actions:
        bestArticle.article.id === 'kb-flowcraft-layout' && context.inEditor && context.nodes.length > 0
          ? [
              {
                id: generateId('act'),
                label: 'Run Auto-Layout Now',
                kind: 'auto-layout',
                payload: { direction: 'TB' },
              },
            ]
          : undefined,
    };
  }

  // 7. Helpful fallback showing exact local capabilities
  return {
    id: generateId('msg'),
    role: 'assistant',
    timestamp: Date.now(),
    sourceTag: 'FlowCraft AI',
    content: 'Here are a few ways I can help you right now:',
    highlights: [
      'Generate software & process diagrams: try "Create a CI/CD pipeline", "Build a REST API lifecycle", "Cache-Aside pattern", "Login authentication", or "Binary search".',
      'Turn arrow syntax into a flowchart: try "Start -> Validate Order -> In Stock? -> Yes: Ship -> End | No: Notify User -> End".',
      context.inEditor
        ? 'Audit or narrate your live diagram: try "Audit my flowchart", "Explain this diagram", or "Auto-layout top-to-bottom".'
        : 'Ask about FlowCraft features: try "What shapes should I use?", "Keyboard shortcuts", or "How do exports work?".',
    ],
    actions: context.inEditor
      ? [
          {
            id: generateId('act'),
            label: 'Audit Current Flowchart',
            kind: 'auto-layout',
            payload: { direction: 'TB' },
          },
        ]
      : [
          {
            id: generateId('act'),
            label: 'Browse All Templates',
            kind: 'navigate',
            payload: { route: '/templates' },
          },
        ],
  };
}

export function getLocalAssistantStats() {
  return {
    knowledgeArticles: KNOWLEDGE_DATASET.length,
    softwareBlueprints: LOCAL_BLUEPRINTS.length + DIAGRAM_TEMPLATES.length,
    supportedShapes: 14,
  };
}
