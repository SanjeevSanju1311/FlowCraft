import {
  useCallback,
  useMemo,
  useRef,
  useState,
  type DragEvent,
  type MouseEvent,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import {
  Background,
  BackgroundVariant,
  ConnectionLineType,
  ConnectionMode,
  MiniMap,
  ReactFlow,
  SelectionMode,
  useReactFlow,
  type NodeMouseHandler,
  type OnNodeDrag,
  type Viewport,
} from '@xyflow/react';
import { motion } from 'motion/react';
import {
  Copy,
  Clipboard,
  Edit3,
  LayoutGrid,
  Lock,
  Maximize2,
  Trash2,
  Unlock,
  ArrowUpToLine,
  ArrowDownToLine,
  CopyPlus,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { FlowchartNode } from '../shapes/FlowchartNode';
import { FlowchartEdge } from './FlowchartEdge';
import { CanvasBackgroundLayer } from './CanvasBackgroundLayer';
import { useEditorStore } from '../../store/editorStore';
import { useAppStore } from '../../store/appStore';
import { imageService, isValidImageFile } from '../../services/imageService';
import type { FlowNode, ShapeType } from '../../types/diagram';
import { getNodeDimensions } from '../../utils/layout';
import { clamp } from '../../utils/helpers';

interface ContextMenuState {
  x: number;
  y: number;
  nodeId?: string;
}

interface AlignmentGuide {
  x?: number;
  y?: number;
}

interface FlowCanvasProps {
  onZoomChange: (zoomPercent: number) => void;
}

export function FlowCanvas({ onZoomChange }: FlowCanvasProps) {
  const nodes = useEditorStore((s) => s.nodes);
  const edges = useEditorStore((s) => s.edges);
  const viewport = useEditorStore((s) => s.viewport);
  const canvasSettings = useEditorStore((s) => s.canvasSettings);
  const onNodesChange = useEditorStore((s) => s.onNodesChange);
  const onEdgesChange = useEditorStore((s) => s.onEdgesChange);
  const selectSingleNode = useEditorStore((s) => s.selectSingleNode);
  const onConnect = useEditorStore((s) => s.onConnect);
  const onReconnectEdge = useEditorStore((s) => s.onReconnectEdge);
  const addNode = useEditorStore((s) => s.addNode);
  const addImageNode = useEditorStore((s) => s.addImageNode);
  const bumpUploadLibrary = useEditorStore((s) => s.bumpUploadLibrary);
  const setViewport = useEditorStore((s) => s.setViewport);
  const pushHistory = useEditorStore((s) => s.pushHistory);
  const setEditingNodeId = useEditorStore((s) => s.setEditingNodeId);
  const copySelected = useEditorStore((s) => s.copySelected);
  const pasteClipboard = useEditorStore((s) => s.pasteClipboard);
  const duplicateSelected = useEditorStore((s) => s.duplicateSelected);
  const deleteSelected = useEditorStore((s) => s.deleteSelected);
  const toggleNodeLock = useEditorStore((s) => s.toggleNodeLock);
  const reorderNodeZIndex = useEditorStore((s) => s.reorderNodeZIndex);
  const runAutoLayout = useEditorStore((s) => s.runAutoLayout);
  const hasClipboard = useEditorStore((s) => Boolean(s.clipboard?.nodes.length));
  const addToast = useAppStore((s) => s.addToast);

  const reactFlowInstance = useReactFlow();
  const wrapperRef = useRef<HTMLDivElement>(null);
  const panTrackRef = useRef<HTMLDivElement>(null);
  const [contextMenu, setContextMenu] = useState<ContextMenuState | null>(null);
  const [guides, setGuides] = useState<AlignmentGuide>({});
  const [liveVp, setLiveVp] = useState<Viewport | null>(null);

  const nodeTypes = useMemo(() => ({ flowchart: FlowchartNode }), []);
  const edgeTypes = useMemo(
    () => ({
      smoothstep: FlowchartEdge,
      step: FlowchartEdge,
      default: FlowchartEdge,
      straight: FlowchartEdge,
    }),
    []
  );

  const handleDragOver = useCallback((event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = event.dataTransfer.files?.length ? 'copy' : 'move';
  }, []);

  const handleDrop = useCallback(
    async (event: DragEvent<HTMLDivElement>) => {
      event.preventDefault();
      if (canvasSettings.lockCanvas) return;

      const flowPos = reactFlowInstance.screenToFlowPosition({
        x: event.clientX,
        y: event.clientY,
      });

      const snapPoint = (pt: { x: number; y: number }) =>
        canvasSettings.snapToGrid
          ? {
              x: Math.round(pt.x / canvasSettings.gridSize) * canvasSettings.gridSize,
              y: Math.round(pt.y / canvasSettings.gridSize) * canvasSettings.gridSize,
            }
          : { x: Math.round(pt.x), y: Math.round(pt.y) };

      // 1. Dropped image files directly from computer
      const droppedFiles = Array.from(event.dataTransfer.files || []);
      if (droppedFiles.length > 0) {
        const imageFiles = droppedFiles.filter(isValidImageFile);
        if (imageFiles.length === 0) {
          addToast({
            type: 'error',
            title: 'Unsupported image format',
            description: 'Please drop PNG, JPG, JPEG, SVG, or WebP files.',
          });
          return;
        }

        const { saved, rejected } = await imageService.saveImageFiles(imageFiles);
        if (saved.length > 0) {
          bumpUploadLibrary();
          saved.forEach((asset, idx) => {
            addImageNode(
              asset,
              snapPoint({ x: flowPos.x + idx * 32, y: flowPos.y + idx * 32 })
            );
          });
          addToast({
            type: 'success',
            title: saved.length === 1 ? 'Image added to canvas' : `${saved.length} images added`,
            description: 'Stored locally in IndexedDB.',
          });
        }
        if (rejected.length > 0) {
          addToast({
            type: 'warning',
            title: 'Skipped invalid files',
            description: rejected.join(', '),
          });
        }
        return;
      }

      // 2. Dragged uploaded image from Upload Library
      const uploadedImageId = event.dataTransfer.getData('application/flowcraft-uploaded-image');
      if (uploadedImageId) {
        const asset = await imageService.getImageById(uploadedImageId);
        if (asset) {
          addImageNode(asset, snapPoint(flowPos));
        }
        return;
      }

      const shape = event.dataTransfer.getData('application/flowcraft-shape') as ShapeType;
      const iconRaw = event.dataTransfer.getData('application/flowcraft-icon');
      if (!shape && !iconRaw) return;

      const snapped = snapPoint(flowPos);

      if (iconRaw) {
        try {
          const parsed = JSON.parse(iconRaw) as { iconId: string; label: string };
          if (parsed?.iconId) {
            addNode('icon', snapped, parsed.label, { iconId: parsed.iconId });
          }
        } catch {
          // Ignore malformed drag payload
        }
        return;
      }

      addNode(shape, snapped);
    },
    [
      addImageNode,
      addNode,
      addToast,
      bumpUploadLibrary,
      canvasSettings,
      reactFlowInstance,
    ]
  );

  const handleNodeDragStart: OnNodeDrag<FlowNode> = useCallback(() => {
    pushHistory();
  }, [pushHistory]);

  const handleNodeDrag: OnNodeDrag<FlowNode> = useCallback(
    (_event, draggedNode) => {
      const draggedDims = getNodeDimensions(draggedNode);
      const cx = draggedNode.position.x + draggedDims.width / 2;
      const cy = draggedNode.position.y + draggedDims.height / 2;

      let matchX: number | undefined;
      let matchY: number | undefined;
      const threshold = 7;

      for (const other of nodes) {
        if (other.id === draggedNode.id) continue;
        const dims = getNodeDimensions(other);
        const ocx = other.position.x + dims.width / 2;
        const ocy = other.position.y + dims.height / 2;
        if (Math.abs(cx - ocx) < threshold) matchX = ocx;
        if (Math.abs(cy - ocy) < threshold) matchY = ocy;
      }

      setGuides({ x: matchX, y: matchY });
    },
    [nodes]
  );

  const handleNodeDragStop: OnNodeDrag<FlowNode> = useCallback(() => {
    setGuides({});
  }, []);

  const handleNodeContextMenu: NodeMouseHandler<FlowNode> = useCallback(
    (event, node) => {
      event.preventDefault();
      const bounds = wrapperRef.current?.getBoundingClientRect();
      if (!bounds) return;

      // Ensure right-clicked node is selected
      if (!node.selected) {
        selectSingleNode(node.id);
      }

      setContextMenu({
        x: Math.min(event.clientX - bounds.left, bounds.width - 200),
        y: Math.min(event.clientY - bounds.top, bounds.height - 260),
        nodeId: node.id,
      });
    },
    [selectSingleNode]
  );

  const handlePaneContextMenu = useCallback((event: MouseEvent | globalThis.MouseEvent) => {
    event.preventDefault();
    const bounds = wrapperRef.current?.getBoundingClientRect();
    if (!bounds) return;
    setContextMenu({
      x: Math.min(event.clientX - bounds.left, bounds.width - 200),
      y: Math.min(event.clientY - bounds.top, bounds.height - 180),
    });
  }, []);

  const activeContextNode = contextMenu?.nodeId
    ? nodes.find((n) => n.id === contextMenu.nodeId)
    : undefined;

  // Convert guide flow coordinates to screen coordinates inside wrapper
  const vp = liveVp || reactFlowInstance.getViewport();
  const guideScreenX = guides.x !== undefined ? guides.x * vp.zoom + vp.x : undefined;
  const guideScreenY = guides.y !== undefined ? guides.y * vp.zoom + vp.y : undefined;

  // Horizontal Pan Bar calculations
  const wrapperWidth = wrapperRef.current?.clientWidth || 1000;
  const zoom = vp.zoom || 1;
  const viewW = wrapperWidth / zoom;
  const nodeXs = nodes.map((n) => n.position.x);
  const nodeRights = nodes.map((n) => n.position.x + getNodeDimensions(n).width);
  const minNodeX = nodeXs.length > 0 ? Math.min(...nodeXs) : 0;
  const maxNodeX = nodeRights.length > 0 ? Math.max(...nodeRights) : 800;
  const worldMinX = Math.min(-900, minNodeX - 900);
  const worldMaxX = Math.max(1800, maxNodeX + 900);
  const worldSpan = Math.max(viewW + 600, worldMaxX - worldMinX);
  const scrollRange = Math.max(1, worldSpan - viewW);
  const viewLeft = -vp.x / zoom;
  const thumbWidthPct = clamp((viewW / worldSpan) * 100, 14, 72);
  const scrollRatio = clamp((viewLeft - worldMinX) / scrollRange, 0, 1);
  const thumbLeftPct = scrollRatio * (100 - thumbWidthPct);

  const applyHorizontalPanByRatio = useCallback(
    (ratio: number) => {
      const clamped = clamp(ratio, 0, 1);
      const currentVp = reactFlowInstance.getViewport();
      const z = currentVp.zoom || 1;
      const w = wrapperRef.current?.clientWidth || 1000;
      const vw = w / z;
      const range = Math.max(1, worldSpan - vw);
      const nextViewLeft = worldMinX + clamped * range;
      const nextVp: Viewport = { x: -nextViewLeft * z, y: currentVp.y, zoom: z };
      reactFlowInstance.setViewport(nextVp);
      setLiveVp(nextVp);
      setViewport(nextVp);
    },
    [reactFlowInstance, setViewport, worldMinX, worldSpan]
  );

  const nudgeHorizontal = useCallback(
    (deltaScreenPx: number) => {
      const currentVp = reactFlowInstance.getViewport();
      const nextVp: Viewport = {
        x: currentVp.x - deltaScreenPx,
        y: currentVp.y,
        zoom: currentVp.zoom,
      };
      reactFlowInstance.setViewport(nextVp, { duration: 160 });
      setLiveVp(nextVp);
      setViewport(nextVp);
    },
    [reactFlowInstance, setViewport]
  );

  const handleThumbPointerDown = useCallback(
    (e: ReactPointerEvent<HTMLDivElement>) => {
      e.preventDefault();
      e.stopPropagation();
      const trackEl = panTrackRef.current;
      if (!trackEl) return;
      const trackWidth = trackEl.getBoundingClientRect().width;
      const usableTrack = Math.max(1, trackWidth * (1 - thumbWidthPct / 100));
      const startX = e.clientX;
      const startRatio = scrollRatio;

      const onMove = (moveEvt: PointerEvent) => {
        const dx = moveEvt.clientX - startX;
        applyHorizontalPanByRatio(startRatio + dx / usableTrack);
      };
      const onUp = () => {
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
      };
      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
    },
    [applyHorizontalPanByRatio, scrollRatio, thumbWidthPct]
  );

  const handleTrackPointerDown = useCallback(
    (e: ReactPointerEvent<HTMLDivElement>) => {
      const trackEl = panTrackRef.current;
      if (!trackEl) return;
      const rect = trackEl.getBoundingClientRect();
      const thumbPx = (thumbWidthPct / 100) * rect.width;
      const usable = Math.max(1, rect.width - thumbPx);
      const targetLeft = e.clientX - rect.left - thumbPx / 2;
      applyHorizontalPanByRatio(targetLeft / usable);
    },
    [applyHorizontalPanByRatio, thumbWidthPct]
  );

  const showOverlayGrid =
    canvasSettings.showGrid &&
    canvasSettings.backgroundConfig?.mode !== 'pattern' &&
    canvasSettings.backgroundConfig?.visible !== false;

  return (
    <div
      ref={wrapperRef}
      className="flex-1 h-full relative overflow-hidden"
      onClick={() => contextMenu && setContextMenu(null)}
    >
      {/* Dedicated Canvas Background Layer (Strictly behind nodes/edges, non-interactive) */}
      <CanvasBackgroundLayer
        config={canvasSettings.backgroundConfig}
        fallbackColor={canvasSettings.canvasBackground}
      />

      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        className="light relative z-10 bg-transparent!"
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onReconnect={onReconnectEdge}
        edgesReconnectable={!canvasSettings.lockCanvas}
        reconnectRadius={28}
        connectionRadius={34}
        connectionLineType={ConnectionLineType.SmoothStep}
        connectionLineStyle={{ stroke: '#3B49DF', strokeWidth: 2.2 }}
        onDrop={(e) => void handleDrop(e)}
        onDragOver={handleDragOver}
        onNodeDragStart={handleNodeDragStart}
        onNodeDrag={handleNodeDrag}
        onNodeDragStop={handleNodeDragStop}
        onNodeContextMenu={handleNodeContextMenu}
        onPaneContextMenu={handlePaneContextMenu}
        onPaneClick={() => setContextMenu(null)}
        onMove={(_evt, nextVp) => {
          setLiveVp(nextVp);
        }}
        onMoveEnd={(_evt, nextVp) => {
          setLiveVp(nextVp);
          setViewport(nextVp);
          onZoomChange(Math.round(nextVp.zoom * 100));
        }}
        defaultViewport={viewport}
        connectionMode={ConnectionMode.Loose}
        snapToGrid={canvasSettings.snapToGrid}
        snapGrid={[canvasSettings.gridSize, canvasSettings.gridSize]}
        nodesDraggable={!canvasSettings.lockCanvas}
        nodesConnectable={!canvasSettings.lockCanvas}
        elementsSelectable={true}
        selectionOnDrag
        selectionMode={SelectionMode.Partial}
        panOnDrag={[1, 2]}
        panOnScroll
        zoomOnScroll
        minZoom={0.2}
        maxZoom={2.5}
        deleteKeyCode={null}
        proOptions={{ hideAttribution: true }}
      >
        {showOverlayGrid && (
          <Background
            variant={BackgroundVariant.Dots}
            gap={canvasSettings.gridSize}
            size={1.25}
            color="#CBD5E1"
            bgColor="transparent"
          />
        )}

        {canvasSettings.showMinimap && (
          <MiniMap
            pannable
            zoomable
            nodeStrokeWidth={2}
            nodeColor={(n) => (n.data as FlowNode['data'])?.fillColor || '#FFFFFF'}
            nodeStrokeColor={(n) => (n.data as FlowNode['data'])?.borderColor || '#111827'}
            maskColor="rgba(243, 242, 238, 0.72)"
            className="bg-white/95! backdrop-blur-md! bottom-4! right-4!"
          />
        )}
      </ReactFlow>

      {/* Left / Right Horizontal Pan Scrollbar (Centered) */}
      <div
        className="absolute bottom-3.5 left-1/2 -translate-x-1/2 z-20 w-[min(380px,calc(100%-2.5rem))] md:w-[min(420px,calc(100%-28rem))] flex items-center gap-1.5 bg-white/90 backdrop-blur-md border border-[#121316]/10 rounded-full px-2 py-1 shadow-[0_6px_20px_-6px_rgba(18,19,22,0.16)]"
        role="region"
        aria-label="Horizontal canvas scroll bar"
      >
        <button
          type="button"
          onClick={() => nudgeHorizontal(-220)}
          className="p-1 rounded-full text-[#3C404D] hover:text-[#121316] hover:bg-surface-section transition-colors shrink-0"
          title="Move canvas left"
          aria-label="Move canvas left"
        >
          <ChevronLeft className="w-3.5 h-3.5" />
        </button>

        <div
          ref={panTrackRef}
          onPointerDown={handleTrackPointerDown}
          className="relative flex-1 h-3 rounded-full bg-[#EAE8E1] cursor-pointer overflow-hidden"
          title="Drag or click to pan left and right"
        >
          <div
            onPointerDown={handleThumbPointerDown}
            style={{
              width: `${thumbWidthPct}%`,
              left: `${thumbLeftPct}%`,
            }}
            className="absolute top-0.5 bottom-0.5 rounded-full bg-[#121316]/75 hover:bg-brand cursor-grab active:cursor-grabbing transition-colors"
          />
        </div>

        <button
          type="button"
          onClick={() => nudgeHorizontal(220)}
          className="p-1 rounded-full text-[#3C404D] hover:text-[#121316] hover:bg-surface-section transition-colors shrink-0"
          title="Move canvas right"
          aria-label="Move canvas right"
        >
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Smart Alignment Guides while dragging */}
      {guideScreenX !== undefined && (
        <div
          className="pointer-events-none absolute top-0 bottom-0 border-l border-dashed border-brand z-20"
          style={{ left: `${guideScreenX}px` }}
        />
      )}
      {guideScreenY !== undefined && (
        <div
          className="pointer-events-none absolute left-0 right-0 border-t border-dashed border-brand z-20"
          style={{ top: `${guideScreenY}px` }}
        />
      )}

      {/* Subtle empty canvas onboarding hint */}
      {nodes.length === 0 && (
        <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center p-6">
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="fc-surface-card max-w-sm text-center rounded-2xl px-7 py-6 backdrop-blur-xl"
          >
            <p className="text-sm font-bold text-[#121316]">
              Drag a shape from the left library to begin
            </p>
            <p className="text-xs text-ink-muted mt-1.5 leading-relaxed">
              Click any shape or icon to add it, drop or Ctrl+V images onto the canvas, or open
              the AI Assistant to generate a workflow.
            </p>
          </motion.div>
        </div>
      )}

      {/* Right-click Context Menu */}
      {contextMenu && (
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: -4 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.14 }}
          style={{ left: contextMenu.x, top: contextMenu.y }}
          className="absolute z-40 w-50 bg-white/95 backdrop-blur-xl border border-[#121316]/10 rounded-xl shadow-[0_18px_40px_-12px_rgba(18,19,22,0.24)] py-1.5 text-xs"
          onClick={(e) => e.stopPropagation()}
        >
          {activeContextNode ? (
            <>
              <button
                type="button"
                onClick={() => {
                  setEditingNodeId(activeContextNode.id);
                  setContextMenu(null);
                }}
                className="w-full px-3.5 py-2 text-left hover:bg-surface-section flex items-center gap-2.5 text-[#121316]"
              >
                <Edit3 className="w-3.5 h-3.5 text-ink-muted" />
                Edit Text
              </button>
              <button
                type="button"
                onClick={() => {
                  duplicateSelected();
                  setContextMenu(null);
                }}
                className="w-full px-3.5 py-2 text-left hover:bg-surface-section flex items-center gap-2.5 text-[#121316]"
              >
                <CopyPlus className="w-3.5 h-3.5 text-ink-muted" />
                Duplicate
              </button>
              <button
                type="button"
                onClick={() => {
                  copySelected();
                  setContextMenu(null);
                }}
                className="w-full px-3.5 py-2 text-left hover:bg-surface-section flex items-center gap-2.5 text-[#121316]"
              >
                <Copy className="w-3.5 h-3.5 text-ink-muted" />
                Copy
              </button>
              <div className="my-1 border-t border-[#121316]/[0.07]" />
              <button
                type="button"
                onClick={() => {
                  reorderNodeZIndex(activeContextNode.id, 'forward');
                  setContextMenu(null);
                }}
                className="w-full px-3.5 py-2 text-left hover:bg-surface-section flex items-center gap-2.5 text-[#121316]"
              >
                <ArrowUpToLine className="w-3.5 h-3.5 text-ink-muted" />
                Bring Forward
              </button>
              <button
                type="button"
                onClick={() => {
                  reorderNodeZIndex(activeContextNode.id, 'backward');
                  setContextMenu(null);
                }}
                className="w-full px-3.5 py-2 text-left hover:bg-surface-section flex items-center gap-2.5 text-[#121316]"
              >
                <ArrowDownToLine className="w-3.5 h-3.5 text-ink-muted" />
                Send Backward
              </button>
              <button
                type="button"
                onClick={() => {
                  toggleNodeLock(activeContextNode.id);
                  setContextMenu(null);
                }}
                className="w-full px-3.5 py-2 text-left hover:bg-surface-section flex items-center gap-2.5 text-[#121316]"
              >
                {activeContextNode.data.locked ? (
                  <Unlock className="w-3.5 h-3.5 text-ink-muted" />
                ) : (
                  <Lock className="w-3.5 h-3.5 text-ink-muted" />
                )}
                {activeContextNode.data.locked ? 'Unlock' : 'Lock'}
              </button>
              <div className="my-1 border-t border-[#121316]/[0.07]" />
              <button
                type="button"
                onClick={() => {
                  deleteSelected();
                  setContextMenu(null);
                }}
                className="w-full px-3.5 py-2 text-left hover:bg-red-50 flex items-center gap-2.5 text-[#DC2626]"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Delete
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                disabled={!hasClipboard}
                onClick={() => {
                  pasteClipboard();
                  setContextMenu(null);
                }}
                className="w-full px-3.5 py-2 text-left hover:bg-surface-section disabled:opacity-40 flex items-center gap-2.5 text-[#121316]"
              >
                <Clipboard className="w-3.5 h-3.5 text-ink-muted" />
                Paste Here
              </button>
              <button
                type="button"
                onClick={() => {
                  runAutoLayout('TB');
                  setContextMenu(null);
                }}
                className="w-full px-3.5 py-2 text-left hover:bg-surface-section flex items-center gap-2.5 text-[#121316]"
              >
                <LayoutGrid className="w-3.5 h-3.5 text-ink-muted" />
                Auto-Layout Diagram
              </button>
              <button
                type="button"
                onClick={() => {
                  reactFlowInstance.fitView({ padding: 0.2, duration: 250 });
                  setContextMenu(null);
                }}
                className="w-full px-3.5 py-2 text-left hover:bg-surface-section flex items-center gap-2.5 text-[#121316]"
              >
                <Maximize2 className="w-3.5 h-3.5 text-ink-muted" />
                Fit Diagram to Screen
              </button>
            </>
          )}
        </motion.div>
      )}
    </div>
  );
}
