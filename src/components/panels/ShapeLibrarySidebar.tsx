import { useEffect, useMemo, useRef, useState, type ChangeEvent, type DragEvent } from 'react';
import { motion } from 'motion/react';
import {
  ChevronDown,
  ChevronRight,
  ImagePlus,
  Layers,
  Plus,
  Search,
  Shapes,
  Sparkles,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { SHAPE_LIBRARY } from '../../data/shapes';
import { ICON_CATEGORIES, ICON_LIBRARY } from '../../data/icons';
import { imageService } from '../../services/imageService';
import { useEditorStore } from '../../store/editorStore';
import { useAppStore } from '../../store/appStore';
import type { ShapeType, StoredImageAsset } from '../../types/diagram';
import { ShapeSvg } from '../shapes/ShapeSvg';

interface ShapeLibrarySidebarProps {
  onAddShape: (shape: ShapeType) => void;
  onAddIcon: (iconId: string, label: string) => void;
  onAddImage: (asset: StoredImageAsset) => void;
  onCloseMobile?: () => void;
}

type LibraryTab = 'shapes' | 'icons' | 'uploads';

const SHAPE_CATEGORIES: Array<'Core Flow' | 'Data & I/O' | 'Control & Structure'> = [
  'Core Flow',
  'Data & I/O',
  'Control & Structure',
];

function formatBytes(bytes: number): string {
  if (!bytes || bytes < 1024) return `${bytes || 0} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function ShapeLibrarySidebar({
  onAddShape,
  onAddIcon,
  onAddImage,
  onCloseMobile,
}: ShapeLibrarySidebarProps) {
  const [activeTab, setActiveTab] = useState<LibraryTab>('shapes');
  const [query, setQuery] = useState('');
  const [selectedIconCategory, setSelectedIconCategory] = useState<string>('All');
  const [openIconCategories, setOpenIconCategories] = useState<Record<string, boolean>>({
    'User & Identity': true,
    'Authentication & Security': true,
    'Server & Backend': true,
  });
  const [uploadedImages, setUploadedImages] = useState<StoredImageAsset[]>([]);
  const [usedImageIds, setUsedImageIds] = useState<Set<string>>(new Set());

  const uploadLibraryVersion = useEditorStore((s) => s.uploadLibraryVersion);
  const bumpUploadLibrary = useEditorStore((s) => s.bumpUploadLibrary);
  const nodes = useEditorStore((s) => s.nodes);
  const bgImageId = useEditorStore((s) => s.canvasSettings.backgroundConfig?.imageId);
  const addToast = useAppStore((s) => s.addToast);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const loadUploads = async () => {
    const [all, used] = await Promise.all([
      imageService.getAllImages(),
      imageService.getUsedImageIds(),
    ]);
    nodes.forEach((n) => {
      if (n.data?.imageId) used.add(n.data.imageId);
    });
    if (bgImageId) used.add(bgImageId);
    setUploadedImages(all);
    setUsedImageIds(used);
  };

  useEffect(() => {
    void loadUploads();
  }, [uploadLibraryVersion, nodes.length, bgImageId]);

  const filteredShapes = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return SHAPE_LIBRARY;
    return SHAPE_LIBRARY.filter(
      (item) =>
        item.name.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
    );
  }, [query]);

  const filteredIcons = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ICON_LIBRARY.filter((item) => {
      const catMatch =
        selectedIconCategory === 'All' || item.category === selectedIconCategory;
      if (!catMatch) return false;
      if (!q) return true;
      return (
        item.label.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        (item.keywords && item.keywords.some((kw) => kw.toLowerCase().includes(q)))
      );
    });
  }, [query, selectedIconCategory]);

  const filteredUploads = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return uploadedImages;
    return uploadedImages.filter((img) => img.name.toLowerCase().includes(q));
  }, [uploadedImages, query]);

  const unusedCount = useMemo(
    () => uploadedImages.filter((img) => !usedImageIds.has(img.id)).length,
    [uploadedImages, usedImageIds]
  );

  const handleUploadFiles = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    e.target.value = '';
    if (files.length === 0) return;

    const { saved, rejected } = await imageService.saveImageFiles(files);
    if (saved.length > 0) {
      bumpUploadLibrary();
      saved.forEach((asset) => onAddImage(asset));
      setActiveTab('uploads');
      addToast({
        type: 'success',
        title: saved.length === 1 ? 'Image uploaded' : `${saved.length} images uploaded`,
        description: 'Saved locally in IndexedDB and added to your canvas.',
      });
    }
    if (rejected.length > 0) {
      addToast({
        type: 'error',
        title: 'Some files were skipped',
        description: `Unsupported format: ${rejected.join(', ')}. Use PNG, JPG, JPEG, SVG, or WebP.`,
      });
    }
  };

  const handleDeleteImage = async (asset: StoredImageAsset) => {
    await imageService.deleteImage(asset.id);
    bumpUploadLibrary();
    addToast({
      type: 'info',
      title: 'Image deleted from Upload Library',
      description: `Removed "${asset.name}" from local storage.`,
    });
  };

  const handleCleanupUnused = async () => {
    const activeIds: string[] = [];
    nodes.forEach((n) => {
      if (n.data?.imageId) activeIds.push(n.data.imageId);
    });
    if (bgImageId) activeIds.push(bgImageId);

    const removed = await imageService.deleteUnusedImages(activeIds);
    bumpUploadLibrary();
    addToast({
      type: 'info',
      title: removed > 0 ? `Removed ${removed} unused image(s)` : 'No unused images',
      description:
        removed > 0
          ? 'Freed local IndexedDB storage while keeping all active diagram images.'
          : 'All uploaded images are currently used in saved diagrams.',
    });
  };

  const handleDragStartShape = (event: DragEvent<HTMLButtonElement>, shape: ShapeType) => {
    event.dataTransfer.setData('application/flowcraft-shape', shape);
    event.dataTransfer.effectAllowed = 'move';
  };

  const handleDragStartIcon = (
    event: DragEvent<HTMLButtonElement>,
    iconId: string,
    label: string
  ) => {
    event.dataTransfer.setData(
      'application/flowcraft-icon',
      JSON.stringify({ iconId, label })
    );
    event.dataTransfer.effectAllowed = 'move';
  };

  const handleDragStartUploadedImage = (
    event: DragEvent<HTMLButtonElement>,
    asset: StoredImageAsset
  ) => {
    event.dataTransfer.setData('application/flowcraft-uploaded-image', asset.id);
    event.dataTransfer.effectAllowed = 'move';
  };

  const toggleIconCategory = (category: string) => {
    setOpenIconCategories((prev) => ({
      ...prev,
      [category]: !prev[category],
    }));
  };

  const expandAllIconCategories = () => {
    const next: Record<string, boolean> = {};
    ICON_CATEGORIES.forEach((c) => {
      next[c] = true;
    });
    setOpenIconCategories(next);
  };

  const collapseAllIconCategories = () => {
    setOpenIconCategories({});
  };

  const isSearching = query.trim().length > 0;

  return (
    <aside
      aria-label="Shape, icon, and image library"
      className="w-[284px] bg-[#FCFCFA] border-r border-[#121316]/8 flex flex-col h-full shrink-0 select-none"
    >
      {/* Header */}
      <div className="px-4 py-3 border-b border-[#121316]/8 flex items-center justify-between">
        <div>
          <h2 className="text-xs font-bold text-[#121316] tracking-tight">Library</h2>
          <p className="text-[11px] text-ink-muted">Drag onto canvas or click to add</p>
        </div>
        {onCloseMobile && (
          <button
            type="button"
            onClick={onCloseMobile}
            className="lg:hidden p-1.5 text-ink-muted hover:text-[#121316] rounded-lg hover:bg-surface-section"
            aria-label="Close library"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Organized Segmented Tabs: Shapes | Icons | Uploads */}
      <div className="px-3 pt-2.5 pb-2 border-b border-[#121316]/8 space-y-2.5">
        <div className="grid grid-cols-3 gap-1 p-1 bg-[#EAE8E1] rounded-xl">
          {(
            [
              { id: 'shapes', label: 'Shapes', count: filteredShapes.length, icon: Shapes },
              { id: 'icons', label: 'Icons', count: filteredIcons.length, icon: Sparkles },
              { id: 'uploads', label: 'Uploads', count: filteredUploads.length, icon: Upload },
            ] as const
          ).map((tab) => {
            const TabIcon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`relative py-1.5 px-1.5 rounded-lg text-[11px] font-semibold flex items-center justify-center gap-1 transition-colors ${
                  active ? 'text-[#121316]' : 'text-ink-muted hover:text-[#121316]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="sidebar-library-tab"
                    transition={{ type: 'spring', stiffness: 440, damping: 34 }}
                    className="absolute inset-0 rounded-lg bg-white shadow-xs"
                  />
                )}
                <TabIcon className="relative z-10 w-3 h-3 shrink-0" />
                <span className="relative z-10">{tab.label}</span>
                <span className="relative z-10 text-[9.5px] font-mono opacity-65 tabular-nums">
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-[#8E93A2] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              activeTab === 'shapes'
                ? 'Search 14 flowchart shapes...'
                : activeTab === 'icons'
                ? 'Search icons (e.g. Lock, AWS, DB)...'
                : 'Search uploaded images...'
            }
            aria-label="Search library"
            className="w-full pl-8 pr-7 py-1.5 text-xs bg-white border border-[#121316]/10 rounded-lg text-[#121316] placeholder:text-[#8E93A2] focus:outline-none focus:border-brand focus:ring-3 focus:ring-brand/10 transition-all"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-[#8E93A2] hover:text-[#121316]"
              aria-label="Clear search"
            >
              <X className="w-3 h-3" />
            </button>
          )}
        </div>

        {/* Hidden multi-file input used by Uploads tab & quick upload */}
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept="image/png,image/jpeg,image/webp,image/svg+xml,.png,.jpg,.jpeg,.webp,.svg"
          onChange={(e) => void handleUploadFiles(e)}
          className="hidden"
        />
      </div>

      {/* TAB 1: SHAPES */}
      {activeTab === 'shapes' && (
        <div className="flex-1 overflow-y-auto px-3 py-3.5 space-y-5">
          {filteredShapes.length === 0 ? (
            <div className="text-center py-8 px-2 space-y-2">
              <p className="text-xs font-medium text-ink-muted">No matching shapes</p>
              {filteredIcons.length > 0 && (
                <button
                  type="button"
                  onClick={() => setActiveTab('icons')}
                  className="text-xs font-semibold text-brand hover:underline block mx-auto"
                >
                  View {filteredIcons.length} matches in Icons →
                </button>
              )}
              <button
                type="button"
                onClick={() => setQuery('')}
                className="text-xs font-medium text-ink-muted hover:text-[#121316] underline"
              >
                Clear search
              </button>
            </div>
          ) : (
            SHAPE_CATEGORIES.map((category) => {
              const items = filteredShapes.filter((s) => s.category === category);
              if (items.length === 0) return null;

              return (
                <div key={category}>
                  <div className="flex items-center justify-between mb-2 px-1">
                    <h3 className="text-[10px] font-mono uppercase tracking-[0.08em] font-semibold text-ink-muted">
                      {category}
                    </h3>
                    <span className="text-[10px] font-mono text-[#8E93A2] tabular-nums">
                      {items.length}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {items.map((shape) => (
                      <button
                        key={shape.type}
                        type="button"
                        draggable
                        onDragStart={(e) => handleDragStartShape(e, shape.type)}
                        onClick={() => onAddShape(shape.type)}
                        title={`${shape.name}: ${shape.description}`}
                        className="group flex flex-col items-center justify-center gap-1.5 p-2.5 rounded-xl border border-[#121316]/8 bg-white hover:border-brand/45 hover:shadow-[0_6px_16px_-8px_rgba(59,73,223,0.3)] hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 text-center relative focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
                      >
                        <div className="w-14 h-9 flex items-center justify-center transition-transform duration-200 group-hover:scale-105">
                          <ShapeSvg
                            shape={shape.type}
                            fillColor={shape.defaultStyle.fillColor || '#FFFFFF'}
                            borderColor={shape.defaultStyle.borderColor || '#111827'}
                            borderWidth={1.8}
                            borderRadius={shape.defaultStyle.borderRadius ?? 6}
                            className="w-full h-full"
                          />
                        </div>
                        <span className="text-[11px] font-medium text-[#3C404D] group-hover:text-brand leading-tight line-clamp-2 transition-colors">
                          {shape.name}
                        </span>
                        <Plus className="w-3 h-3 text-brand opacity-0 group-hover:opacity-100 absolute top-1.5 right-1.5 transition-opacity" />
                      </button>
                    ))}
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* TAB 2: ICONS */}
      {activeTab === 'icons' && (
        <div className="flex-1 flex flex-col min-h-0">
          {/* Category Filter + Expand/Collapse Controls */}
          <div className="px-3 py-2 border-b border-[#121316]/6 bg-surface-section/55 flex items-center gap-1.5">
            <select
              value={selectedIconCategory}
              onChange={(e) => {
                const val = e.target.value;
                setSelectedIconCategory(val);
                if (val !== 'All') {
                  setOpenIconCategories((prev) => ({ ...prev, [val]: true }));
                }
              }}
              aria-label="Filter icon category"
              className="flex-1 min-w-0 text-[11px] font-medium bg-white border border-[#121316]/10 rounded-lg px-2 py-1 text-[#121316] focus:outline-none focus:border-brand"
            >
              <option value="All">All Packs ({ICON_CATEGORIES.length})</option>
              {ICON_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
            {selectedIconCategory === 'All' && (
              <button
                type="button"
                onClick={() =>
                  Object.keys(openIconCategories).length >= ICON_CATEGORIES.length
                    ? collapseAllIconCategories()
                    : expandAllIconCategories()
                }
                className="px-2 py-1 text-[10px] font-semibold text-ink-muted hover:text-[#121316] bg-white border border-[#121316]/10 rounded-lg whitespace-nowrap shrink-0"
                title="Expand or collapse all icon groups"
              >
                {Object.keys(openIconCategories).length >= ICON_CATEGORIES.length
                  ? 'Collapse'
                  : 'Expand'}
              </button>
            )}
          </div>

          <div className="flex-1 overflow-y-auto px-3 py-3 space-y-2.5">
            {filteredIcons.length === 0 ? (
              <div className="text-center py-8 px-2 space-y-2">
                <p className="text-xs font-medium text-ink-muted">No matching icons</p>
                {filteredShapes.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setActiveTab('shapes')}
                    className="text-xs font-semibold text-brand hover:underline block mx-auto"
                  >
                    View {filteredShapes.length} matches in Shapes →
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    setSelectedIconCategory('All');
                  }}
                  className="text-xs font-medium text-ink-muted hover:text-[#121316] underline"
                >
                  Reset filters
                </button>
              </div>
            ) : (
              ICON_CATEGORIES.map((category) => {
                const items = filteredIcons.filter((ic) => ic.category === category);
                if (items.length === 0) return null;
                const isOpen =
                  isSearching ||
                  selectedIconCategory !== 'All' ||
                  Boolean(openIconCategories[category]);

                return (
                  <div
                    key={category}
                    className="rounded-xl border border-[#121316]/8 bg-white overflow-hidden shadow-[0_1px_2px_rgba(18,19,22,0.02)]"
                  >
                    <button
                      type="button"
                      onClick={() => toggleIconCategory(category)}
                      className="w-full px-3 py-2 flex items-center justify-between text-left hover:bg-surface-secondary transition-colors"
                      aria-expanded={isOpen}
                    >
                      <span className="text-[11.5px] font-semibold text-[#121316] truncate pr-2 flex items-center gap-1.5">
                        <Layers className="w-3 h-3 text-brand shrink-0" />
                        <span className="truncate">{category}</span>
                      </span>
                      <span className="inline-flex items-center gap-1 text-[10px] font-mono text-ink-muted shrink-0">
                        {items.length}
                        {isOpen ? (
                          <ChevronDown className="w-3.5 h-3.5" />
                        ) : (
                          <ChevronRight className="w-3.5 h-3.5" />
                        )}
                      </span>
                    </button>

                    {isOpen && (
                      <div className="px-2 pb-2.5 pt-1.5 grid grid-cols-3 gap-1.5 border-t border-[#121316]/6 bg-[#FCFCFA]">
                        {items.map((item) => {
                          const IconComp = item.icon;
                          return (
                            <button
                              key={item.id}
                              type="button"
                              draggable
                              onDragStart={(e) => handleDragStartIcon(e, item.id, item.label)}
                              onClick={() => onAddIcon(item.id, item.label)}
                              title={`${item.label} (${item.category})`}
                              className="group flex flex-col items-center justify-center gap-1 p-2 rounded-lg border border-[#121316]/[0.07] bg-white hover:border-brand/50 hover:bg-brand-soft/45 hover:-translate-y-0.5 hover:shadow-xs transition-all text-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
                            >
                              <IconComp
                                className="w-4 h-4 text-[#111827] group-hover:text-brand transition-colors shrink-0"
                                strokeWidth={1.85}
                              />
                              <span className="text-[10px] font-medium text-[#3C404D] group-hover:text-brand leading-tight line-clamp-1 w-full">
                                {item.label}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* TAB 3: UPLOADS */}
      {activeTab === 'uploads' && (
        <div className="flex-1 overflow-y-auto px-3 py-3.5 space-y-3.5">
          {/* Upload Action Card */}
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="w-full p-3.5 rounded-xl border border-dashed border-brand/40 bg-brand-soft/40 hover:bg-brand-soft/70 hover:border-brand transition-all flex flex-col items-center justify-center gap-1.5 text-center"
          >
            <span className="w-8 h-8 rounded-lg bg-[#121316] text-white flex items-center justify-center shadow-xs">
              <ImagePlus className="w-4 h-4" />
            </span>
            <span className="text-xs font-semibold text-[#121316]">
              Browse &amp; Upload Images
            </span>
            <span className="text-[10.5px] text-ink-muted">
              PNG, JPG, JPEG, SVG, WebP · Or drag &amp; Ctrl+V on canvas
            </span>
          </button>

          {/* Library Cleanup Bar */}
          {uploadedImages.length > 0 && (
            <div className="flex items-center justify-between px-1">
              <span className="text-[10px] font-mono uppercase tracking-[0.08em] font-semibold text-ink-muted">
                Saved Locally ({filteredUploads.length})
              </span>
              {unusedCount > 0 && (
                <button
                  type="button"
                  onClick={() => void handleCleanupUnused()}
                  className="inline-flex items-center gap-1 text-[10.5px] font-semibold text-[#DC2626] hover:underline"
                  title="Delete all images not used in any saved diagram"
                >
                  <Trash2 className="w-3 h-3" />
                  Delete Unused ({unusedCount})
                </button>
              )}
            </div>
          )}

          {/* Uploaded Images Grid */}
          {filteredUploads.length === 0 ? (
            <div className="rounded-xl border border-[#121316]/[0.07] bg-white p-6 text-center">
              <p className="text-xs font-semibold text-[#121316]">
                {uploadedImages.length === 0 ? 'No uploaded images yet' : 'No matching images'}
              </p>
              <p className="text-[11px] text-ink-muted mt-1 leading-relaxed">
                {uploadedImages.length === 0
                  ? 'Upload images above, drag files onto the canvas, or press Ctrl+V to paste.'
                  : 'Try another filename keyword or clear search.'}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2.5">
              {filteredUploads.map((img) => {
                const isUsed = usedImageIds.has(img.id);
                return (
                  <div
                    key={img.id}
                    className="group relative rounded-xl border border-[#121316]/9 bg-white overflow-hidden hover:border-brand/45 hover:shadow-sm transition-all flex flex-col"
                  >
                    <button
                      type="button"
                      draggable
                      onDragStart={(e) => handleDragStartUploadedImage(e, img)}
                      onClick={() => onAddImage(img)}
                      title={`Click or drag "${img.name}" onto canvas`}
                      className="w-full p-2 pb-1.5 flex flex-col items-center gap-1.5 text-center"
                    >
                      <div className="w-full h-16 rounded-lg bg-surface-section flex items-center justify-center overflow-hidden">
                        <img
                          src={img.dataUrl}
                          alt={img.name}
                          className="max-w-full max-h-full object-contain"
                        />
                      </div>
                      <span className="text-[10.5px] font-semibold text-[#121316] truncate w-full">
                        {img.name}
                      </span>
                    </button>

                    {/* Footer metadata + explicit Delete button */}
                    <div className="px-2 py-1.5 border-t border-[#121316]/6 bg-surface-secondary flex items-center justify-between gap-1">
                      <span className="text-[9.5px] font-mono text-ink-muted tabular-nums truncate">
                        {img.width}×{img.height} · {formatBytes(img.sizeBytes)}
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          void handleDeleteImage(img);
                        }}
                        className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md text-[10px] font-semibold text-[#DC2626] hover:bg-red-50 border border-transparent hover:border-red-200 transition-colors shrink-0"
                        title={
                          isUsed
                            ? 'Delete from Upload Library (existing canvas copies keep their image)'
                            : 'Delete image from Upload Library'
                        }
                        aria-label={`Delete ${img.name}`}
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </aside>
  );
}
