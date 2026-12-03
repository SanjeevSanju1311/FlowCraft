import type { Diagram, FlowEdge, FlowNode, StoredImageAsset } from '../types/diagram';
import { createDefaultNodeData } from '../data/shapes';
import { SHAPE_MAP } from '../data/shapes';
import type { ShapeType } from '../types/diagram';

export interface ImportValidationResult {
  valid: boolean;
  error?: string;
  diagrams?: Partial<Diagram>[];
  images?: StoredImageAsset[];
}

function isValidShape(shape: unknown): shape is ShapeType {
  return typeof shape === 'string' && shape in SHAPE_MAP;
}

function sanitizeNode(raw: unknown, index: number): FlowNode | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  const id = typeof r.id === 'string' && r.id.trim() ? r.id : `imported_node_${index}`;
  const pos = r.position as Record<string, unknown> | undefined;
  const x = typeof pos?.x === 'number' && Number.isFinite(pos.x) ? pos.x : 100 + index * 40;
  const y = typeof pos?.y === 'number' && Number.isFinite(pos.y) ? pos.y : 100 + index * 40;
  const rawData = (r.data && typeof r.data === 'object' ? r.data : {}) as Record<string, unknown>;
  const shape: ShapeType = isValidShape(rawData.shape) ? rawData.shape : 'process';
  const baseData = createDefaultNodeData(
    shape,
    typeof rawData.label === 'string' ? rawData.label : undefined
  );

  return {
    id,
    type: 'flowchart',
    position: { x, y },
    width: typeof r.width === 'number' ? r.width : SHAPE_MAP[shape].defaultWidth,
    height: typeof r.height === 'number' ? r.height : SHAPE_MAP[shape].defaultHeight,
    style: {
      width: typeof r.width === 'number' ? r.width : SHAPE_MAP[shape].defaultWidth,
      height: typeof r.height === 'number' ? r.height : SHAPE_MAP[shape].defaultHeight,
    },
    data: {
      ...baseData,
      ...rawData,
      shape,
      label: typeof rawData.label === 'string' ? rawData.label : baseData.label,
    },
  };
}

function sanitizeEdge(raw: unknown, validNodeIds: Set<string>, index: number): FlowEdge | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  if (typeof r.source !== 'string' || typeof r.target !== 'string') return null;
  if (!validNodeIds.has(r.source) || !validNodeIds.has(r.target)) return null;

  return {
    ...(r as unknown as FlowEdge),
    id: typeof r.id === 'string' && r.id.trim() ? r.id : `imported_edge_${index}`,
    source: r.source,
    target: r.target,
    type: typeof r.type === 'string' ? r.type : 'smoothstep',
  };
}

export function validateDiagramPayload(parsed: unknown): ImportValidationResult {
  if (!parsed || typeof parsed !== 'object') {
    return { valid: false, error: 'The selected file does not contain a valid JSON object.' };
  }

  const obj = parsed as Record<string, unknown>;
  const images = Array.isArray(obj.images)
    ? (obj.images as StoredImageAsset[]).filter(
        (img) => img && typeof img.id === 'string' && typeof img.dataUrl === 'string'
      )
    : undefined;

  // Support FlowCraft workspace backup format ({ format: 'flowcraft-backup', diagrams: [...] })
  if (Array.isArray(obj.diagrams)) {
    const validDiagrams: Partial<Diagram>[] = [];
    for (const item of obj.diagrams) {
      const res = validateSingleDiagram(item);
      if (res.valid && res.diagrams?.[0]) {
        validDiagrams.push(res.diagrams[0]);
      }
    }
    if (validDiagrams.length === 0) {
      return { valid: false, error: 'Workspace backup contains no valid FlowCraft diagrams.' };
    }
    return { valid: true, diagrams: validDiagrams, images };
  }

  const single = validateSingleDiagram(parsed);
  return { ...single, images };
}

function validateSingleDiagram(raw: unknown): ImportValidationResult {
  if (!raw || typeof raw !== 'object') {
    return { valid: false, error: 'Invalid diagram JSON structure.' };
  }
  const obj = raw as Record<string, unknown>;

  if (!Array.isArray(obj.nodes)) {
    return {
      valid: false,
      error: 'Missing required "nodes" array. Please upload a valid FlowCraft JSON file.',
    };
  }
  if (!Array.isArray(obj.edges)) {
    return {
      valid: false,
      error: 'Missing required "edges" array. Please upload a valid FlowCraft JSON file.',
    };
  }

  const nodes = obj.nodes
    .map((n, i) => sanitizeNode(n, i))
    .filter((n): n is FlowNode => n !== null);
  const nodeIds = new Set(nodes.map((n) => n.id));
  const edges = obj.edges
    .map((e, i) => sanitizeEdge(e, nodeIds, i))
    .filter((e): e is FlowEdge => e !== null);

  const rawViewport = obj.viewport as Record<string, unknown> | undefined;
  const viewport = {
    x: typeof rawViewport?.x === 'number' ? rawViewport.x : 0,
    y: typeof rawViewport?.y === 'number' ? rawViewport.y : 0,
    zoom: typeof rawViewport?.zoom === 'number' ? rawViewport.zoom : 1,
  };

  return {
    valid: true,
    diagrams: [
      {
        title:
          typeof obj.title === 'string' && obj.title.trim()
            ? obj.title.trim()
            : 'Imported Flowchart',
        nodes,
        edges,
        viewport,
        canvasSettings:
          obj.canvasSettings && typeof obj.canvasSettings === 'object'
            ? (obj.canvasSettings as Diagram['canvasSettings'])
            : undefined,
      },
    ],
  };
}
