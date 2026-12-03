import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ReactFlowProvider, useReactFlow } from '@xyflow/react';
import {
  LayoutGrid,
  Maximize2,
  Plus,
  Redo2,
  SlidersHorizontal,
  Trash2,
  Undo2,
} from 'lucide-react';
import { diagramService } from '../services/diagramService';
import { imageService, getFittedNodeDimensions } from '../services/imageService';
import { useEditorStore } from '../store/editorStore';
import { useAppStore } from '../store/appStore';
import { useAutoSave } from '../hooks/useAutoSave';
import { useKeyboardShortcuts } from '../hooks/useKeyboardShortcuts';
import { EditorToolbar } from '../components/toolbar/EditorToolbar';
import { ShapeLibrarySidebar } from '../components/panels/ShapeLibrarySidebar';
import { PropertiesPanel } from '../components/panels/PropertiesPanel';
import { FlowCanvas } from '../components/canvas/FlowCanvas';
import { ExportModal } from '../components/modals/ExportModal';
import { ShortcutsModal } from '../components/modals/ShortcutsModal';
import { VersionHistoryModal } from '../components/modals/VersionHistoryModal';
import type { Diagram, ShapeType, StoredImageAsset } from '../types/diagram';
import { SHAPE_MAP } from '../data/shapes';

function EditorWorkspaceInner() {
  const { id } = useParams<{ id?: string }>();
  const navigate = useNavigate();
  const reactFlow = useReactFlow();

  const diagramId = useEditorStore((s) => s.diagramId);
  const title = useEditorStore((s) => s.title);
  const nodes = useEditorStore((s) => s.nodes);
  const edges = useEditorStore((s) => s.edges);
  const viewport = useEditorStore((s) => s.viewport);
  const canvasSettings = useEditorStore((s) => s.canvasSettings);
  const loadDiagram = useEditorStore((s) => s.loadDiagram);
  const addNode = useEditorStore((s) => s.addNode);
  const addImageNode = useEditorStore((s) => s.addImageNode);
  const bumpUploadLibrary = useEditorStore((s) => s.bumpUploadLibrary);
  const replaceGraph = useEditorStore((s) => s.replaceGraph);
  const undo = useEditorStore((s) => s.undo);
  const redo = useEditorStore((s) => s.redo);
  const deleteSelected = useEditorStore((s) => s.deleteSelected);
  const runAutoLayout = useEditorStore((s) => s.runAutoLayout);
  const canUndo = useEditorStore((s) => s.past.length > 0);
  const canRedo = useEditorStore((s) => s.future.length > 0);

  const addToast = useAppStore((s) => s.addToast);
  const { saveNow } = useAutoSave();

  const [loading, setLoading] = useState(true);
  const [zoomPercent, setZoomPercent] = useState(100);
  const [exportOpen, setExportOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [leftDrawerOpen, setLeftDrawerOpen] = useState(false);
  const [rightDrawerOpen, setRightDrawerOpen] = useState(false);
  const creatingRef = useRef(false);

  // Load existing diagram by ID or create exactly one new diagram for /editor
  useEffect(() => {
    let active = true;

    async function initDiagram() {
      setLoading(true);
      if (id) {
        const found = await diagramService.getById(id);
        if (!active) return;
        if (found) {
          loadDiagram(found);
          setZoomPercent(Math.round((found.viewport?.zoom || 1) * 100));
          setLoading(false);
          setTimeout(() => {
            if (found.viewport && (found.viewport.x !== 0 || found.viewport.y !== 0 || found.viewport.zoom !== 1)) {
              reactFlow.setViewport(found.viewport);
            } else if (found.nodes.length > 0) {
              reactFlow.fitView({ padding: 0.2, duration: 200 });
            }
          }, 40);
          return;
        }
        addToast({
          type: 'warning',
          title: 'Diagram not found',
          description: 'Creating a fresh local flowchart instead.',
        });
      }

      if (creatingRef.current) return;
      creatingRef.current = true;
      const created = await diagramService.create({ title: 'Untitled Flowchart' });
      creatingRef.current = false;
      if (!active) return;
      loadDiagram(created);
      setLoading(false);
      navigate(`/editor/${created.id}`, { replace: true });
    }

    void initDiagram();
    return () => {
      active = false;
    };
  }, [id]);

  const handleZoomIn = useCallback(() => {
    reactFlow.zoomIn({ duration: 150 });
    setTimeout(() => setZoomPercent(Math.round(reactFlow.getZoom() * 100)), 170);
  }, [reactFlow]);

  const handleZoomOut = useCallback(() => {
    reactFlow.zoomOut({ duration: 150 });
    setTimeout(() => setZoomPercent(Math.round(reactFlow.getZoom() * 100)), 170);
  }, [reactFlow]);

  const handleFitView = useCallback(() => {
    reactFlow.fitView({ padding: 0.2, duration: 220 });
    setTimeout(() => setZoomPercent(Math.round(reactFlow.getZoom() * 100)), 240);
  }, [reactFlow]);

  const handleSaveCheckpoint = useCallback(() => {
    void saveNow(true).then(() => {
      addToast({
        type: 'success',
        title: 'Saved locally',
        description: 'Recorded a local version checkpoint in IndexedDB.',
      });
    });
  }, [saveNow, addToast]);

  const handlePasteImageFiles = useCallback(
    async (files: File[]) => {
      const { saved, rejected } = await imageService.saveImageFiles(files);
      if (saved.length > 0) {
        bumpUploadLibrary();
        const center = reactFlow.screenToFlowPosition({
          x: window.innerWidth / 2,
          y: window.innerHeight / 2,
        });
        saved.forEach((asset, idx) => {
          const fitted = getFittedNodeDimensions(asset.width, asset.height, 260);
          const offset = idx * 28;
          addImageNode(asset, {
            x: Math.round(center.x - fitted.width / 2 + offset),
            y: Math.round(center.y - fitted.height / 2 + offset),
          });
        });
        addToast({
          type: 'success',
          title: saved.length === 1 ? 'Pasted image onto canvas' : `Pasted ${saved.length} images`,
          description: 'Saved locally in IndexedDB.',
        });
      }
      if (rejected.length > 0) {
        addToast({
          type: 'error',
          title: 'Unsupported pasted file',
          description: 'Paste PNG, JPG, JPEG, SVG, or WebP images.',
        });
      }
    },
    [addImageNode, addToast, bumpUploadLibrary, reactFlow]
  );

  useKeyboardShortcuts({
    onSave: handleSaveCheckpoint,
    onZoomIn: handleZoomIn,
    onZoomOut: handleZoomOut,
    onFitView: handleFitView,
    onPasteImageFiles: (files) => void handlePasteImageFiles(files),
  });

  const handleAddShapeByClick = (shape: ShapeType) => {
    const def = SHAPE_MAP[shape] || SHAPE_MAP.process;
    const center = reactFlow.screenToFlowPosition({
      x: window.innerWidth / 2,
      y: window.innerHeight / 2,
    });
    const offset = (nodes.length % 6) * canvasSettings.gridSize;
    const rawX = center.x - def.defaultWidth / 2 + offset;
    const rawY = center.y - def.defaultHeight / 2 + offset;
    const pos = canvasSettings.snapToGrid
      ? {
          x: Math.round(rawX / canvasSettings.gridSize) * canvasSettings.gridSize,
          y: Math.round(rawY / canvasSettings.gridSize) * canvasSettings.gridSize,
        }
      : { x: Math.round(rawX), y: Math.round(rawY) };
    addNode(shape, pos);
    setLeftDrawerOpen(false);
  };

  const handleAddIconByClick = (iconId: string, label: string) => {
    const def = SHAPE_MAP.icon;
    const center = reactFlow.screenToFlowPosition({
      x: window.innerWidth / 2,
      y: window.innerHeight / 2,
    });
    const offset = (nodes.length % 6) * canvasSettings.gridSize;
    const rawX = center.x - def.defaultWidth / 2 + offset;
    const rawY = center.y - def.defaultHeight / 2 + offset;
    const pos = canvasSettings.snapToGrid
      ? {
          x: Math.round(rawX / canvasSettings.gridSize) * canvasSettings.gridSize,
          y: Math.round(rawY / canvasSettings.gridSize) * canvasSettings.gridSize,
        }
      : { x: Math.round(rawX), y: Math.round(rawY) };
    addNode('icon', pos, label, { iconId });
    setLeftDrawerOpen(false);
  };

  const handleAddImageByClick = (asset: StoredImageAsset) => {
    const fitted = getFittedNodeDimensions(asset.width, asset.height, 260);
    const center = reactFlow.screenToFlowPosition({
      x: window.innerWidth / 2,
      y: window.innerHeight / 2,
    });
    const offset = (nodes.length % 6) * canvasSettings.gridSize;
    const rawX = center.x - fitted.width / 2 + offset;
    const rawY = center.y - fitted.height / 2 + offset;
    const pos = canvasSettings.snapToGrid
      ? {
          x: Math.round(rawX / canvasSettings.gridSize) * canvasSettings.gridSize,
          y: Math.round(rawY / canvasSettings.gridSize) * canvasSettings.gridSize,
        }
      : { x: Math.round(rawX), y: Math.round(rawY) };
    addImageNode(asset, pos);
    setLeftDrawerOpen(false);
  };

  const currentDiagramSnapshot: Diagram | null = diagramId
    ? {
        id: diagramId,
        title,
        nodes,
        edges,
        viewport,
        createdAt: Date.now(),
        updatedAt: Date.now(),
        isFavorite: false,
        version: 1,
        canvasSettings,
      }
    : null;

  if (loading) {
    return (
      <div className="h-screen bg-surface-secondary flex items-center justify-center">
        <div className="text-center">
          <div className="w-9 h-9 border-2 border-brand border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-sm font-semibold text-ink-muted mt-3.5">Loading FlowCraft Editor...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen w-screen flex flex-col overflow-hidden bg-surface-secondary">
      <EditorToolbar
        zoomPercent={zoomPercent}
        onZoomIn={handleZoomIn}
        onZoomOut={handleZoomOut}
        onFitView={handleFitView}
        onSaveCheckpoint={handleSaveCheckpoint}
        onOpenExport={() => setExportOpen(true)}
        onOpenHistory={() => setHistoryOpen(true)}
        onOpenShortcuts={() => setShortcutsOpen(true)}
        onToggleLeftSidebar={() => {
          setLeftDrawerOpen((v) => !v);
          setRightDrawerOpen(false);
        }}
        onToggleRightSidebar={() => {
          setRightDrawerOpen((v) => !v);
          setLeftDrawerOpen(false);
        }}
      />

      <div className="flex-1 flex min-h-0 relative">
        {/* Desktop Left Shape Library */}
        <div className="hidden lg:flex h-full">
          <ShapeLibrarySidebar
            onAddShape={handleAddShapeByClick}
            onAddIcon={handleAddIconByClick}
            onAddImage={handleAddImageByClick}
          />
        </div>

        {/* Tablet/Mobile Slide-Over Shape Library */}
        {leftDrawerOpen && (
          <div className="lg:hidden fixed inset-y-14 left-0 z-40 flex shadow-2xl">
            <ShapeLibrarySidebar
              onAddShape={handleAddShapeByClick}
              onAddIcon={handleAddIconByClick}
              onAddImage={handleAddImageByClick}
              onCloseMobile={() => setLeftDrawerOpen(false)}
            />
          </div>
        )}

        {/* Central Interactive Canvas */}
        <FlowCanvas onZoomChange={setZoomPercent} />

        {/* Desktop Right Properties Panel */}
        <div className="hidden lg:flex h-full">
          <PropertiesPanel zoomPercent={zoomPercent} onFitView={handleFitView} />
        </div>

        {/* Tablet/Mobile Slide-Over Properties Panel */}
        {rightDrawerOpen && (
          <div className="lg:hidden fixed inset-y-14 right-0 z-40 flex shadow-2xl">
            <PropertiesPanel
              zoomPercent={zoomPercent}
              onFitView={handleFitView}
              onCloseMobile={() => setRightDrawerOpen(false)}
            />
          </div>
        )}
      </div>

      {/* Mobile Touch Bottom Action Bar */}
      <div className="md:hidden h-13 bg-[#FCFCFA]/95 backdrop-blur-xl border-t border-[#121316]/8 px-2 flex items-center justify-around shrink-0 z-30">
        <button
          type="button"
          onClick={() => {
            setLeftDrawerOpen(true);
            setRightDrawerOpen(false);
          }}
          className="flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-brand bg-brand-soft border border-brand/15 rounded-full"
        >
          <Plus className="w-3.5 h-3.5" />
          Shapes
        </button>
        <button
          type="button"
          onClick={undo}
          disabled={!canUndo}
          className="p-2 text-[#121316] disabled:opacity-30"
          aria-label="Undo"
        >
          <Undo2 className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={redo}
          disabled={!canRedo}
          className="p-2 text-[#121316] disabled:opacity-30"
          aria-label="Redo"
        >
          <Redo2 className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => runAutoLayout('TB')}
          className="p-2 text-[#121316]"
          aria-label="Auto-layout"
        >
          <LayoutGrid className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={handleFitView}
          className="p-2 text-[#121316]"
          aria-label="Fit view"
        >
          <Maximize2 className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={deleteSelected}
          className="p-2 text-[#DC2626]"
          aria-label="Delete selection"
        >
          <Trash2 className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => {
            setRightDrawerOpen(true);
            setLeftDrawerOpen(false);
          }}
          className="p-2 text-[#121316]"
          aria-label="Properties"
        >
          <SlidersHorizontal className="w-4 h-4" />
        </button>
      </div>

      {/* Modals */}
      <ExportModal
        open={exportOpen}
        onClose={() => setExportOpen(false)}
        diagram={currentDiagramSnapshot}
      />
      <ShortcutsModal open={shortcutsOpen} onClose={() => setShortcutsOpen(false)} />
      <VersionHistoryModal
        open={historyOpen}
        diagramId={diagramId}
        onClose={() => setHistoryOpen(false)}
        onRestore={(ver) => {
          replaceGraph(ver.nodes, ver.edges, ver.title);
          addToast({
            type: 'success',
            title: 'Version restored',
            description: `Restored revision ${ver.version} onto the canvas.`,
          });
        }}
      />
    </div>
  );
}

export default function Editor() {
  return (
    <ReactFlowProvider>
      <EditorWorkspaceInner />
    </ReactFlowProvider>
  );
}
