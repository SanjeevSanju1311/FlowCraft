import { create } from 'zustand';
import {
  addEdge,
  MarkerType,
  reconnectEdge,
  type Connection,
  type EdgeChangeset,
  type NodeChangeset,
  type Viewport,
} from '@xyflow/react';
import type {
  CanvasSettings,
  Diagram,
  EdgeArrowStyle,
  EdgeConnectorType,
  EdgeLabelPosition,
  EdgeLineStyle,
  FlowEdge,
  FlowNode,
  FlowNodeData,
  SaveStatus,
  ShapeType,
  StoredImageAsset,
} from '../types/diagram';
import { DEFAULT_CANVAS_SETTINGS } from '../services/diagramService';
import { getFittedNodeDimensions } from '../services/imageService';
import {
  createFlowEdge,
  createFlowNode,
  deepClone,
  generateId,
  getStrokeDasharray,
} from '../utils/helpers';
import { alignSelectedNodes, autoLayoutAndRoute, type AlignmentType } from '../utils/layout';
import { createDefaultNodeData, SHAPE_MAP } from '../data/shapes';

interface HistorySnapshot {
  nodes: FlowNode[];
  edges: FlowEdge[];
}

interface ClipboardData {
  nodes: FlowNode[];
  edges: FlowEdge[];
}

const MAX_HISTORY = 60;

interface EditorState {
  diagramId: string | null;
  title: string;
  nodes: FlowNode[];
  edges: FlowEdge[];
  viewport: Viewport;
  canvasSettings: CanvasSettings;
  saveStatus: SaveStatus;
  lastSavedAt: number | null;
  isDirty: boolean;

  past: HistorySnapshot[];
  future: HistorySnapshot[];
  clipboard: ClipboardData | null;
  editingNodeId: string | null;
  uploadLibraryVersion: number;

  // Actions
  bumpUploadLibrary: () => void;
  loadDiagram: (diagram: Diagram) => void;
  resetEditor: () => void;
  setTitle: (title: string) => void;
  setViewport: (viewport: Viewport) => void;
  setSaveStatus: (status: SaveStatus, savedAt?: number) => void;
  setEditingNodeId: (id: string | null) => void;

  pushHistory: () => void;
  undo: () => void;
  redo: () => void;

  onNodesChange: (changes: NodeChangeset<FlowNode>) => void;
  onEdgesChange: (changes: EdgeChangeset<FlowEdge>) => void;
  onConnect: (connection: Connection) => void;
  onReconnectEdge: (oldEdge: FlowEdge, newConnection: Connection) => void;
  updateEdgeBendOffset: (
    edgeId: string,
    patch: { centerOffsetX?: number; centerOffsetY?: number }
  ) => void;
  selectSingleNode: (nodeId: string) => void;

  addNode: (
    shape: ShapeType,
    position?: { x: number; y: number },
    label?: string,
    overrides?: Partial<FlowNodeData>
  ) => FlowNode;
  addImageNode: (
    asset: StoredImageAsset,
    position?: { x: number; y: number }
  ) => FlowNode;
  updateNodeData: (nodeId: string, patch: Partial<FlowNodeData>, recordHistory?: boolean) => void;
  updateNodeGeometry: (
    nodeId: string,
    patch: { x?: number; y?: number; width?: number; height?: number }
  ) => void;
  changeNodeShape: (nodeId: string, shape: ShapeType) => void;
  reorderNodeZIndex: (nodeId: string, direction: 'forward' | 'backward') => void;
  toggleNodeLock: (nodeId: string) => void;

  updateEdgeProperties: (
    edgeId: string,
    patch: {
      type?: EdgeConnectorType;
      strokeColor?: string;
      strokeWidth?: number;
      lineStyle?: EdgeLineStyle;
      arrowStyle?: EdgeArrowStyle;
      label?: string;
      labelPosition?: EdgeLabelPosition;
    }
  ) => void;

  deleteSelected: () => void;
  selectAll: () => void;
  deselectAll: () => void;
  copySelected: () => void;
  pasteClipboard: () => void;
  duplicateSelected: () => void;

  alignNodes: (alignment: AlignmentType) => void;
  runAutoLayout: (direction?: 'TB' | 'LR') => void;

  replaceGraph: (nodes: FlowNode[], edges: FlowEdge[], title?: string) => void;
  appendGraph: (nodes: FlowNode[], edges: FlowEdge[]) => void;
  addMissingTerminators: () => void;
  autoLabelDecisionBranches: () => void;
  applyCleanPalette: () => void;

  updateCanvasSettings: (patch: Partial<CanvasSettings>) => void;
}

export const useEditorStore = create<EditorState>((set, get) => ({
  diagramId: null,
  title: 'Untitled Flowchart',
  nodes: [],
  edges: [],
  viewport: { x: 0, y: 0, zoom: 1 },
  canvasSettings: { ...DEFAULT_CANVAS_SETTINGS },
  saveStatus: 'saved',
  lastSavedAt: null,
  isDirty: false,

  past: [],
  future: [],
  clipboard: null,
  editingNodeId: null,
  uploadLibraryVersion: 0,

  bumpUploadLibrary: () =>
    set((state) => ({ uploadLibraryVersion: state.uploadLibraryVersion + 1 })),

  loadDiagram: (diagram) =>
    set({
      diagramId: diagram.id,
      title: diagram.title,
      nodes: deepClone(diagram.nodes || []),
      edges: deepClone(diagram.edges || []),
      viewport: diagram.viewport || { x: 0, y: 0, zoom: 1 },
      canvasSettings: {
        ...DEFAULT_CANVAS_SETTINGS,
        ...(diagram.canvasSettings || {}),
      },
      saveStatus: 'saved',
      lastSavedAt: diagram.updatedAt,
      isDirty: false,
      past: [],
      future: [],
      editingNodeId: null,
    }),

  resetEditor: () =>
    set({
      diagramId: null,
      title: 'Untitled Flowchart',
      nodes: [],
      edges: [],
      viewport: { x: 0, y: 0, zoom: 1 },
      canvasSettings: { ...DEFAULT_CANVAS_SETTINGS },
      saveStatus: 'saved',
      lastSavedAt: null,
      isDirty: false,
      past: [],
      future: [],
      editingNodeId: null,
    }),

  setTitle: (title) => set({ title, isDirty: true, saveStatus: 'unsaved' }),

  setViewport: (viewport) => set({ viewport }),

  setSaveStatus: (status, savedAt) =>
    set((state) => ({
      saveStatus: status,
      lastSavedAt: savedAt ?? state.lastSavedAt,
      isDirty: status === 'saved' ? false : state.isDirty,
    })),

  setEditingNodeId: (id) => set({ editingNodeId: id }),

  pushHistory: () => {
    const { nodes, edges, past } = get();
    const snapshot: HistorySnapshot = {
      nodes: deepClone(nodes),
      edges: deepClone(edges),
    };
    const nextPast = [...past, snapshot].slice(-MAX_HISTORY);
    set({ past: nextPast, future: [] });
  },

  undo: () => {
    const { past, future, nodes, edges } = get();
    if (past.length === 0) return;
    const previous = past[past.length - 1];
    const currentSnapshot: HistorySnapshot = {
      nodes: deepClone(nodes),
      edges: deepClone(edges),
    };
    set({
      nodes: previous.nodes,
      edges: previous.edges,
      past: past.slice(0, -1),
      future: [currentSnapshot, ...future].slice(0, MAX_HISTORY),
      isDirty: true,
      saveStatus: 'unsaved',
    });
  },

  redo: () => {
    const { past, future, nodes, edges } = get();
    if (future.length === 0) return;
    const next = future[0];
    const currentSnapshot: HistorySnapshot = {
      nodes: deepClone(nodes),
      edges: deepClone(edges),
    };
    set({
      nodes: next.nodes,
      edges: next.edges,
      past: [...past, currentSnapshot].slice(-MAX_HISTORY),
      future: future.slice(1),
      isDirty: true,
      saveStatus: 'unsaved',
    });
  },

  onNodesChange: (changes) => {
    const { nodes, canvasSettings } = get();
    const list = changes.toArray();

    for (const change of list) {
      if (canvasSettings.lockCanvas && (change.type === 'position' || change.type === 'remove')) {
        changes.remove(change);
        continue;
      }
      if (change.type === 'position' || change.type === 'remove') {
        const target = nodes.find((n) => n.id === change.id);
        if (target?.data?.locked) {
          changes.remove(change);
        }
      }
    }

    if (changes.isEmpty()) return;

    const remaining = changes.toArray();
    const hasMutation = remaining.some(
      (c) => c.type === 'remove' || (c.type === 'position' && c.dragging === false) || c.type === 'dimensions'
    );
    const hasRemove = remaining.some((c) => c.type === 'remove');
    if (hasRemove) {
      get().pushHistory();
    }

    const updatedNodes = changes.applyTo(nodes);
    set((state) => ({
      nodes: updatedNodes,
      isDirty: hasMutation ? true : state.isDirty,
      saveStatus: hasMutation ? 'unsaved' : state.saveStatus,
    }));
  },

  onEdgesChange: (changes) => {
    const { edges, canvasSettings } = get();
    if (canvasSettings.lockCanvas) {
      for (const change of changes.toArray()) {
        if (change.type === 'remove') {
          changes.remove(change);
        }
      }
    }

    if (changes.isEmpty()) return;

    const hasRemove = changes.toArray().some((c) => c.type === 'remove');
    if (hasRemove) {
      get().pushHistory();
    }

    const updatedEdges = changes.applyTo(edges);
    set((state) => ({
      edges: updatedEdges,
      isDirty: hasRemove ? true : state.isDirty,
      saveStatus: hasRemove ? 'unsaved' : state.saveStatus,
    }));
  },

  selectSingleNode: (nodeId) =>
    set((state) => ({
      nodes: state.nodes.map((n) => ({ ...n, selected: n.id === nodeId })),
      edges: state.edges.map((e) => ({ ...e, selected: false })),
    })),

  onConnect: (connection) => {
    const { nodes, edges, canvasSettings } = get();
    if (canvasSettings.lockCanvas) return;
    if (!connection.source || !connection.target || connection.source === connection.target) {
      return;
    }

    // Prevent duplicate exact connections between same handles
    const exists = edges.some(
      (e) =>
        e.source === connection.source &&
        e.target === connection.target &&
        (e.sourceHandle || null) === (connection.sourceHandle || null)
    );
    if (exists) return;

    get().pushHistory();

    const sourceNode = nodes.find((n) => n.id === connection.source);
    let label: string | undefined;
    const strokeColor = '#111827';

    // Automatically suggest Yes / No labels for decision branches
    if (sourceNode?.data?.shape === 'decision') {
      if (connection.sourceHandle === 'yes' || connection.sourceHandle === 'bottom') {
        label = 'Yes';
      } else if (connection.sourceHandle === 'no' || connection.sourceHandle === 'right') {
        label = 'No';
      } else {
        const existingOut = edges.filter((e) => e.source === sourceNode.id);
        label = existingOut.length === 0 ? 'Yes' : 'No';
      }
    }

    const newEdge = createFlowEdge({
      source: connection.source,
      target: connection.target,
      sourceHandle: connection.sourceHandle,
      targetHandle: connection.targetHandle,
      label,
      strokeColor,
    });

    set({
      edges: addEdge(newEdge, edges),
      isDirty: true,
      saveStatus: 'unsaved',
    });
  },

  onReconnectEdge: (oldEdge, newConnection) => {
    const { edges, canvasSettings } = get();
    if (canvasSettings.lockCanvas) return;
    if (!newConnection.source || !newConnection.target || newConnection.source === newConnection.target) {
      return;
    }
    get().pushHistory();
    const updatedEdges = reconnectEdge(oldEdge, newConnection, edges).map((e) =>
      e.id === oldEdge.id
        ? {
            ...e,
            data: {
              ...e.data,
              centerOffsetX: 0,
              centerOffsetY: 0,
            },
          }
        : e
    );
    set({
      edges: updatedEdges,
      isDirty: true,
      saveStatus: 'unsaved',
    });
  },

  updateEdgeBendOffset: (edgeId, patch) => {
    set((state) => ({
      edges: state.edges.map((e) =>
        e.id === edgeId
          ? {
              ...e,
              data: {
                ...e.data,
                ...(patch.centerOffsetX !== undefined ? { centerOffsetX: patch.centerOffsetX } : {}),
                ...(patch.centerOffsetY !== undefined ? { centerOffsetY: patch.centerOffsetY } : {}),
              },
            }
          : e
      ),
      isDirty: true,
      saveStatus: 'unsaved',
    }));
  },

  addNode: (shape, position, label, overrides) => {
    const { nodes } = get();
    get().pushHistory();
    const fallbackPos = {
      x: 180 + (nodes.length % 5) * 44,
      y: 120 + nodes.length * 36,
    };
    const node = createFlowNode(shape, position || fallbackPos, label, undefined, overrides);
    const deselected = nodes.map((n) => ({ ...n, selected: false }));
    set({
      nodes: [...deselected, { ...node, selected: true }],
      isDirty: true,
      saveStatus: 'unsaved',
    });
    return node;
  },

  addImageNode: (asset, position) => {
    const { nodes } = get();
    get().pushHistory();
    const fitted = getFittedNodeDimensions(asset.width, asset.height, 260);
    const fallbackPos = {
      x: 180 + (nodes.length % 5) * 44,
      y: 120 + nodes.length * 36,
    };
    const cleanName = asset.name.replace(/\.[^/.]+$/, '') || 'Uploaded Image';
    const baseNode = createFlowNode('image', position || fallbackPos, cleanName, undefined, {
      imageId: asset.id,
      imageSrc: asset.dataUrl,
      labelPosition: 'below',
    });
    const node: FlowNode = {
      ...baseNode,
      width: fitted.width,
      height: fitted.height,
      style: { ...baseNode.style, width: fitted.width, height: fitted.height },
    };
    const deselected = nodes.map((n) => ({ ...n, selected: false }));
    set({
      nodes: [...deselected, { ...node, selected: true }],
      isDirty: true,
      saveStatus: 'unsaved',
    });
    return node;
  },

  updateNodeData: (nodeId, patch, recordHistory = false) => {
    if (recordHistory) get().pushHistory();
    set((state) => ({
      nodes: state.nodes.map((n) =>
        n.id === nodeId ? { ...n, data: { ...n.data, ...patch } } : n
      ),
      isDirty: true,
      saveStatus: 'unsaved',
    }));
  },

  updateNodeGeometry: (nodeId, patch) => {
    set((state) => ({
      nodes: state.nodes.map((n) => {
        if (n.id !== nodeId) return n;
        const nextWidth = patch.width ?? n.width;
        const nextHeight = patch.height ?? n.height;
        return {
          ...n,
          position: {
            x: patch.x ?? n.position.x,
            y: patch.y ?? n.position.y,
          },
          width: nextWidth,
          height: nextHeight,
          style: {
            ...n.style,
            ...(nextWidth ? { width: nextWidth } : {}),
            ...(nextHeight ? { height: nextHeight } : {}),
          },
        };
      }),
      isDirty: true,
      saveStatus: 'unsaved',
    }));
  },

  changeNodeShape: (nodeId, shape) => {
    get().pushHistory();
    const def = SHAPE_MAP[shape];
    set((state) => ({
      nodes: state.nodes.map((n) => {
        if (n.id !== nodeId) return n;
        const defaults = createDefaultNodeData(shape, n.data.label);
        return {
          ...n,
          width: def.defaultWidth,
          height: def.defaultHeight,
          style: { ...n.style, width: def.defaultWidth, height: def.defaultHeight },
          data: {
            ...n.data,
            shape,
            fillColor: defaults.fillColor,
            borderColor: defaults.borderColor,
            textColor: defaults.textColor,
            borderRadius: defaults.borderRadius,
          },
        };
      }),
      isDirty: true,
      saveStatus: 'unsaved',
    }));
  },

  reorderNodeZIndex: (nodeId, direction) => {
    get().pushHistory();
    set((state) => {
      const zValues = state.nodes.map((n) => n.zIndex || 0);
      const maxZ = Math.max(0, ...zValues);
      const minZ = Math.min(0, ...zValues);
      return {
        nodes: state.nodes.map((n) =>
          n.id === nodeId
            ? { ...n, zIndex: direction === 'forward' ? maxZ + 1 : Math.max(-10, minZ - 1) }
            : n
        ),
        isDirty: true,
        saveStatus: 'unsaved',
      };
    });
  },

  toggleNodeLock: (nodeId) => {
    get().pushHistory();
    set((state) => ({
      nodes: state.nodes.map((n) => {
        if (n.id !== nodeId) return n;
        const nextLocked = !n.data.locked;
        return {
          ...n,
          draggable: !nextLocked,
          data: { ...n.data, locked: nextLocked },
        };
      }),
      isDirty: true,
      saveStatus: 'unsaved',
    }));
  },

  updateEdgeProperties: (edgeId, patch) => {
    get().pushHistory();
    set((state) => ({
      edges: state.edges.map((e) => {
        if (e.id !== edgeId) return e;
        const nextColor = patch.strokeColor ?? e.data?.strokeColor ?? '#64748B';
        const nextWidth = patch.strokeWidth ?? e.data?.strokeWidth ?? 2;
        const nextLineStyle = patch.lineStyle ?? e.data?.lineStyle ?? 'solid';
        const nextArrowStyle = patch.arrowStyle ?? e.data?.arrowStyle ?? 'arrowclosed';
        const nextLabelPos = patch.labelPosition ?? e.data?.labelPosition ?? 'center';

        const markerEnd =
          nextArrowStyle === 'none'
            ? undefined
            : {
                type: nextArrowStyle === 'arrow' ? MarkerType.Arrow : MarkerType.ArrowClosed,
                color: nextColor,
                width: 18,
                height: 18,
              };

        return {
          ...e,
          type: patch.type ?? e.type,
          label: patch.label !== undefined ? patch.label || undefined : e.label,
          markerEnd,
          style: {
            ...e.style,
            stroke: nextColor,
            strokeWidth: nextWidth,
            strokeDasharray: getStrokeDasharray(nextLineStyle),
          },
          data: {
            ...e.data,
            strokeColor: nextColor,
            strokeWidth: nextWidth,
            lineStyle: nextLineStyle,
            arrowStyle: nextArrowStyle,
            labelPosition: nextLabelPos,
          },
        };
      }),
      isDirty: true,
      saveStatus: 'unsaved',
    }));
  },

  deleteSelected: () => {
    const { nodes, edges, canvasSettings } = get();
    if (canvasSettings.lockCanvas) return;

    const selectedNodeIds = new Set(
      nodes.filter((n) => n.selected && !n.data?.locked).map((n) => n.id)
    );
    const hasSelectedEdges = edges.some((e) => e.selected);
    if (selectedNodeIds.size === 0 && !hasSelectedEdges) return;

    get().pushHistory();

    set({
      nodes: nodes.filter((n) => !selectedNodeIds.has(n.id)),
      edges: edges.filter(
        (e) =>
          !e.selected &&
          !selectedNodeIds.has(e.source) &&
          !selectedNodeIds.has(e.target)
      ),
      isDirty: true,
      saveStatus: 'unsaved',
    });
  },

  selectAll: () =>
    set((state) => ({
      nodes: state.nodes.map((n) => ({ ...n, selected: true })),
      edges: state.edges.map((e) => ({ ...e, selected: true })),
    })),

  deselectAll: () =>
    set((state) => ({
      nodes: state.nodes.map((n) => ({ ...n, selected: false })),
      edges: state.edges.map((e) => ({ ...e, selected: false })),
      editingNodeId: null,
    })),

  copySelected: () => {
    const { nodes, edges } = get();
    const selectedNodes = nodes.filter((n) => n.selected);
    if (selectedNodes.length === 0) return;
    const selectedIds = new Set(selectedNodes.map((n) => n.id));
    const internalEdges = edges.filter(
      (e) => selectedIds.has(e.source) && selectedIds.has(e.target)
    );
    set({
      clipboard: {
        nodes: deepClone(selectedNodes),
        edges: deepClone(internalEdges),
      },
    });
  },

  pasteClipboard: () => {
    const { clipboard, nodes, edges } = get();
    if (!clipboard || clipboard.nodes.length === 0) return;
    get().pushHistory();

    const idMap = new Map<string, string>();
    const newNodes = clipboard.nodes.map((n) => {
      const nextId = generateId('node');
      idMap.set(n.id, nextId);
      return {
        ...deepClone(n),
        id: nextId,
        position: { x: n.position.x + 36, y: n.position.y + 36 },
        selected: true,
        data: { ...deepClone(n.data), locked: false },
      };
    });

    const newEdges = clipboard.edges.map((e) => ({
      ...deepClone(e),
      id: generateId('edge'),
      source: idMap.get(e.source) || e.source,
      target: idMap.get(e.target) || e.target,
      selected: false,
    }));

    set({
      nodes: [...nodes.map((n) => ({ ...n, selected: false })), ...newNodes],
      edges: [...edges.map((e) => ({ ...e, selected: false })), ...newEdges],
      clipboard: {
        nodes: deepClone(newNodes),
        edges: deepClone(newEdges),
      },
      isDirty: true,
      saveStatus: 'unsaved',
    });
  },

  duplicateSelected: () => {
    get().copySelected();
    get().pasteClipboard();
  },

  alignNodes: (alignment) => {
    const { nodes } = get();
    const selectedCount = nodes.filter((n) => n.selected && !n.data?.locked).length;
    if (selectedCount < 2) return;
    get().pushHistory();
    set({
      nodes: alignSelectedNodes(nodes, alignment),
      isDirty: true,
      saveStatus: 'unsaved',
    });
  },

  runAutoLayout: (direction = 'TB') => {
    const { nodes, edges } = get();
    if (nodes.length === 0) return;
    get().pushHistory();
    const layouted = autoLayoutAndRoute(nodes, edges, direction);
    set({
      nodes: layouted.nodes,
      edges: layouted.edges,
      isDirty: true,
      saveStatus: 'unsaved',
    });
  },

  replaceGraph: (newNodes, newEdges, newTitle) => {
    get().pushHistory();
    set((state) => ({
      title: newTitle || state.title,
      nodes: deepClone(newNodes),
      edges: deepClone(newEdges),
      isDirty: true,
      saveStatus: 'unsaved',
    }));
  },

  appendGraph: (incomingNodes, incomingEdges) => {
    const { nodes, edges } = get();
    get().pushHistory();

    const maxX =
      nodes.length > 0 ? Math.max(...nodes.map((n) => n.position.x + (n.width || 180))) + 100 : 0;
    const idMap = new Map<string, string>();
    const offsetNodes = incomingNodes.map((n) => {
      const nextId = generateId('node');
      idMap.set(n.id, nextId);
      return {
        ...deepClone(n),
        id: nextId,
        position: { x: n.position.x + maxX, y: n.position.y },
        selected: true,
      };
    });
    const offsetEdges = incomingEdges.map((e) => ({
      ...deepClone(e),
      id: generateId('edge'),
      source: idMap.get(e.source) || e.source,
      target: idMap.get(e.target) || e.target,
    }));

    set({
      nodes: [...nodes.map((n) => ({ ...n, selected: false })), ...offsetNodes],
      edges: [...edges, ...offsetEdges],
      isDirty: true,
      saveStatus: 'unsaved',
    });
  },

  addMissingTerminators: () => {
    const { nodes, edges } = get();
    if (nodes.length === 0) return;
    get().pushHistory();

    let nextNodes = deepClone(nodes);
    let nextEdges = deepClone(edges);

    const incoming = new Set(nextEdges.map((e) => e.target));
    const outgoing = new Set(nextEdges.map((e) => e.source));
    const nonAnn = nextNodes.filter((n) => n.data.shape !== 'annotation');

    const hasStart = nonAnn.some((n) => n.data.shape === 'start-end' && !incoming.has(n.id));
    if (!hasStart && nonAnn.length > 0) {
      const firstRoot = nonAnn.find((n) => !incoming.has(n.id)) || nonAnn[0];
      const startNode = createFlowNode(
        'start-end',
        { x: firstRoot.position.x, y: firstRoot.position.y - 110 },
        'Start'
      );
      nextNodes = [startNode, ...nextNodes];
      nextEdges.push(createFlowEdge({ source: startNode.id, target: firstRoot.id }));
    }

    const hasEnd = nonAnn.some((n) => n.data.shape === 'start-end' && !outgoing.has(n.id));
    if (!hasEnd && nonAnn.length > 0) {
      const deadEnds = nonAnn.filter((n) => !outgoing.has(n.id) && n.data.shape !== 'start-end');
      const targetLeaves = deadEnds.length > 0 ? deadEnds : [nonAnn[nonAnn.length - 1]];
      const bottomY = Math.max(...nextNodes.map((n) => n.position.y)) + 120;
      const avgX =
        targetLeaves.reduce((acc, n) => acc + n.position.x, 0) / targetLeaves.length;
      const endNode = createFlowNode('start-end', { x: Math.round(avgX), y: bottomY }, 'End');
      nextNodes.push(endNode);
      targetLeaves.forEach((leaf) => {
        nextEdges.push(createFlowEdge({ source: leaf.id, target: endNode.id }));
      });
    }

    const layouted = autoLayoutAndRoute(nextNodes, nextEdges, 'TB');
    set({
      nodes: layouted.nodes,
      edges: layouted.edges,
      isDirty: true,
      saveStatus: 'unsaved',
    });
  },

  autoLabelDecisionBranches: () => {
    const { nodes, edges } = get();
    const decisionIds = new Set(
      nodes.filter((n) => n.data.shape === 'decision').map((n) => n.id)
    );
    if (decisionIds.size === 0) return;

    get().pushHistory();
    const seenPerDecision = new Map<string, number>();

    const nextEdges = edges.map((edge) => {
      if (!decisionIds.has(edge.source)) return edge;
      const idx = seenPerDecision.get(edge.source) || 0;
      seenPerDecision.set(edge.source, idx + 1);

      if (edge.label && String(edge.label).trim() !== '') return edge;
      const label = idx === 0 ? 'Yes' : 'No';
      return {
        ...edge,
        label,
      };
    });

    set({ edges: nextEdges, isDirty: true, saveStatus: 'unsaved' });
  },

  applyCleanPalette: () => {
    const { nodes } = get();
    if (nodes.length === 0) return;
    get().pushHistory();
    set({
      nodes: nodes.map((n) => {
        const defaults = createDefaultNodeData(n.data.shape, n.data.label);
        return {
          ...n,
          data: {
            ...n.data,
            fillColor: defaults.fillColor,
            borderColor: defaults.borderColor,
            textColor: defaults.textColor,
          },
        };
      }),
      isDirty: true,
      saveStatus: 'unsaved',
    });
  },

  updateCanvasSettings: (patch) =>
    set((state) => ({
      canvasSettings: { ...state.canvasSettings, ...patch },
      isDirty: true,
      saveStatus: 'unsaved',
    })),
}));
