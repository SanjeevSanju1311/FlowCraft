import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import {
  AlignCenter,
  AlignHorizontalDistributeCenter,
  AlignHorizontalJustifyCenter,
  AlignHorizontalJustifyEnd,
  AlignHorizontalJustifyStart,
  AlignLeft,
  AlignRight,
  AlignVerticalDistributeCenter,
  AlignVerticalJustifyCenter,
  AlignVerticalJustifyEnd,
  AlignVerticalJustifyStart,
  ArrowDownToLine,
  ArrowUpToLine,
  Copy,
  Crop,
  Eye,
  EyeOff,
  Grid3X3,
  ImagePlus,
  LayoutGrid,
  Lock,
  Maximize2,
  Plus,
  RotateCcw,
  RotateCw,
  Trash2,
  Unlock,
  X,
} from 'lucide-react';
import { useEditorStore } from '../../store/editorStore';
import { useAppStore } from '../../store/appStore';
import { SHAPE_LIBRARY } from '../../data/shapes';
import { ICON_LIBRARY } from '../../data/icons';
import { DEFAULT_BACKGROUND_CONFIG } from '../../services/diagramService';
import { imageService, isValidBackgroundImageFile } from '../../services/imageService';
import { ImageCropModal } from '../modals/ImageCropModal';
import type {
  BackgroundFitMode,
  BackgroundMode,
  BackgroundRepeatMode,
  CanvasBackgroundConfig,
  EdgeArrowStyle,
  EdgeConnectorType,
  EdgeLabelPosition,
  EdgeLineStyle,
  FontWeight,
  GradientKind,
  PatternVariant,
  ShapeType,
  TextAlign,
} from '../../types/diagram';
import { getNodeDimensions } from '../../utils/layout';
import { generateId } from '../../utils/helpers';

interface PropertiesPanelProps {
  zoomPercent: number;
  onFitView: () => void;
  onCloseMobile?: () => void;
}

const COLOR_SWATCHES = [
  '#FFFFFF',
  '#111827',
  '#F1F5F9',
  '#EEF2FF',
  '#EFF6FF',
  '#ECFDF5',
  '#FEF3C7',
  '#FFF7ED',
  '#FEF2F2',
  '#F5F3FF',
];

const BORDER_SWATCHES = [
  '#111827',
  '#FFFFFF',
  '#64748B',
  '#4F46E5',
  '#2563EB',
  '#059669',
  '#D97706',
  '#DC2626',
];

const TEXT_COLOR_SWATCHES = [
  '#111827',
  '#FFFFFF',
  '#475569',
  '#2563EB',
  '#3B49DF',
  '#059669',
  '#D97706',
  '#DC2626',
];

const SOLID_BG_PRESETS = [
  '#F8FAFC',
  '#FFFFFF',
  '#FAF9F6',
  '#F1F5F9',
  '#EEF2FF',
  '#ECFDF5',
  '#FEF3C7',
  '#121316',
];

const GRADIENT_DIRECTIONS = [
  { label: '↘ 135°', angle: 135, dir: 'bottom right' },
  { label: '↓ 180°', angle: 180, dir: 'bottom' },
  { label: '→ 90°', angle: 90, dir: 'right' },
  { label: '↗ 45°', angle: 45, dir: 'top right' },
];

const FONT_FAMILIES = [
  'Instrument Sans',
  'Bricolage Grotesque',
  'Plus Jakarta Sans',
  'Manrope',
  'JetBrains Mono',
  'Georgia',
  'system-ui',
];

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const clean = hex.replace('#', '').trim();
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean;
  if (!/^[0-9a-fA-F]{6}$/.test(full)) {
    return { r: 248, g: 250, b: 252 };
  }
  return {
    r: parseInt(full.slice(0, 2), 16),
    g: parseInt(full.slice(2, 4), 16),
    b: parseInt(full.slice(4, 6), 16),
  };
}

function rgbToHex(r: number, g: number, b: number): string {
  const clampByte = (v: number) => Math.max(0, Math.min(255, Math.round(v || 0)));
  return (
    '#' +
    [clampByte(r), clampByte(g), clampByte(b)]
      .map((n) => n.toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase()
  );
}

interface NumericDraftInputProps {
  value: number;
  min?: number;
  max?: number;
  onChangeValue: (next: number, commit?: boolean) => void;
  className?: string;
  ariaLabel?: string;
}

function NumericDraftInput({
  value,
  min,
  max,
  onChangeValue,
  className,
  ariaLabel,
}: NumericDraftInputProps) {
  const [draft, setDraft] = useState(() => String(value));
  const [focused, setFocused] = useState(false);

  useEffect(() => {
    if (!focused) {
      setDraft(String(value));
    }
  }, [value, focused]);

  const clampValue = (num: number) => {
    let next = Math.round(num);
    if (typeof min === 'number') next = Math.max(min, next);
    if (typeof max === 'number') next = Math.min(max, next);
    return next;
  };

  const commitDraft = () => {
    const trimmed = draft.trim();
    const parsed = Number(trimmed);
    if (trimmed === '' || !Number.isFinite(parsed)) {
      setDraft(String(value));
      return;
    }
    const clamped = clampValue(parsed);
    setDraft(String(clamped));
    onChangeValue(clamped, true);
  };

  return (
    <input
      type="number"
      min={min}
      max={max}
      aria-label={ariaLabel}
      value={draft}
      onFocus={(e) => {
        setFocused(true);
        e.target.select();
      }}
      onChange={(e) => {
        const raw = e.target.value;
        setDraft(raw);
        if (raw.trim() === '' || raw.trim() === '-') return;
        const parsed = Number(raw);
        if (!Number.isFinite(parsed)) return;
        const withinMin = typeof min !== 'number' || parsed >= min;
        const withinMax = typeof max !== 'number' || parsed <= max;
        if (withinMin && withinMax) {
          onChangeValue(Math.round(parsed), false);
        }
      }}
      onBlur={() => {
        setFocused(false);
        commitDraft();
      }}
      onKeyDown={(e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          e.currentTarget.blur();
        } else if (e.key === 'Escape') {
          e.preventDefault();
          e.stopPropagation();
          setFocused(false);
          setDraft(String(value));
          onChangeValue(value, false);
          e.currentTarget.blur();
        }
      }}
      className={className}
    />
  );
}

export function PropertiesPanel({
  zoomPercent,
  onFitView,
  onCloseMobile,
}: PropertiesPanelProps) {
  const nodes = useEditorStore((s) => s.nodes);
  const edges = useEditorStore((s) => s.edges);
  const canvasSettings = useEditorStore((s) => s.canvasSettings);
  const updateNodeData = useEditorStore((s) => s.updateNodeData);
  const updateNodeGeometry = useEditorStore((s) => s.updateNodeGeometry);
  const changeNodeShape = useEditorStore((s) => s.changeNodeShape);
  const toggleNodeLock = useEditorStore((s) => s.toggleNodeLock);
  const reorderNodeZIndex = useEditorStore((s) => s.reorderNodeZIndex);
  const duplicateSelected = useEditorStore((s) => s.duplicateSelected);
  const deleteSelected = useEditorStore((s) => s.deleteSelected);
  const updateEdgeProperties = useEditorStore((s) => s.updateEdgeProperties);
  const updateCanvasSettings = useEditorStore((s) => s.updateCanvasSettings);
  const alignNodes = useEditorStore((s) => s.alignNodes);
  const runAutoLayout = useEditorStore((s) => s.runAutoLayout);
  const bumpUploadLibrary = useEditorStore((s) => s.bumpUploadLibrary);
  const addToast = useAppStore((s) => s.addToast);

  const [cropOpen, setCropOpen] = useState(false);
  const [forceBgView, setForceBgView] = useState(false);
  const bgImageInputRef = useRef<HTMLInputElement>(null);

  const selectedNodes = nodes.filter((n) => n.selected);
  const selectedEdges = edges.filter((e) => e.selected);
  const activeNode = !forceBgView && selectedNodes.length === 1 ? selectedNodes[0] : null;
  const activeEdge =
    !forceBgView && selectedNodes.length === 0 && selectedEdges.length === 1
      ? selectedEdges[0]
      : null;
  const isCanvasView = forceBgView || (!activeNode && !activeEdge && selectedNodes.length === 0);

  const bgConfig: CanvasBackgroundConfig = {
    ...DEFAULT_BACKGROUND_CONFIG,
    solidColor: canvasSettings.canvasBackground || DEFAULT_BACKGROUND_CONFIG.solidColor,
    ...(canvasSettings.backgroundConfig || {}),
  };

  const updateBackgroundConfig = (patch: Partial<CanvasBackgroundConfig>) => {
    const nextBg: CanvasBackgroundConfig = { ...bgConfig, ...patch };
    updateCanvasSettings({
      backgroundConfig: nextBg,
      ...(patch.solidColor ? { canvasBackground: patch.solidColor } : {}),
    });
  };

  const handleResetBackground = () => {
    updateCanvasSettings({
      canvasBackground: '#F8FAFC',
      backgroundConfig: { ...DEFAULT_BACKGROUND_CONFIG },
    });
    addToast({
      type: 'info',
      title: 'Background reset',
      description: 'Restored default canvas background settings.',
    });
  };

  const handleUploadBgImage = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!isValidBackgroundImageFile(file)) {
      addToast({
        type: 'error',
        title: 'Unsupported background image',
        description: 'Please upload a PNG, JPG, JPEG, or WebP image.',
      });
      return;
    }
    const asset = await imageService.saveImageFile(file);
    bumpUploadLibrary();
    updateBackgroundConfig({
      visible: true,
      mode: 'image',
      imageId: asset.id,
      imageSrc: asset.dataUrl,
    });
    addToast({
      type: 'success',
      title: 'Background image applied',
      description: `Saved "${asset.name}" locally in IndexedDB.`,
    });
  };

  const panelTitle = isCanvasView
    ? 'Canvas & Background'
    : selectedNodes.length > 1
    ? `${selectedNodes.length} Shapes Selected`
    : activeNode?.data.shape === 'image'
    ? 'Image Properties'
    : activeNode
    ? 'Shape Properties'
    : 'Connector Properties';

  const solidRgb = hexToRgb(bgConfig.solidColor);

  return (
    <aside
      aria-label="Properties panel"
      className="w-[288px] bg-[#FCFCFA] border-l border-[#121316]/8 flex flex-col h-full shrink-0"
    >
      <div className="px-4 py-3.5 border-b border-[#121316]/8 flex items-center justify-between gap-2">
        <h2 className="text-xs font-bold text-[#121316] tracking-tight truncate">{panelTitle}</h2>
        <div className="flex items-center gap-1.5 shrink-0">
          {(activeNode || activeEdge || selectedNodes.length > 1) && (
            <button
              type="button"
              onClick={() => setForceBgView(true)}
              className="px-2 py-1 text-[10px] font-semibold rounded-md bg-white border border-[#121316]/10 text-[#3C404D] hover:border-brand hover:text-brand transition-colors"
            >
              Background
            </button>
          )}
          {forceBgView && (selectedNodes.length > 0 || selectedEdges.length > 0) && (
            <button
              type="button"
              onClick={() => setForceBgView(false)}
              className="px-2 py-1 text-[10px] font-semibold rounded-md bg-brand-soft text-brand"
            >
              Selection
            </button>
          )}
          {onCloseMobile && (
            <button
              type="button"
              onClick={onCloseMobile}
              className="lg:hidden p-1.5 text-ink-muted hover:text-[#121316] rounded-lg hover:bg-surface-section"
              aria-label="Close properties panel"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-5 text-xs">
        {/* MULTI-NODE ALIGNMENT & ACTIONS */}
        {!forceBgView && selectedNodes.length > 1 && (
          <>
            <div>
              <p className="text-[10px] font-mono uppercase tracking-[0.08em] font-semibold text-ink-muted mb-2">
                Smart Alignment
              </p>
              <div className="grid grid-cols-3 gap-1.5">
                <button
                  type="button"
                  onClick={() => alignNodes('left')}
                  title="Align Left"
                  className="flex items-center justify-center gap-1 py-2 bg-white border border-[#121316]/9 rounded-lg hover:border-brand hover:text-brand transition-colors"
                >
                  <AlignHorizontalJustifyStart className="w-3.5 h-3.5" />
                  <span>Left</span>
                </button>
                <button
                  type="button"
                  onClick={() => alignNodes('center')}
                  title="Align Horizontal Center"
                  className="flex items-center justify-center gap-1 py-2 bg-white border border-[#121316]/9 rounded-lg hover:border-brand hover:text-brand transition-colors"
                >
                  <AlignHorizontalJustifyCenter className="w-3.5 h-3.5" />
                  <span>Center</span>
                </button>
                <button
                  type="button"
                  onClick={() => alignNodes('right')}
                  title="Align Right"
                  className="flex items-center justify-center gap-1 py-2 bg-white border border-[#121316]/9 rounded-lg hover:border-brand hover:text-brand transition-colors"
                >
                  <AlignHorizontalJustifyEnd className="w-3.5 h-3.5" />
                  <span>Right</span>
                </button>
                <button
                  type="button"
                  onClick={() => alignNodes('top')}
                  title="Align Top"
                  className="flex items-center justify-center gap-1 py-2 bg-white border border-[#121316]/9 rounded-lg hover:border-brand hover:text-brand transition-colors"
                >
                  <AlignVerticalJustifyStart className="w-3.5 h-3.5" />
                  <span>Top</span>
                </button>
                <button
                  type="button"
                  onClick={() => alignNodes('middle')}
                  title="Align Vertical Middle"
                  className="flex items-center justify-center gap-1 py-2 bg-white border border-[#121316]/9 rounded-lg hover:border-brand hover:text-brand transition-colors"
                >
                  <AlignVerticalJustifyCenter className="w-3.5 h-3.5" />
                  <span>Middle</span>
                </button>
                <button
                  type="button"
                  onClick={() => alignNodes('bottom')}
                  title="Align Bottom"
                  className="flex items-center justify-center gap-1 py-2 bg-white border border-[#121316]/9 rounded-lg hover:border-brand hover:text-brand transition-colors"
                >
                  <AlignVerticalJustifyEnd className="w-3.5 h-3.5" />
                  <span>Bottom</span>
                </button>
              </div>
            </div>

            {selectedNodes.length >= 3 && (
              <div>
                <p className="text-[10px] font-mono uppercase tracking-[0.08em] font-semibold text-ink-muted mb-2">
                  Distribute Spacing
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => alignNodes('distribute-h')}
                    className="flex items-center justify-center gap-1.5 py-2 bg-white border border-[#121316]/9 rounded-lg hover:border-brand hover:text-brand transition-colors"
                  >
                    <AlignHorizontalDistributeCenter className="w-3.5 h-3.5" />
                    Horizontal
                  </button>
                  <button
                    type="button"
                    onClick={() => alignNodes('distribute-v')}
                    className="flex items-center justify-center gap-1.5 py-2 bg-white border border-[#121316]/9 rounded-lg hover:border-brand hover:text-brand transition-colors"
                  >
                    <AlignVerticalDistributeCenter className="w-3.5 h-3.5" />
                    Vertical
                  </button>
                </div>
              </div>
            )}

            <div className="pt-3 border-t border-[#121316]/8 flex gap-2">
              <button
                type="button"
                onClick={duplicateSelected}
                className="flex-1 flex items-center justify-center gap-1.5 py-2 bg-white border border-[#121316]/10 rounded-xl hover:bg-surface-section font-semibold transition-colors"
              >
                <Copy className="w-3.5 h-3.5" />
                Duplicate
              </button>
              <button
                type="button"
                onClick={deleteSelected}
                className="flex-1 flex items-center justify-center gap-1.5 py-2 bg-white border border-red-200 text-[#DC2626] rounded-xl hover:bg-red-50 font-semibold transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Delete
              </button>
            </div>
          </>
        )}

        {/* SINGLE NODE PROPERTIES */}
        {activeNode && (() => {
          const dims = getNodeDimensions(activeNode);
          const data = activeNode.data;
          const isImage = data.shape === 'image';
          const supportsRadius =
            data.shape === 'process' ||
            data.shape === 'subprocess' ||
            data.shape === 'icon' ||
            isImage;

          return (
            <>
              {/* General */}
              <section className="space-y-2.5">
                <p className="text-[10px] font-mono uppercase tracking-[0.08em] font-semibold text-ink-muted">
                  General
                </p>

                <div>
                  <label className="block text-[11px] text-ink-muted mb-1">
                    {isImage ? 'Caption / Label' : 'Label'}
                  </label>
                  <textarea
                    rows={2}
                    value={data.label}
                    placeholder={isImage ? 'Optional label above/below image...' : undefined}
                    onChange={(e) => updateNodeData(activeNode.id, { label: e.target.value })}
                    className="w-full rounded-lg border border-[#121316]/10 bg-white px-2.5 py-1.5 text-xs text-[#121316] focus:outline-none focus:border-brand resize-none transition-colors"
                  />
                </div>

                {isImage ? (
                  <>
                    <div>
                      <label className="block text-[11px] text-ink-muted mb-1">
                        Label Placement
                      </label>
                      <div className="grid grid-cols-3 gap-1 p-1 bg-[#EAE8E1] rounded-xl">
                        {(['below', 'above', 'none'] as const).map((pos) => (
                          <button
                            key={pos}
                            type="button"
                            onClick={() =>
                              updateNodeData(activeNode.id, { labelPosition: pos }, true)
                            }
                            className={`py-1 rounded-lg capitalize font-semibold transition-all ${
                              (data.labelPosition || 'below') === pos
                                ? 'bg-white text-[#121316] shadow-xs'
                                : 'text-ink-muted hover:text-[#121316]'
                            }`}
                          >
                            {pos}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="text-[11px] text-ink-muted">
                          Rotation ({data.rotation || 0}°)
                        </label>
                        <button
                          type="button"
                          onClick={() =>
                            updateNodeData(
                              activeNode.id,
                              { rotation: ((data.rotation || 0) + 90) % 360 },
                              true
                            )
                          }
                          className="inline-flex items-center gap-1 text-[10px] font-semibold text-brand hover:underline"
                        >
                          <RotateCw className="w-3 h-3" />
                          +90°
                        </button>
                      </div>
                      <input
                        type="range"
                        min={-180}
                        max={180}
                        step={5}
                        value={data.rotation || 0}
                        onChange={(e) =>
                          updateNodeData(activeNode.id, { rotation: Number(e.target.value) })
                        }
                        className="w-full"
                      />
                    </div>

                    <button
                      type="button"
                      onClick={() => setCropOpen(true)}
                      className="w-full flex items-center justify-center gap-1.5 py-2 bg-white border border-[#121316]/12 rounded-xl hover:border-brand hover:text-brand font-semibold transition-colors"
                    >
                      <Crop className="w-3.5 h-3.5" />
                      {data.crop ? 'Adjust Crop' : 'Crop Image'}
                    </button>
                  </>
                ) : (
                  <div>
                    <label className="block text-[11px] text-ink-muted mb-1">Shape Type</label>
                    <select
                      value={data.shape}
                      onChange={(e) => changeNodeShape(activeNode.id, e.target.value as ShapeType)}
                      className="w-full rounded-lg border border-[#121316]/10 px-2.5 py-1.5 text-xs text-[#121316] bg-white focus:outline-none focus:border-brand"
                    >
                      {SHAPE_LIBRARY.map((s) => (
                        <option key={s.type} value={s.type}>
                          {s.name}
                        </option>
                      ))}
                      <option value="icon">Icon Tile</option>
                    </select>
                  </div>
                )}

                {data.shape === 'icon' && (
                  <div>
                    <label className="block text-[11px] text-ink-muted mb-1">Icon Symbol</label>
                    <select
                      value={data.iconId || 'user'}
                      onChange={(e) =>
                        updateNodeData(activeNode.id, { iconId: e.target.value }, true)
                      }
                      className="w-full rounded-lg border border-[#121316]/10 px-2.5 py-1.5 text-xs text-[#121316] bg-white focus:outline-none focus:border-brand"
                    >
                      {ICON_LIBRARY.map((ic) => (
                        <option key={ic.id} value={ic.id}>
                          {ic.category} — {ic.label}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[11px] text-ink-muted mb-1">Width (px)</label>
                    <NumericDraftInput
                      ariaLabel="Width in pixels"
                      min={44}
                      max={800}
                      value={Math.round(dims.width)}
                      onChangeValue={(width) => updateNodeGeometry(activeNode.id, { width })}
                      className="w-full font-mono tabular-nums rounded-lg border border-[#121316]/10 bg-white px-2.5 py-1.5 text-xs focus:outline-none focus:border-brand"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-ink-muted mb-1">Height (px)</label>
                    <NumericDraftInput
                      ariaLabel="Height in pixels"
                      min={40}
                      max={600}
                      value={Math.round(dims.height)}
                      onChangeValue={(height) => updateNodeGeometry(activeNode.id, { height })}
                      className="w-full font-mono tabular-nums rounded-lg border border-[#121316]/10 bg-white px-2.5 py-1.5 text-xs focus:outline-none focus:border-brand"
                    />
                  </div>
                </div>
              </section>

              {/* Appearance */}
              <section className="space-y-3 pt-4 border-t border-[#121316]/8">
                <p className="text-[10px] font-mono uppercase tracking-[0.08em] font-semibold text-ink-muted">
                  Appearance
                </p>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-[11px] text-ink-muted">Fill Color</label>
                    <input
                      type="color"
                      value={data.fillColor}
                      onChange={(e) =>
                        updateNodeData(activeNode.id, { fillColor: e.target.value }, true)
                      }
                      className="w-5 h-5 rounded border border-[#121316]/12 cursor-pointer"
                      aria-label="Custom fill color"
                    />
                  </div>
                  <div className="grid grid-cols-5 gap-1.5">
                    {COLOR_SWATCHES.map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => updateNodeData(activeNode.id, { fillColor: c }, true)}
                        style={{ backgroundColor: c }}
                        className={`h-6 rounded-md border transition-transform hover:scale-105 ${
                          data.fillColor.toLowerCase() === c.toLowerCase()
                            ? 'ring-2 ring-brand border-brand'
                            : 'border-[#121316]/15'
                        }`}
                        aria-label={`Set fill color ${c}`}
                      />
                    ))}
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-[11px] text-ink-muted">Border Color</label>
                    <input
                      type="color"
                      value={data.borderColor}
                      onChange={(e) =>
                        updateNodeData(activeNode.id, { borderColor: e.target.value }, true)
                      }
                      className="w-5 h-5 rounded border border-[#121316]/12 cursor-pointer"
                      aria-label="Custom border color"
                    />
                  </div>
                  <div className="grid grid-cols-8 gap-1.5">
                    {BORDER_SWATCHES.map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => updateNodeData(activeNode.id, { borderColor: c }, true)}
                        style={{ backgroundColor: c }}
                        className={`h-5 rounded-md border transition-transform hover:scale-105 ${
                          data.borderColor.toLowerCase() === c.toLowerCase()
                            ? 'ring-2 ring-offset-1 ring-brand border-white'
                            : 'border-transparent'
                        }`}
                        aria-label={`Set border color ${c}`}
                      />
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[11px] text-ink-muted mb-1">
                      Border Width ({data.borderWidth}px)
                    </label>
                    <input
                      type="range"
                      min={isImage ? 0 : 1}
                      max={6}
                      step={0.5}
                      value={data.borderWidth}
                      onChange={(e) =>
                        updateNodeData(activeNode.id, { borderWidth: Number(e.target.value) })
                      }
                      className="w-full"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-ink-muted mb-1">
                      Opacity ({Math.round((data.opacity ?? 1) * 100)}%)
                    </label>
                    <input
                      type="range"
                      min={0.2}
                      max={1}
                      step={0.05}
                      value={data.opacity ?? 1}
                      onChange={(e) =>
                        updateNodeData(activeNode.id, { opacity: Number(e.target.value) })
                      }
                      className="w-full"
                    />
                  </div>
                </div>

                {supportsRadius && (
                  <div>
                    <label className="block text-[11px] text-ink-muted mb-1">
                      Corner Radius ({data.borderRadius}px)
                    </label>
                    <input
                      type="range"
                      min={0}
                      max={32}
                      value={data.borderRadius}
                      onChange={(e) =>
                        updateNodeData(activeNode.id, { borderRadius: Number(e.target.value) })
                      }
                      className="w-full"
                    />
                  </div>
                )}
              </section>

              {/* Typography */}
              <section className="space-y-2.5 pt-4 border-t border-[#121316]/8">
                <p className="text-[10px] font-mono uppercase tracking-[0.08em] font-semibold text-ink-muted">
                  Typography
                </p>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[11px] text-ink-muted mb-1">Font Family</label>
                    <select
                      value={data.fontFamily}
                      onChange={(e) =>
                        updateNodeData(activeNode.id, { fontFamily: e.target.value }, true)
                      }
                      className="w-full rounded-lg border border-[#121316]/10 px-2 py-1.5 text-xs bg-white focus:outline-none focus:border-brand"
                    >
                      {FONT_FAMILIES.map((f) => (
                        <option key={f} value={f}>
                          {f}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] text-ink-muted mb-1">Font Size</label>
                    <NumericDraftInput
                      ariaLabel="Font Size"
                      min={8}
                      max={72}
                      value={data.fontSize}
                      onChangeValue={(fontSize, commit) =>
                        updateNodeData(activeNode.id, { fontSize }, Boolean(commit))
                      }
                      className="w-full font-mono tabular-nums rounded-lg border border-[#121316]/10 bg-white px-2 py-1.5 text-xs focus:outline-none focus:border-brand"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[11px] text-ink-muted mb-1">Weight</label>
                    <select
                      value={data.fontWeight}
                      onChange={(e) =>
                        updateNodeData(
                          activeNode.id,
                          { fontWeight: e.target.value as FontWeight },
                          true
                        )
                      }
                      className="w-full rounded-lg border border-[#121316]/10 px-2 py-1.5 text-xs bg-white focus:outline-none focus:border-brand"
                    >
                      <option value="400">Regular</option>
                      <option value="500">Medium</option>
                      <option value="600">Semibold</option>
                      <option value="700">Bold</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] text-ink-muted mb-1">Text Color</label>
                    <div className="flex items-center gap-2 border border-[#121316]/10 bg-white rounded-lg px-2 py-1">
                      <input
                        type="color"
                        value={data.textColor}
                        onChange={(e) =>
                          updateNodeData(activeNode.id, { textColor: e.target.value }, true)
                        }
                        className="w-5 h-5 rounded cursor-pointer"
                      />
                      <span className="font-mono text-[11px] text-ink-muted uppercase">
                        {data.textColor}
                      </span>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] text-ink-muted mb-1.5">
                    Quick Text Colors
                  </label>
                  <div className="grid grid-cols-8 gap-1.5">
                    {TEXT_COLOR_SWATCHES.map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => updateNodeData(activeNode.id, { textColor: c }, true)}
                        style={{ backgroundColor: c }}
                        className={`h-5 rounded-md border transition-transform hover:scale-105 ${
                          data.textColor.toLowerCase() === c.toLowerCase()
                            ? 'ring-2 ring-offset-1 ring-brand border-brand'
                            : c === '#FFFFFF'
                            ? 'border-[#121316]/20'
                            : 'border-transparent'
                        }`}
                        aria-label={`Set text color ${c}`}
                      />
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] text-ink-muted mb-1">Alignment</label>
                  <div className="grid grid-cols-3 gap-1 p-1 bg-[#EAE8E1] rounded-xl">
                    {(['left', 'center', 'right'] as TextAlign[]).map((align) => (
                      <button
                        key={align}
                        type="button"
                        onClick={() => updateNodeData(activeNode.id, { textAlign: align }, true)}
                        className={`flex items-center justify-center py-1.5 rounded-lg transition-all ${
                          data.textAlign === align
                            ? 'bg-white text-[#121316] shadow-xs'
                            : 'text-ink-muted hover:text-[#121316]'
                        }`}
                        aria-label={`Align text ${align}`}
                      >
                        {align === 'left' && <AlignLeft className="w-3.5 h-3.5" />}
                        {align === 'center' && <AlignCenter className="w-3.5 h-3.5" />}
                        {align === 'right' && <AlignRight className="w-3.5 h-3.5" />}
                      </button>
                    ))}
                  </div>
                </div>
              </section>

              {/* Position & Layering */}
              <section className="space-y-2.5 pt-4 border-t border-[#121316]/8">
                <p className="text-[10px] font-mono uppercase tracking-[0.08em] font-semibold text-ink-muted">
                  Position & Layer
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[11px] text-ink-muted mb-1">X Coordinate</label>
                    <NumericDraftInput
                      ariaLabel="X Coordinate"
                      value={Math.round(activeNode.position.x)}
                      onChangeValue={(x) => updateNodeGeometry(activeNode.id, { x })}
                      className="w-full font-mono tabular-nums rounded-lg border border-[#121316]/10 bg-white px-2 py-1.5 text-xs focus:outline-none focus:border-brand"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-ink-muted mb-1">Y Coordinate</label>
                    <NumericDraftInput
                      ariaLabel="Y Coordinate"
                      value={Math.round(activeNode.position.y)}
                      onChangeValue={(y) => updateNodeGeometry(activeNode.id, { y })}
                      className="w-full font-mono tabular-nums rounded-lg border border-[#121316]/10 bg-white px-2 py-1.5 text-xs focus:outline-none focus:border-brand"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-1.5 pt-1">
                  <button
                    type="button"
                    onClick={() => reorderNodeZIndex(activeNode.id, 'forward')}
                    className="flex items-center justify-center gap-1.5 py-1.5 bg-white border border-[#121316]/9 rounded-lg hover:bg-surface-section text-[#121316] transition-colors"
                  >
                    <ArrowUpToLine className="w-3.5 h-3.5" />
                    Bring Forward
                  </button>
                  <button
                    type="button"
                    onClick={() => reorderNodeZIndex(activeNode.id, 'backward')}
                    className="flex items-center justify-center gap-1.5 py-1.5 bg-white border border-[#121316]/9 rounded-lg hover:bg-surface-section text-[#121316] transition-colors"
                  >
                    <ArrowDownToLine className="w-3.5 h-3.5" />
                    Send Backward
                  </button>
                </div>

                <div className="flex gap-1.5 pt-1">
                  <button
                    type="button"
                    onClick={() => toggleNodeLock(activeNode.id)}
                    className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 border rounded-lg font-semibold transition-colors ${
                      data.locked
                        ? 'bg-brand-soft border-brand text-brand'
                        : 'bg-white border-[#121316]/10 text-[#121316] hover:bg-surface-section'
                    }`}
                  >
                    {data.locked ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
                    {data.locked ? 'Unlock' : 'Lock'}
                  </button>
                  <button
                    type="button"
                    onClick={duplicateSelected}
                    className="px-2.5 py-1.5 bg-white border border-[#121316]/10 rounded-lg hover:bg-surface-section text-[#121316] transition-colors"
                    title="Duplicate"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={deleteSelected}
                    className="px-2.5 py-1.5 bg-white border border-red-200 rounded-lg hover:bg-red-50 text-[#DC2626] transition-colors"
                    title="Delete"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </section>

              {isImage && (
                <ImageCropModal
                  open={cropOpen}
                  imageId={data.imageId}
                  imageSrc={data.imageSrc}
                  initialCrop={data.crop}
                  onApply={(nextCrop) =>
                    updateNodeData(activeNode.id, { crop: nextCrop }, true)
                  }
                  onClose={() => setCropOpen(false)}
                />
              )}
            </>
          );
        })()}

        {/* EDGE / CONNECTOR PROPERTIES */}
        {activeEdge && (
          <section className="space-y-3.5">
            <div>
              <label className="block text-[11px] text-ink-muted mb-1">Branch Label</label>
              <input
                type="text"
                value={typeof activeEdge.label === 'string' ? activeEdge.label : ''}
                placeholder="e.g. Yes, No, True, False"
                onChange={(e) => updateEdgeProperties(activeEdge.id, { label: e.target.value })}
                className="w-full rounded-lg border border-[#121316]/10 bg-white px-2.5 py-1.5 text-xs focus:outline-none focus:border-brand"
              />
              <div className="flex flex-wrap gap-1.5 mt-2">
                {['Yes', 'No', 'True', 'False'].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() =>
                      updateEdgeProperties(activeEdge.id, {
                        label: preset,
                        strokeColor:
                          preset === 'Yes' || preset === 'True' ? '#16A34A' : '#DC2626',
                      })
                    }
                    className="px-2.5 py-1 text-[11px] font-semibold bg-white border border-[#121316]/10 rounded-md hover:border-brand hover:text-brand transition-colors"
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-[11px] text-ink-muted mb-1">Connector Type</label>
              <select
                value={activeEdge.type || 'smoothstep'}
                onChange={(e) =>
                  updateEdgeProperties(activeEdge.id, {
                    type: e.target.value as EdgeConnectorType,
                  })
                }
                className="w-full rounded-lg border border-[#121316]/10 px-2.5 py-1.5 text-xs bg-white focus:outline-none focus:border-brand"
              >
                <option value="smoothstep">Smooth Step (Orthogonal)</option>
                <option value="straight">Straight Line</option>
                <option value="default">Curved Bezier</option>
                <option value="step">Sharp Step</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] text-ink-muted mb-1">Line Style</label>
              <div className="grid grid-cols-3 gap-1 p-1 bg-[#EAE8E1] rounded-xl">
                {(['solid', 'dashed', 'dotted'] as EdgeLineStyle[]).map((style) => (
                  <button
                    key={style}
                    type="button"
                    onClick={() => updateEdgeProperties(activeEdge.id, { lineStyle: style })}
                    className={`py-1.5 rounded-lg capitalize font-semibold transition-all ${
                      (activeEdge.data?.lineStyle || 'solid') === style
                        ? 'bg-white text-[#121316] shadow-xs'
                        : 'text-ink-muted hover:text-[#121316]'
                    }`}
                  >
                    {style}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-[11px] text-ink-muted mb-1">Arrowhead</label>
              <select
                value={activeEdge.data?.arrowStyle || 'arrowclosed'}
                onChange={(e) =>
                  updateEdgeProperties(activeEdge.id, {
                    arrowStyle: e.target.value as EdgeArrowStyle,
                  })
                }
                className="w-full rounded-lg border border-[#121316]/10 px-2.5 py-1.5 text-xs bg-white focus:outline-none focus:border-brand"
              >
                <option value="arrowclosed">Filled Arrow</option>
                <option value="arrow">Open Arrow</option>
                <option value="none">No Arrowhead</option>
              </select>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-[11px] text-ink-muted">Line Color</label>
                <input
                  type="color"
                  value={activeEdge.data?.strokeColor || '#111827'}
                  onChange={(e) =>
                    updateEdgeProperties(activeEdge.id, { strokeColor: e.target.value })
                  }
                  className="w-5 h-5 rounded border border-[#121316]/12 cursor-pointer"
                />
              </div>
              <div className="grid grid-cols-8 gap-1.5">
                {BORDER_SWATCHES.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => updateEdgeProperties(activeEdge.id, { strokeColor: c })}
                    style={{ backgroundColor: c }}
                    className="h-5 rounded-md border border-[#121316]/12 hover:scale-105 transition-transform"
                    aria-label={`Set connector color ${c}`}
                  />
                ))}
              </div>
            </div>

            <div>
              <label className="block text-[11px] text-ink-muted mb-1">
                Thickness ({activeEdge.data?.strokeWidth || 2}px)
              </label>
              <input
                type="range"
                min={1}
                max={6}
                step={0.5}
                value={activeEdge.data?.strokeWidth || 2}
                onChange={(e) =>
                  updateEdgeProperties(activeEdge.id, { strokeWidth: Number(e.target.value) })
                }
                className="w-full"
              />
            </div>

            <div>
              <label className="block text-[11px] text-ink-muted mb-1">Label Position</label>
              <select
                value={activeEdge.data?.labelPosition || 'center'}
                onChange={(e) =>
                  updateEdgeProperties(activeEdge.id, {
                    labelPosition: e.target.value as EdgeLabelPosition,
                  })
                }
                className="w-full rounded-lg border border-[#121316]/10 px-2.5 py-1.5 text-xs bg-white focus:outline-none focus:border-brand"
              >
                <option value="center">Center</option>
                <option value="start">Near Source</option>
                <option value="end">Near Target</option>
              </select>
            </div>

            <div className="pt-3 border-t border-[#121316]/8">
              <button
                type="button"
                onClick={deleteSelected}
                className="w-full flex items-center justify-center gap-1.5 py-2 bg-white border border-red-200 text-[#DC2626] rounded-xl hover:bg-red-50 font-semibold transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Delete Connector
              </button>
            </div>
          </section>
        )}

        {/* CANVAS SETTINGS + DEDICATED BACKGROUND SECTION */}
        {isCanvasView && (
          <section className="space-y-5">
            {/* DEDICATED CANVAS BACKGROUND CUSTOMIZATION */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-[10px] font-mono uppercase tracking-[0.08em] font-bold text-[#121316]">
                  Canvas Background
                </p>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => updateBackgroundConfig({ visible: !bgConfig.visible })}
                    className={`p-1 rounded-md border transition-colors ${
                      bgConfig.visible
                        ? 'bg-white border-[#121316]/10 text-[#121316]'
                        : 'bg-surface-section border-transparent text-[#8E93A2]'
                    }`}
                    title={bgConfig.visible ? 'Hide background' : 'Show background'}
                    aria-label={bgConfig.visible ? 'Hide background' : 'Show background'}
                  >
                    {bgConfig.visible ? (
                      <Eye className="w-3.5 h-3.5" />
                    ) : (
                      <EyeOff className="w-3.5 h-3.5" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={handleResetBackground}
                    className="p-1 rounded-md bg-white border border-[#121316]/10 text-ink-muted hover:text-[#121316] transition-colors"
                    title="Reset background to default"
                    aria-label="Reset background to default"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* 4 Mode Tabs */}
              <div className="grid grid-cols-4 gap-1 p-1 bg-[#EAE8E1] rounded-xl">
                {(['solid', 'gradient', 'image', 'pattern'] as BackgroundMode[]).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => updateBackgroundConfig({ visible: true, mode })}
                    className={`py-1.5 rounded-lg capitalize text-[11px] font-semibold transition-all ${
                      bgConfig.mode === mode
                        ? 'bg-white text-[#121316] shadow-xs'
                        : 'text-ink-muted hover:text-[#121316]'
                    }`}
                  >
                    {mode}
                  </button>
                ))}
              </div>

              {/* 1. SOLID COLOR MODE */}
              {bgConfig.mode === 'solid' && (
                <div className="space-y-3 p-3 rounded-xl bg-white border border-[#121316]/8">
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={bgConfig.solidColor}
                      onChange={(e) => updateBackgroundConfig({ solidColor: e.target.value })}
                      className="w-8 h-8 rounded-lg border border-[#121316]/12 cursor-pointer shrink-0"
                      aria-label="Pick solid background color"
                    />
                    <input
                      type="text"
                      value={bgConfig.solidColor.toUpperCase()}
                      onChange={(e) => {
                        const v = e.target.value;
                        if (/^#[0-9A-Fa-f]{0,6}$/.test(v)) {
                          updateBackgroundConfig({ solidColor: v });
                        }
                      }}
                      className="flex-1 min-w-0 font-mono text-xs rounded-lg border border-[#121316]/10 px-2.5 py-1.5 focus:outline-none focus:border-brand"
                      aria-label="Background HEX color"
                    />
                  </div>

                  {/* RGB Inputs */}
                  <div className="grid grid-cols-3 gap-1.5">
                    {(['r', 'g', 'b'] as const).map((chan) => (
                      <div key={chan}>
                        <label className="block text-[10px] font-mono uppercase text-ink-muted mb-0.5">
                          {chan}
                        </label>
                        <input
                          type="number"
                          min={0}
                          max={255}
                          value={solidRgb[chan]}
                          onChange={(e) => {
                            const val = Number(e.target.value);
                            const next = { ...solidRgb, [chan]: val };
                            updateBackgroundConfig({
                              solidColor: rgbToHex(next.r, next.g, next.b),
                            });
                          }}
                          className="w-full font-mono tabular-nums rounded-lg border border-[#121316]/10 px-2 py-1 text-xs focus:outline-none focus:border-brand"
                        />
                      </div>
                    ))}
                  </div>

                  {/* Preset Colors */}
                  <div>
                    <p className="text-[11px] text-ink-muted mb-1.5">Presets</p>
                    <div className="grid grid-cols-8 gap-1.5">
                      {SOLID_BG_PRESETS.map((c) => (
                        <button
                          key={c}
                          type="button"
                          onClick={() => updateBackgroundConfig({ solidColor: c })}
                          style={{ backgroundColor: c }}
                          className={`h-5 rounded-md border transition-transform hover:scale-105 ${
                            bgConfig.solidColor.toLowerCase() === c.toLowerCase()
                              ? 'ring-2 ring-brand border-brand'
                              : 'border-[#121316]/18'
                          }`}
                          aria-label={`Set solid background ${c}`}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* 2. GRADIENT MODE */}
              {bgConfig.mode === 'gradient' && (
                <div className="space-y-3 p-3 rounded-xl bg-white border border-[#121316]/8">
                  <div className="grid grid-cols-2 gap-1 p-1 bg-[#EAE8E1] rounded-xl">
                    {(['linear', 'radial'] as GradientKind[]).map((type) => (
                      <button
                        key={type}
                        type="button"
                        onClick={() => updateBackgroundConfig({ gradientType: type })}
                        className={`py-1 rounded-lg capitalize font-semibold transition-all ${
                          bgConfig.gradientType === type
                            ? 'bg-white text-[#121316] shadow-xs'
                            : 'text-ink-muted hover:text-[#121316]'
                        }`}
                      >
                        {type}
                      </button>
                    ))}
                  </div>

                  {bgConfig.gradientType === 'linear' ? (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <label className="text-[11px] text-ink-muted">
                          Angle ({bgConfig.gradientAngle}°)
                        </label>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={360}
                        value={bgConfig.gradientAngle}
                        onChange={(e) =>
                          updateBackgroundConfig({ gradientAngle: Number(e.target.value) })
                        }
                        className="w-full"
                      />
                      <div className="grid grid-cols-4 gap-1">
                        {GRADIENT_DIRECTIONS.map((d) => (
                          <button
                            key={d.label}
                            type="button"
                            onClick={() =>
                              updateBackgroundConfig({
                                gradientAngle: d.angle,
                                gradientDirection: d.dir,
                              })
                            }
                            className="py-1 rounded-md border border-[#121316]/9 text-[10px] font-mono hover:border-brand hover:text-brand"
                          >
                            {d.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div>
                      <label className="block text-[11px] text-ink-muted mb-1">
                        Radial Origin
                      </label>
                      <select
                        value={bgConfig.gradientDirection}
                        onChange={(e) =>
                          updateBackgroundConfig({ gradientDirection: e.target.value })
                        }
                        className="w-full rounded-lg border border-[#121316]/10 px-2.5 py-1.5 text-xs bg-white"
                      >
                        <option value="center">Center</option>
                        <option value="top">Top</option>
                        <option value="bottom">Bottom</option>
                        <option value="left">Left</option>
                        <option value="right">Right</option>
                      </select>
                    </div>
                  )}

                  {/* Color Stops */}
                  <div className="space-y-2 pt-1 border-t border-[#121316]/[0.07]">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-medium text-ink-muted">Color Stops</span>
                      <button
                        type="button"
                        onClick={() =>
                          updateBackgroundConfig({
                            gradientStops: [
                              ...bgConfig.gradientStops,
                              { id: generateId('stop'), color: '#DBEAFE', position: 50 },
                            ],
                          })
                        }
                        className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-brand hover:underline"
                      >
                        <Plus className="w-3 h-3" />
                        Add Stop
                      </button>
                    </div>
                    <div className="space-y-1.5">
                      {bgConfig.gradientStops.map((stop) => (
                        <div key={stop.id} className="flex items-center gap-1.5">
                          <input
                            type="color"
                            value={stop.color}
                            onChange={(e) =>
                              updateBackgroundConfig({
                                gradientStops: bgConfig.gradientStops.map((s) =>
                                  s.id === stop.id ? { ...s, color: e.target.value } : s
                                ),
                              })
                            }
                            className="w-6 h-6 rounded border border-[#121316]/12 cursor-pointer shrink-0"
                          />
                          <input
                            type="range"
                            min={0}
                            max={100}
                            value={stop.position}
                            onChange={(e) =>
                              updateBackgroundConfig({
                                gradientStops: bgConfig.gradientStops.map((s) =>
                                  s.id === stop.id
                                    ? { ...s, position: Number(e.target.value) }
                                    : s
                                ),
                              })
                            }
                            className="flex-1"
                          />
                          <span className="w-8 text-right font-mono text-[10px] tabular-nums text-ink-muted">
                            {stop.position}%
                          </span>
                          {bgConfig.gradientStops.length > 2 && (
                            <button
                              type="button"
                              onClick={() =>
                                updateBackgroundConfig({
                                  gradientStops: bgConfig.gradientStops.filter(
                                    (s) => s.id !== stop.id
                                  ),
                                })
                              }
                              className="p-0.5 text-[#8E93A2] hover:text-[#DC2626]"
                              aria-label="Remove gradient stop"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* 3. BACKGROUND IMAGE MODE */}
              {bgConfig.mode === 'image' && (
                <div className="space-y-3 p-3 rounded-xl bg-white border border-[#121316]/8">
                  <input
                    ref={bgImageInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/webp,.png,.jpg,.jpeg,.webp"
                    onChange={(e) => void handleUploadBgImage(e)}
                    className="hidden"
                  />
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => bgImageInputRef.current?.click()}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-[#121316] hover:bg-[#272A36] text-white text-[11px] font-semibold transition-colors"
                    >
                      <ImagePlus className="w-3.5 h-3.5" />
                      {bgConfig.imageSrc || bgConfig.imageId ? 'Replace Image' : 'Upload Image'}
                    </button>
                    {(bgConfig.imageSrc || bgConfig.imageId) && (
                      <button
                        type="button"
                        onClick={() =>
                          updateBackgroundConfig({ imageId: undefined, imageSrc: undefined })
                        }
                        className="px-2.5 py-2 rounded-lg border border-red-200 text-[#DC2626] hover:bg-red-50"
                        title="Remove background image"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  <div>
                    <label className="block text-[11px] text-ink-muted mb-1">
                      Opacity ({Math.round((bgConfig.imageOpacity ?? 1) * 100)}%)
                    </label>
                    <input
                      type="range"
                      min={0.05}
                      max={1}
                      step={0.05}
                      value={bgConfig.imageOpacity ?? 1}
                      onChange={(e) =>
                        updateBackgroundConfig({ imageOpacity: Number(e.target.value) })
                      }
                      className="w-full"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] text-ink-muted mb-1">
                      Scale ({bgConfig.imageScale ?? 100}%)
                    </label>
                    <input
                      type="range"
                      min={25}
                      max={250}
                      step={5}
                      value={bgConfig.imageScale ?? 100}
                      onChange={(e) =>
                        updateBackgroundConfig({ imageScale: Number(e.target.value) })
                      }
                      className="w-full"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[11px] text-ink-muted mb-1">Fit Mode</label>
                      <select
                        value={bgConfig.imageFit}
                        onChange={(e) =>
                          updateBackgroundConfig({
                            imageFit: e.target.value as BackgroundFitMode,
                          })
                        }
                        className="w-full rounded-lg border border-[#121316]/10 px-2 py-1.5 text-xs bg-white"
                      >
                        <option value="cover">Cover</option>
                        <option value="contain">Contain</option>
                        <option value="auto">Actual / Scale</option>
                        <option value="stretch">Stretch</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] text-ink-muted mb-1">Repeat</label>
                      <select
                        value={bgConfig.imageRepeat}
                        onChange={(e) =>
                          updateBackgroundConfig({
                            imageRepeat: e.target.value as BackgroundRepeatMode,
                          })
                        }
                        className="w-full rounded-lg border border-[#121316]/10 px-2 py-1.5 text-xs bg-white"
                      >
                        <option value="no-repeat">No Repeat</option>
                        <option value="repeat">Tile Both</option>
                        <option value="repeat-x">Repeat X</option>
                        <option value="repeat-y">Repeat Y</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[11px] text-ink-muted mb-1">
                        Pos X ({bgConfig.imagePositionX ?? 50}%)
                      </label>
                      <input
                        type="range"
                        min={0}
                        max={100}
                        value={bgConfig.imagePositionX ?? 50}
                        onChange={(e) =>
                          updateBackgroundConfig({ imagePositionX: Number(e.target.value) })
                        }
                        className="w-full"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-ink-muted mb-1">
                        Pos Y ({bgConfig.imagePositionY ?? 50}%)
                      </label>
                      <input
                        type="range"
                        min={0}
                        max={100}
                        value={bgConfig.imagePositionY ?? 50}
                        onChange={(e) =>
                          updateBackgroundConfig({ imagePositionY: Number(e.target.value) })
                        }
                        className="w-full"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* 4. PATTERN MODE */}
              {bgConfig.mode === 'pattern' && (
                <div className="space-y-3 p-3 rounded-xl bg-white border border-[#121316]/8">
                  <div className="grid grid-cols-2 gap-1.5">
                    {(
                      [
                        { id: 'dots', label: 'Dot Grid' },
                        { id: 'grid', label: 'Square Grid' },
                        { id: 'horizontal', label: 'Horizontal' },
                        { id: 'vertical', label: 'Vertical' },
                      ] as Array<{ id: PatternVariant; label: string }>
                    ).map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => updateBackgroundConfig({ patternType: p.id })}
                        className={`py-1.5 px-2 rounded-lg border text-[11px] font-semibold transition-all ${
                          bgConfig.patternType === p.id
                            ? 'border-brand bg-brand-soft/60 text-brand'
                            : 'border-[#121316]/9 text-[#3C404D] hover:border-[#121316]/25'
                        }`}
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[11px] text-ink-muted mb-1">Line / Dot</label>
                      <div className="flex items-center gap-1.5 border border-[#121316]/10 rounded-lg px-2 py-1">
                        <input
                          type="color"
                          value={bgConfig.patternColor}
                          onChange={(e) =>
                            updateBackgroundConfig({ patternColor: e.target.value })
                          }
                          className="w-5 h-5 rounded cursor-pointer"
                        />
                        <span className="font-mono text-[10px] text-ink-muted uppercase">
                          {bgConfig.patternColor}
                        </span>
                      </div>
                    </div>
                    <div>
                      <label className="block text-[11px] text-ink-muted mb-1">Base Fill</label>
                      <div className="flex items-center gap-1.5 border border-[#121316]/10 rounded-lg px-2 py-1">
                        <input
                          type="color"
                          value={bgConfig.patternBackgroundColor}
                          onChange={(e) =>
                            updateBackgroundConfig({ patternBackgroundColor: e.target.value })
                          }
                          className="w-5 h-5 rounded cursor-pointer"
                        />
                        <span className="font-mono text-[10px] text-ink-muted uppercase">
                          {bgConfig.patternBackgroundColor}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] text-ink-muted mb-1">
                      Pattern Spacing ({bgConfig.patternSpacing}px)
                    </label>
                    <input
                      type="range"
                      min={12}
                      max={48}
                      step={2}
                      value={bgConfig.patternSpacing}
                      onChange={(e) =>
                        updateBackgroundConfig({ patternSpacing: Number(e.target.value) })
                      }
                      className="w-full"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] text-ink-muted mb-1">
                      Pattern Opacity ({Math.round((bgConfig.patternOpacity ?? 0.9) * 100)}%)
                    </label>
                    <input
                      type="range"
                      min={0.1}
                      max={1}
                      step={0.05}
                      value={bgConfig.patternOpacity ?? 0.9}
                      onChange={(e) =>
                        updateBackgroundConfig({ patternOpacity: Number(e.target.value) })
                      }
                      className="w-full"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Grid & Navigation */}
            <div className="space-y-2.5 pt-4 border-t border-[#121316]/8">
              <p className="text-[10px] font-mono uppercase tracking-[0.08em] font-semibold text-ink-muted">
                Grid &amp; Navigation
              </p>

              <label className="flex items-center justify-between py-1 cursor-pointer">
                <span className="text-[#121316] flex items-center gap-2 font-medium">
                  <Grid3X3 className="w-3.5 h-3.5 text-ink-muted" />
                  Show background grid
                </span>
                <input
                  type="checkbox"
                  checked={canvasSettings.showGrid}
                  onChange={(e) => updateCanvasSettings({ showGrid: e.target.checked })}
                  className="accent-brand w-4 h-4 rounded"
                />
              </label>

              <label className="flex items-center justify-between py-1 cursor-pointer">
                <span className="text-[#121316] font-medium">Snap shapes to grid</span>
                <input
                  type="checkbox"
                  checked={canvasSettings.snapToGrid}
                  onChange={(e) => updateCanvasSettings({ snapToGrid: e.target.checked })}
                  className="accent-brand w-4 h-4 rounded"
                />
              </label>

              <label className="flex items-center justify-between py-1 cursor-pointer">
                <span className="text-[#121316] font-medium">Show minimap</span>
                <input
                  type="checkbox"
                  checked={canvasSettings.showMinimap}
                  onChange={(e) => updateCanvasSettings({ showMinimap: e.target.checked })}
                  className="accent-brand w-4 h-4 rounded"
                />
              </label>

              <label className="flex items-center justify-between py-1 cursor-pointer">
                <span className="text-[#121316] font-medium">Lock entire canvas</span>
                <input
                  type="checkbox"
                  checked={canvasSettings.lockCanvas}
                  onChange={(e) => updateCanvasSettings({ lockCanvas: e.target.checked })}
                  className="accent-brand w-4 h-4 rounded"
                />
              </label>

              <div>
                <label className="block text-[11px] text-ink-muted mb-1">
                  Grid Spacing ({canvasSettings.gridSize}px)
                </label>
                <input
                  type="range"
                  min={8}
                  max={32}
                  step={4}
                  value={canvasSettings.gridSize}
                  onChange={(e) => updateCanvasSettings({ gridSize: Number(e.target.value) })}
                  className="w-full"
                />
              </div>
            </div>

            <div className="pt-4 border-t border-[#121316]/8 space-y-2.5">
              <div className="flex items-center justify-between">
                <p className="text-[10px] font-mono uppercase tracking-[0.08em] font-semibold text-ink-muted">
                  Viewport &amp; Layout
                </p>
                <span className="font-mono tabular-nums text-[11px] text-ink-muted">
                  {zoomPercent}%
                </span>
              </div>

              <button
                type="button"
                onClick={onFitView}
                className="w-full flex items-center justify-center gap-1.5 py-2 bg-white border border-[#121316]/10 rounded-xl hover:border-brand hover:text-brand font-semibold transition-colors"
              >
                <Maximize2 className="w-3.5 h-3.5" />
                Fit Diagram to Screen
              </button>

              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => runAutoLayout('TB')}
                  className="flex items-center justify-center gap-1.5 py-2 bg-white border border-[#121316]/10 rounded-xl hover:border-brand hover:text-brand font-semibold transition-colors"
                >
                  <LayoutGrid className="w-3.5 h-3.5" />
                  Top-Down
                </button>
                <button
                  type="button"
                  onClick={() => runAutoLayout('LR')}
                  className="flex items-center justify-center gap-1.5 py-2 bg-white border border-[#121316]/10 rounded-xl hover:border-brand hover:text-brand font-semibold transition-colors"
                >
                  <LayoutGrid className="w-3.5 h-3.5" />
                  Left-Right
                </button>
              </div>
            </div>

            <div className="pt-4 border-t border-[#121316]/8 text-[11px] font-mono text-ink-muted flex items-center justify-between tabular-nums">
              <span>{nodes.length} items</span>
              <span>{edges.length} connectors</span>
            </div>
          </section>
        )}
      </div>
    </aside>
  );
}
