import { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  Bot,
  Check,
  Clipboard,
  Copy,
  Download,
  History,
  Keyboard,
  LayoutGrid,
  Loader2,
  Maximize2,
  MoreHorizontal,
  PanelLeft,
  PanelRight,
  Redo2,
  Save,
  Trash2,
  Undo2,
  ZoomIn,
  ZoomOut,
  AlertCircle,
} from 'lucide-react';
import { Logo } from '../common/Logo';
import { useEditorStore } from '../../store/editorStore';
import { useAppStore } from '../../store/appStore';

interface EditorToolbarProps {
  zoomPercent: number;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onFitView: () => void;
  onSaveCheckpoint: () => void;
  onOpenExport: () => void;
  onOpenHistory: () => void;
  onOpenShortcuts: () => void;
  onToggleLeftSidebar: () => void;
  onToggleRightSidebar: () => void;
}

export function EditorToolbar({
  zoomPercent,
  onZoomIn,
  onZoomOut,
  onFitView,
  onSaveCheckpoint,
  onOpenExport,
  onOpenHistory,
  onOpenShortcuts,
  onToggleLeftSidebar,
  onToggleRightSidebar,
}: EditorToolbarProps) {
  const title = useEditorStore((s) => s.title);
  const setTitle = useEditorStore((s) => s.setTitle);
  const saveStatus = useEditorStore((s) => s.saveStatus);
  const canUndo = useEditorStore((s) => s.past.length > 0);
  const canRedo = useEditorStore((s) => s.future.length > 0);
  const hasClipboard = useEditorStore((s) => Boolean(s.clipboard?.nodes.length));
  const hasSelection = useEditorStore(
    (s) => s.nodes.some((n) => n.selected) || s.edges.some((e) => e.selected)
  );

  const undo = useEditorStore((s) => s.undo);
  const redo = useEditorStore((s) => s.redo);
  const copySelected = useEditorStore((s) => s.copySelected);
  const pasteClipboard = useEditorStore((s) => s.pasteClipboard);
  const deleteSelected = useEditorStore((s) => s.deleteSelected);
  const runAutoLayout = useEditorStore((s) => s.runAutoLayout);
  const toggleAssistant = useAppStore((s) => s.toggleAssistant);
  const assistantOpen = useAppStore((s) => s.assistantOpen);

  const [moreOpen, setMoreOpen] = useState(false);
  const moreRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (moreRef.current && !moreRef.current.contains(e.target as Node)) {
        setMoreOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="h-14 bg-[#FCFCFA]/95 backdrop-blur-xl border-b border-[#121316]/8 px-3 sm:px-4 flex items-center justify-between gap-2 shrink-0 z-30 shadow-[0_1px_2px_rgba(18,19,22,0.03)]">
      {/* LEFT ZONE: Logo, Dashboard Back, Editable Diagram Title */}
      <div className="flex items-center gap-2 min-w-0">
        <button
          type="button"
          onClick={onToggleLeftSidebar}
          className="lg:hidden p-2 rounded-lg text-ink-muted hover:text-[#121316] hover:bg-surface-section transition-colors"
          aria-label="Toggle shape library"
          title="Toggle shape library"
        >
          <PanelLeft className="w-4 h-4" />
        </button>

        <Link
          to="/dashboard"
          className="p-2 rounded-lg text-ink-muted hover:text-[#121316] hover:bg-surface-section transition-colors shrink-0"
          title="Back to Workspace Dashboard"
          aria-label="Back to Workspace Dashboard"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>

        <Link to="/" className="hidden sm:inline-flex items-center shrink-0" aria-label="FlowCraft Home">
          <Logo showWordmark={false} size="sm" />
        </Link>

        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          aria-label="Diagram title"
          className="text-sm font-bold text-[#121316] bg-transparent border border-transparent hover:border-[#121316]/10 focus:border-brand focus:bg-white rounded-lg px-2.5 py-1 min-w-[110px] max-w-[180px] sm:max-w-[230px] truncate focus:outline-none transition-all"
        />
      </div>

      {/* CENTER ZONE: Core Editing & Zoom Controls */}
      <div className="hidden md:flex items-center gap-1.5 p-1 rounded-xl bg-surface-section border border-[#121316]/6">
        <div className="flex items-center gap-0.5 pr-1.5 border-r border-[#121316]/8">
          <button
            type="button"
            onClick={undo}
            disabled={!canUndo}
            title="Undo (Ctrl+Z)"
            aria-label="Undo"
            className="p-1.5 rounded-lg text-[#121316] hover:bg-white hover:shadow-xs disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:shadow-none transition-all"
          >
            <Undo2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={redo}
            disabled={!canRedo}
            title="Redo (Ctrl+Shift+Z)"
            aria-label="Redo"
            className="p-1.5 rounded-lg text-[#121316] hover:bg-white hover:shadow-xs disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:shadow-none transition-all"
          >
            <Redo2 className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-center gap-0.5 px-1.5 border-r border-[#121316]/8">
          <button
            type="button"
            onClick={copySelected}
            disabled={!hasSelection}
            title="Copy (Ctrl+C)"
            aria-label="Copy selected"
            className="p-1.5 rounded-lg text-[#121316] hover:bg-white hover:shadow-xs disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:shadow-none transition-all"
          >
            <Copy className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={pasteClipboard}
            disabled={!hasClipboard}
            title="Paste (Ctrl+V)"
            aria-label="Paste"
            className="p-1.5 rounded-lg text-[#121316] hover:bg-white hover:shadow-xs disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:shadow-none transition-all"
          >
            <Clipboard className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={deleteSelected}
            disabled={!hasSelection}
            title="Delete (Del)"
            aria-label="Delete selected"
            className="p-1.5 rounded-lg text-[#121316] hover:text-[#DC2626] hover:bg-red-50 disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-[#121316] transition-all"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-center gap-0.5 px-1.5 border-r border-[#121316]/8">
          <button
            type="button"
            onClick={onZoomOut}
            title="Zoom Out (Ctrl+-)"
            aria-label="Zoom out"
            className="p-1.5 rounded-lg text-[#121316] hover:bg-white hover:shadow-xs transition-all"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <span className="text-xs font-mono tabular-nums text-[#3C404D] font-medium w-11 text-center select-none">
            {zoomPercent}%
          </span>
          <button
            type="button"
            onClick={onZoomIn}
            title="Zoom In (Ctrl++)"
            aria-label="Zoom in"
            className="p-1.5 rounded-lg text-[#121316] hover:bg-white hover:shadow-xs transition-all"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onFitView}
            title="Fit to Screen (Ctrl+0)"
            aria-label="Fit diagram to screen"
            className="p-1.5 rounded-lg text-[#121316] hover:bg-white hover:shadow-xs transition-all"
          >
            <Maximize2 className="w-4 h-4" />
          </button>
        </div>

        <button
          type="button"
          onClick={() => runAutoLayout('TB')}
          title="Auto-Layout Diagram"
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold text-[#121316] hover:text-brand hover:bg-white hover:shadow-xs rounded-lg transition-all whitespace-nowrap shrink-0"
        >
          <LayoutGrid className="w-3.5 h-3.5" />
          <span className="hidden xl:inline">Auto-Layout</span>
        </button>
      </div>

      {/* RIGHT ZONE: Save Status, Local AI Assistant, Export, More */}
      <div className="flex items-center gap-2 shrink-0">
        {/* Save status */}
        <div
          className="hidden sm:flex items-center gap-1.5 text-xs text-ink-muted pr-1 whitespace-nowrap"
          aria-live="polite"
        >
          {saveStatus === 'saving' && (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin text-brand" />
              <span>Saving...</span>
            </>
          )}
          {saveStatus === 'saved' && (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#ECFDF5] border border-[#059669]/15 text-[11px] font-medium text-[#065F46]">
              <Check className="w-3 h-3 text-[#059669]" />
              <span>Saved locally</span>
            </span>
          )}
          {saveStatus === 'unsaved' && (
            <span className="text-[#C67A08] font-medium">Unsaved changes</span>
          )}
          {saveStatus === 'error' && (
            <>
              <AlertCircle className="w-3.5 h-3.5 text-[#DC2626]" />
              <span className="text-[#DC2626]">Save error</span>
            </>
          )}
        </div>

        {/* AI Assistant Button */}
        <button
          type="button"
          onClick={toggleAssistant}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-full border transition-all whitespace-nowrap shrink-0 ${
            assistantOpen
              ? 'bg-brand-soft border-brand text-brand shadow-xs'
              : 'bg-white border-[#121316]/12 text-[#121316] hover:border-brand hover:text-brand'
          }`}
          title="Open AI Assistant"
        >
          <Bot className="w-3.5 h-3.5 text-brand" />
          <span className="hidden sm:inline">AI Assistant</span>
        </button>

        {/* Export CTA */}
        <button
          type="button"
          onClick={onOpenExport}
          className="fc-btn-primary inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold rounded-full whitespace-nowrap shrink-0"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Export</span>
        </button>

        {/* More Options Menu */}
        <div className="relative" ref={moreRef}>
          <button
            type="button"
            onClick={() => setMoreOpen((v) => !v)}
            className="p-2 rounded-lg text-ink-muted hover:text-[#121316] hover:bg-surface-section transition-colors"
            aria-label="More editor options"
            aria-expanded={moreOpen}
          >
            <MoreHorizontal className="w-4 h-4" />
          </button>

          <AnimatePresence>
            {moreOpen && (
              <motion.div
                initial={{ opacity: 0, scale: 0.96, y: -4 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96, y: -4 }}
                transition={{ duration: 0.14 }}
                className="absolute right-0 mt-1.5 w-54 bg-white/95 backdrop-blur-xl border border-[#121316]/10 rounded-xl shadow-[0_18px_40px_-12px_rgba(18,19,22,0.22)] py-1.5 z-50 text-xs"
              >
                <button
                  type="button"
                  onClick={() => {
                    onSaveCheckpoint();
                    setMoreOpen(false);
                  }}
                  className="w-full px-3.5 py-2 text-left text-[#121316] hover:bg-surface-section flex items-center gap-2.5"
                >
                  <Save className="w-3.5 h-3.5 text-ink-muted" />
                  Save Version Checkpoint
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onOpenHistory();
                    setMoreOpen(false);
                  }}
                  className="w-full px-3.5 py-2 text-left text-[#121316] hover:bg-surface-section flex items-center gap-2.5"
                >
                  <History className="w-3.5 h-3.5 text-ink-muted" />
                  Local Version History
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onOpenShortcuts();
                    setMoreOpen(false);
                  }}
                  className="w-full px-3.5 py-2 text-left text-[#121316] hover:bg-surface-section flex items-center gap-2.5"
                >
                  <Keyboard className="w-3.5 h-3.5 text-ink-muted" />
                  Keyboard Shortcuts
                </button>
                <div className="my-1 border-t border-[#121316]/[0.07]" />
                <button
                  type="button"
                  onClick={() => {
                    runAutoLayout('TB');
                    setMoreOpen(false);
                  }}
                  className="w-full px-3.5 py-2 text-left text-[#121316] hover:bg-surface-section flex items-center gap-2.5"
                >
                  <LayoutGrid className="w-3.5 h-3.5 text-ink-muted" />
                  Auto-Layout (Top-Down)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    runAutoLayout('LR');
                    setMoreOpen(false);
                  }}
                  className="w-full px-3.5 py-2 text-left text-[#121316] hover:bg-surface-section flex items-center gap-2.5"
                >
                  <LayoutGrid className="w-3.5 h-3.5 text-ink-muted" />
                  Auto-Layout (Left-Right)
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <button
          type="button"
          onClick={onToggleRightSidebar}
          className="lg:hidden p-2 rounded-lg text-ink-muted hover:text-[#121316] hover:bg-surface-section transition-colors"
          aria-label="Toggle properties panel"
          title="Toggle properties panel"
        >
          <PanelRight className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
}
