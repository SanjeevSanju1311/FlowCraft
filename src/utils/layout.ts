import dagre from 'dagre';
import type { FlowEdge, FlowNode } from '../types/diagram';
import { SHAPE_MAP } from '../data/shapes';

export function getNodeDimensions(node: FlowNode): { width: number; height: number } {
  const def = SHAPE_MAP[node.data?.shape] || SHAPE_MAP.process;
  const width =
    Number(node.measured?.width) ||
    Number(node.width) ||
    Number(node.style?.width) ||
    def.defaultWidth;
  const height =
    Number(node.measured?.height) ||
    Number(node.height) ||
    Number(node.style?.height) ||
    def.defaultHeight;
  return { width, height };
}

export function autoLayoutGraph(
  nodes: FlowNode[],
  edges: FlowEdge[],
  direction: 'TB' | 'LR' = 'TB'
): FlowNode[] {
  if (nodes.length === 0) return nodes;

  const graph = new dagre.graphlib.Graph();
  graph.setDefaultEdgeLabel(() => ({}));
  graph.setGraph({
    rankdir: direction,
    nodesep: direction === 'TB' ? 96 : 84,
    ranksep: direction === 'TB' ? 96 : 124,
    edgesep: 44,
    marginx: 56,
    marginy: 56,
  });

  nodes.forEach((node) => {
    const { width, height } = getNodeDimensions(node);
    graph.setNode(node.id, { width, height });
  });

  edges.forEach((edge) => {
    if (graph.hasNode(edge.source) && graph.hasNode(edge.target)) {
      graph.setEdge(edge.source, edge.target);
    }
  });

  dagre.layout(graph);

  return nodes.map((node) => {
    if (node.data?.locked) return node;
    const pos = graph.node(node.id);
    if (!pos) return node;
    const { width, height } = getNodeDimensions(node);
    return {
      ...node,
      position: {
        x: Math.round(pos.x - width / 2),
        y: Math.round(pos.y - height / 2),
      },
    };
  });
}

function getRightHandle(node: FlowNode): string {
  return node.data?.shape === 'decision' ? 'no' : 'right';
}

function getBottomHandle(node: FlowNode): string {
  return node.data?.shape === 'decision' ? 'yes' : 'bottom';
}

/**
 * Assigns clean middle-left / middle-right / top / bottom handles and staggers
 * parallel or fan-in edges so arrows do not collapse on top of each other.
 */
export function routeEdgesForLayout(
  nodes: FlowNode[],
  edges: FlowEdge[],
  direction: 'TB' | 'LR' = 'TB'
): FlowEdge[] {
  if (nodes.length === 0 || edges.length === 0) return edges;

  const boxMap = new Map<
    string,
    { node: FlowNode; cx: number; cy: number; x: number; y: number; w: number; h: number }
  >();

  nodes.forEach((node) => {
    const { width, height } = getNodeDimensions(node);
    boxMap.set(node.id, {
      node,
      x: node.position.x,
      y: node.position.y,
      w: width,
      h: height,
      cx: node.position.x + width / 2,
      cy: node.position.y + height / 2,
    });
  });

  const outCountBySource = new Map<string, number>();
  const inEdgesByTarget = new Map<string, FlowEdge[]>();
  edges.forEach((e) => {
    outCountBySource.set(e.source, (outCountBySource.get(e.source) || 0) + 1);
    const list = inEdgesByTarget.get(e.target) || [];
    list.push(e);
    inEdgesByTarget.set(e.target, list);
  });

  let loopIndex = 0;

  // First pass: determine natural sourceHandle & targetHandle for each edge
  const routed = edges.map((edge) => {
    const src = boxMap.get(edge.source);
    const tgt = boxMap.get(edge.target);
    if (!src || !tgt) return edge;

    const dx = tgt.cx - src.cx;
    const dy = tgt.cy - src.cy;
    const isSrcDecision = src.node.data?.shape === 'decision';
    const outCount = outCountBySource.get(edge.source) || 1;
    const labelStr = typeof edge.label === 'string' ? edge.label.trim().toLowerCase() : '';
    const isNegativeBranch = ['no', 'false', 'fail', 'invalid', 'error'].includes(labelStr);

    let sourceHandle: string | undefined;
    let targetHandle: string | undefined;
    let pathOffset = 24;

    if (direction === 'LR') {
      // Left-to-Right: connect primarily via middle-right -> middle-left
      if (dx < -16) {
        // Loop-back edge going backwards (right -> left): arc cleanly over top or bottom
        const goBottom = dy > 25;
        sourceHandle = goBottom ? getBottomHandle(src.node) : 'top';
        targetHandle = goBottom ? getBottomHandle(tgt.node) : 'top';
        pathOffset = 34 + (loopIndex++ % 4) * 18;
      } else if (isSrcDecision && outCount >= 2 && Math.abs(dy) > 36) {
        if (dy > 36 && (isNegativeBranch || dy > 60)) {
          sourceHandle = getBottomHandle(src.node);
          targetHandle = 'left';
        } else if (dy < -36 && isNegativeBranch) {
          sourceHandle = 'top';
          targetHandle = 'left';
        } else {
          sourceHandle = getRightHandle(src.node);
          targetHandle = 'left';
        }
      } else {
        sourceHandle = getRightHandle(src.node);
        targetHandle = 'left';
      }
    } else {
      // Top-to-Bottom: forward spine uses bottom -> top; side branches & loops use middle left/right
      if (dy < -16) {
        // Loop-back edge going upwards: route cleanly along the left or right flank
        const useLeftSide = dx <= 20;
        sourceHandle = useLeftSide ? 'left' : getRightHandle(src.node);
        targetHandle = useLeftSide ? 'left' : getRightHandle(tgt.node);
        pathOffset = 38 + (loopIndex++ % 4) * 18;
      } else if (Math.abs(dy) <= 36) {
        // Same horizontal row: connect middle-left <-> middle-right
        if (dx >= 0) {
          sourceHandle = getRightHandle(src.node);
          targetHandle = 'left';
        } else {
          sourceHandle = 'left';
          targetHandle = getRightHandle(tgt.node);
        }
      } else if (isSrcDecision) {
        if (dx > 40) {
          sourceHandle = 'no';
          targetHandle = Math.abs(dy) < 60 ? 'left' : 'top';
        } else if (dx < -40) {
          sourceHandle = 'left';
          targetHandle = Math.abs(dy) < 60 ? 'right' : 'top';
        } else {
          sourceHandle = 'yes';
          targetHandle = 'top';
        }
      } else if (outCount >= 2 && Math.abs(dx) > 95) {
        sourceHandle = dx > 0 ? 'right' : 'left';
        targetHandle = 'top';
      } else {
        sourceHandle = 'bottom';
        targetHandle = 'top';
      }
    }

    return {
      ...edge,
      sourceHandle,
      targetHandle,
      data: {
        ...edge.data,
        pathOffset,
        centerOffsetX: 0,
        centerOffsetY: 0,
      },
    };
  });

  // Second pass: spread out fan-in edges targeting the same node so segments don't collapse
  const targetGroups = new Map<string, number[]>();
  routed.forEach((edge, idx) => {
    const list = targetGroups.get(edge.target) || [];
    list.push(idx);
    targetGroups.set(edge.target, list);
  });

  targetGroups.forEach((edgeIndices, targetId) => {
    if (edgeIndices.length < 2) return;
    const tgt = boxMap.get(targetId);
    if (!tgt) return;

    // Sort incoming edges spatially by source position
    const sorted = [...edgeIndices].sort((a, b) => {
      const sa = boxMap.get(routed[a].source);
      const sb = boxMap.get(routed[b].source);
      if (!sa || !sb) return 0;
      return direction === 'LR' ? sa.cy - sb.cy : sa.cx - sb.cx;
    });

    sorted.forEach((edgeIdx, orderIdx) => {
      const edge = routed[edgeIdx];
      const src = boxMap.get(edge.source);
      if (!src) return;

      const relOffset = (orderIdx - (sorted.length - 1) / 2) * 16;

      if (direction === 'TB') {
        const dx = src.cx - tgt.cx;
        // Spread fan-in across left / top / right handles when sources sit on left/right flanks
        if (sorted.length >= 2 && src.cy < tgt.cy) {
          if (orderIdx === 0 && dx < -70) {
            edge.targetHandle = 'left';
          } else if (orderIdx === sorted.length - 1 && dx > 70) {
            edge.targetHandle = getRightHandle(tgt.node);
          } else {
            edge.targetHandle = 'top';
          }
        }
        edge.data = {
          ...edge.data,
          centerOffsetY: Math.round(relOffset),
          pathOffset: (edge.data?.pathOffset ?? 24) + Math.abs(Math.round(relOffset / 2)),
        };
      } else {
        const dy = src.cy - tgt.cy;
        if (sorted.length >= 2 && src.cx < tgt.cx) {
          if (orderIdx === 0 && dy < -55) {
            edge.targetHandle = 'top';
          } else if (orderIdx === sorted.length - 1 && dy > 55) {
            edge.targetHandle = getBottomHandle(tgt.node);
          } else {
            edge.targetHandle = 'left';
          }
        }
        edge.data = {
          ...edge.data,
          centerOffsetX: Math.round(relOffset),
          pathOffset: (edge.data?.pathOffset ?? 24) + Math.abs(Math.round(relOffset / 2)),
        };
      }
    });
  });

  return routed;
}

export function autoLayoutAndRoute(
  nodes: FlowNode[],
  edges: FlowEdge[],
  direction: 'TB' | 'LR' = 'TB'
): { nodes: FlowNode[]; edges: FlowEdge[] } {
  const positionedNodes = autoLayoutGraph(nodes, edges, direction);
  const routedEdges = routeEdgesForLayout(positionedNodes, edges, direction);
  return { nodes: positionedNodes, edges: routedEdges };
}

export type AlignmentType =
  | 'left'
  | 'center'
  | 'right'
  | 'top'
  | 'middle'
  | 'bottom'
  | 'distribute-h'
  | 'distribute-v';

export function alignSelectedNodes(nodes: FlowNode[], alignment: AlignmentType): FlowNode[] {
  const selected = nodes.filter((n) => n.selected && !n.data?.locked);
  if (selected.length < 2) return nodes;

  const boxes = selected.map((n) => {
    const { width, height } = getNodeDimensions(n);
    return {
      id: n.id,
      x: n.position.x,
      y: n.position.y,
      width,
      height,
      cx: n.position.x + width / 2,
      cy: n.position.y + height / 2,
      right: n.position.x + width,
      bottom: n.position.y + height,
    };
  });

  const updates = new Map<string, { x: number; y: number }>();

  switch (alignment) {
    case 'left': {
      const minX = Math.min(...boxes.map((b) => b.x));
      boxes.forEach((b) => updates.set(b.id, { x: Math.round(minX), y: b.y }));
      break;
    }
    case 'right': {
      const maxR = Math.max(...boxes.map((b) => b.right));
      boxes.forEach((b) => updates.set(b.id, { x: Math.round(maxR - b.width), y: b.y }));
      break;
    }
    case 'center': {
      const avgCx = boxes.reduce((sum, b) => sum + b.cx, 0) / boxes.length;
      boxes.forEach((b) => updates.set(b.id, { x: Math.round(avgCx - b.width / 2), y: b.y }));
      break;
    }
    case 'top': {
      const minY = Math.min(...boxes.map((b) => b.y));
      boxes.forEach((b) => updates.set(b.id, { x: b.x, y: Math.round(minY) }));
      break;
    }
    case 'bottom': {
      const maxB = Math.max(...boxes.map((b) => b.bottom));
      boxes.forEach((b) => updates.set(b.id, { x: b.x, y: Math.round(maxB - b.height) }));
      break;
    }
    case 'middle': {
      const avgCy = boxes.reduce((sum, b) => sum + b.cy, 0) / boxes.length;
      boxes.forEach((b) => updates.set(b.id, { x: b.x, y: Math.round(avgCy - b.height / 2) }));
      break;
    }
    case 'distribute-h': {
      if (boxes.length < 3) return nodes;
      const sorted = [...boxes].sort((a, b) => a.x - b.x);
      const first = sorted[0];
      const last = sorted[sorted.length - 1];
      const totalNodeWidth = sorted.reduce((acc, b) => acc + b.width, 0);
      const totalSpan = last.right - first.x;
      const gap = (totalSpan - totalNodeWidth) / (sorted.length - 1);
      let cursor = first.x;
      sorted.forEach((b) => {
        updates.set(b.id, { x: Math.round(cursor), y: b.y });
        cursor += b.width + gap;
      });
      break;
    }
    case 'distribute-v': {
      if (boxes.length < 3) return nodes;
      const sorted = [...boxes].sort((a, b) => a.y - b.y);
      const first = sorted[0];
      const last = sorted[sorted.length - 1];
      const totalNodeHeight = sorted.reduce((acc, b) => acc + b.height, 0);
      const totalSpan = last.bottom - first.y;
      const gap = (totalSpan - totalNodeHeight) / (sorted.length - 1);
      let cursor = first.y;
      sorted.forEach((b) => {
        updates.set(b.id, { x: b.x, y: Math.round(cursor) });
        cursor += b.height + gap;
      });
      break;
    }
  }

  return nodes.map((n) => {
    const pos = updates.get(n.id);
    return pos ? { ...n, position: pos } : n;
  });
}
