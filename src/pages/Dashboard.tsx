import { useEffect, useMemo, useRef, useState, type ChangeEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  Bot,
  Copy,
  Download,
  Edit3,
  Folder,
  FolderPlus,
  Grid,
  List,
  MoreHorizontal,
  Plus,
  Search,
  Star,
  Trash2,
  Upload,
  ExternalLink,
  HardDriveDownload,
} from 'lucide-react';
import { Navbar } from '../components/navigation/Navbar';
import { diagramService } from '../services/diagramService';
import { importService } from '../services/importService';
import { exportService } from '../services/exportService';
import { useAppStore } from '../store/appStore';
import type { Diagram, DiagramFolder } from '../types/diagram';
import { DiagramThumbnail } from '../components/common/DiagramThumbnail';
import { ConfirmModal } from '../components/modals/ConfirmModal';
import { formatRelativeDate, formatShortDate } from '../utils/helpers';

export default function Dashboard() {
  const navigate = useNavigate();
  const addToast = useAppStore((s) => s.addToast);
  const preferences = useAppStore((s) => s.preferences);
  const updatePreferences = useAppStore((s) => s.updatePreferences);
  const toggleAssistant = useAppStore((s) => s.toggleAssistant);

  const [diagrams, setDiagrams] = useState<Diagram[]>([]);
  const [folders, setFolders] = useState<DiagramFolder[]>([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [activeFilter, setActiveFilter] = useState<'all' | 'favorites' | string>('all');
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameDraft, setRenameDraft] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<Diagram | null>(null);
  const [newFolderOpen, setNewFolderOpen] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');

  const fileInputRef = useRef<HTMLInputElement>(null);

  const loadWorkspace = async () => {
    setLoading(true);
    try {
      const [allDiagrams, allFolders] = await Promise.all([
        diagramService.getAll(),
        diagramService.getFolders(),
      ]);
      setDiagrams(allDiagrams);
      setFolders(allFolders);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadWorkspace();
  }, []);

  useEffect(() => {
    const closeMenu = () => setOpenMenuId(null);
    window.addEventListener('click', closeMenu);
    return () => window.removeEventListener('click', closeMenu);
  }, []);

  // Dynamically computed workspace statistics from IndexedDB
  const stats = useMemo(() => {
    const sevenDaysAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
    const total = diagrams.length;
    const recent = diagrams.filter((d) => d.updatedAt >= sevenDaysAgo).length;
    const favorites = diagrams.filter((d) => d.isFavorite).length;
    const latest = diagrams.length > 0 ? diagrams[0].updatedAt : null;
    return { total, recent, favorites, latest };
  }, [diagrams]);

  const filteredDiagrams = useMemo(() => {
    let list = [...diagrams];

    if (activeFilter === 'favorites') {
      list = list.filter((d) => d.isFavorite);
    } else if (activeFilter !== 'all') {
      list = list.filter((d) => d.folderId === activeFilter);
    }

    const q = search.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (d) =>
          d.title.toLowerCase().includes(q) ||
          d.nodes.some((n) => String(n.data?.label || '').toLowerCase().includes(q))
      );
    }

    list.sort((a, b) => {
      if (preferences.dashboardSort === 'title') {
        return a.title.localeCompare(b.title);
      }
      if (preferences.dashboardSort === 'createdAt') {
        return b.createdAt - a.createdAt;
      }
      return b.updatedAt - a.updatedAt;
    });

    return list;
  }, [diagrams, activeFilter, search, preferences.dashboardSort]);

  const handleCreateNew = async () => {
    const folderId =
      activeFilter !== 'all' && activeFilter !== 'favorites' ? activeFilter : null;
    const created = await diagramService.create({
      title: 'Untitled Flowchart',
      folderId,
    });
    navigate(`/editor/${created.id}`);
  };

  const handleImportFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = '';

    const folderId =
      activeFilter !== 'all' && activeFilter !== 'favorites' ? activeFilter : null;
    const result = await importService.importFromFile(file, folderId);

    if (!result.success) {
      addToast({
        type: 'error',
        title: 'Import failed',
        description: result.error,
      });
      return;
    }

    await loadWorkspace();
    const count = result.importedDiagrams?.length || 1;
    addToast({
      type: 'success',
      title: count === 1 ? 'Diagram imported' : `${count} diagrams imported`,
      description: 'Saved as new local diagram(s) without overwriting existing files.',
    });
  };

  const handleBackupWorkspace = () => {
    if (diagrams.length === 0) {
      addToast({
        type: 'info',
        title: 'Workspace is empty',
        description: 'Create or import a diagram before exporting a workspace backup.',
      });
      return;
    }
    exportService.exportWorkspaceBackup(diagrams);
    addToast({
      type: 'success',
      title: 'Workspace backup downloaded',
      description: `Backed up ${diagrams.length} local diagram(s) as JSON.`,
    });
  };

  const handleDuplicate = async (diagram: Diagram) => {
    const copy = await diagramService.duplicate(diagram.id);
    if (copy) {
      await loadWorkspace();
      addToast({
        type: 'success',
        title: 'Diagram duplicated',
        description: `Created "${copy.title}".`,
      });
    }
  };

  const handleToggleFavorite = async (diagram: Diagram) => {
    await diagramService.toggleFavorite(diagram.id);
    setDiagrams((prev) =>
      prev.map((d) => (d.id === diagram.id ? { ...d, isFavorite: !d.isFavorite } : d))
    );
  };

  const handleCommitRename = async (id: string) => {
    const trimmed = renameDraft.trim();
    if (trimmed) {
      await diagramService.update(id, { title: trimmed });
      setDiagrams((prev) =>
        prev.map((d) => (d.id === id ? { ...d, title: trimmed, updatedAt: Date.now() } : d))
      );
    }
    setRenamingId(null);
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    await diagramService.delete(deleteTarget.id);
    setDiagrams((prev) => prev.filter((d) => d.id !== deleteTarget.id));
    addToast({
      type: 'info',
      title: 'Diagram deleted',
      description: `Removed "${deleteTarget.title}" from local storage.`,
    });
    setDeleteTarget(null);
  };

  const handleMoveToFolder = async (diagramId: string, folderId: string | null) => {
    await diagramService.update(diagramId, { folderId });
    setDiagrams((prev) =>
      prev.map((d) => (d.id === diagramId ? { ...d, folderId } : d))
    );
    addToast({ type: 'success', title: 'Moved diagram' });
  };

  const handleCreateFolder = async () => {
    const name = newFolderName.trim();
    if (!name) return;
    const created = await diagramService.createFolder(name);
    setFolders((prev) => [...prev, created]);
    setNewFolderName('');
    setNewFolderOpen(false);
    setActiveFilter(created.id);
  };

  const handleDeleteFolder = async (folder: DiagramFolder) => {
    await diagramService.deleteFolder(folder.id);
    if (activeFilter === folder.id) setActiveFilter('all');
    await loadWorkspace();
    addToast({
      type: 'info',
      title: `Removed folder "${folder.name}"`,
      description: 'Diagrams inside were kept in All Diagrams.',
    });
  };

  return (
    <div className="min-h-screen bg-surface-secondary flex flex-col">
      <Navbar />

      <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-9 flex-1">
        {/* Top Heading & Primary Actions */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[#121316]/8">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#121316] tracking-[-0.03em]">
              Your Workspace
            </h1>
            <p className="text-sm text-ink-muted mt-1">
              Manage your diagrams and continue where your ideas left off.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={toggleAssistant}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-[#121316] bg-white border border-[#121316]/12 hover:border-brand hover:text-brand rounded-full shadow-[0_1px_2px_rgba(18,19,22,0.03)] transition-all whitespace-nowrap"
            >
              <Bot className="w-4 h-4 text-brand" />
              AI Assistant
            </button>

            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              onChange={(e) => void handleImportFile(e)}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-[#3C404D] bg-white border border-[#121316]/10 hover:border-[#121316]/25 hover:bg-surface-section rounded-full transition-all whitespace-nowrap"
            >
              <Upload className="w-3.5 h-3.5" />
              Import Diagram
            </button>

            {diagrams.length > 0 && (
              <button
                type="button"
                onClick={handleBackupWorkspace}
                className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-[#3C404D] bg-white border border-[#121316]/10 hover:border-[#121316]/25 hover:bg-surface-section rounded-full transition-all whitespace-nowrap"
                title="Download all local diagrams as a single JSON backup"
              >
                <HardDriveDownload className="w-3.5 h-3.5" />
                Backup All
              </button>
            )}

            <button
              type="button"
              onClick={() => void handleCreateNew()}
              className="fc-btn-primary inline-flex items-center gap-2 px-4.5 py-2 text-xs font-semibold rounded-full whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              New Flowchart
            </button>
          </div>
        </div>

        {/* Dynamic Overview Statistics Strip */}
        <div className="fc-surface-card grid grid-cols-2 lg:grid-cols-4 rounded-2xl divide-y lg:divide-y-0 divide-x divide-[#121316]/[0.07] mt-6 overflow-hidden">
          <div className="p-4 sm:p-5">
            <p className="text-[11px] font-mono uppercase tracking-[0.06em] font-medium text-ink-muted">
              Total Diagrams
            </p>
            <p className="text-2xl font-bold text-[#121316] tabular-nums mt-1.5" style={{ fontFamily: 'var(--font-display)' }}>
              {stats.total}
            </p>
          </div>
          <div className="p-4 sm:p-5">
            <p className="text-[11px] font-mono uppercase tracking-[0.06em] font-medium text-ink-muted">
              Recent Diagrams (7d)
            </p>
            <p className="text-2xl font-bold text-[#121316] tabular-nums mt-1.5" style={{ fontFamily: 'var(--font-display)' }}>
              {stats.recent}
            </p>
          </div>
          <div className="p-4 sm:p-5">
            <p className="text-[11px] font-mono uppercase tracking-[0.06em] font-medium text-ink-muted">
              Favorites
            </p>
            <p className="text-2xl font-bold text-[#121316] tabular-nums mt-1.5" style={{ fontFamily: 'var(--font-display)' }}>
              {stats.favorites}
            </p>
          </div>
          <div className="p-4 sm:p-5">
            <p className="text-[11px] font-mono uppercase tracking-[0.06em] font-medium text-ink-muted">
              Last Edited
            </p>
            <p className="text-lg sm:text-xl font-bold text-[#121316] tabular-nums mt-2 truncate" style={{ fontFamily: 'var(--font-display)' }}>
              {stats.latest ? formatRelativeDate(stats.latest) : 'No edits yet'}
            </p>
          </div>
        </div>

        {/* Workspace Body: Folder Sidebar + Diagram Listing */}
        <div className="mt-7 flex flex-col lg:flex-row gap-6">
          {/* Folders Sidebar */}
          <aside className="lg:w-58 shrink-0 space-y-1">
            <button
              type="button"
              onClick={() => setActiveFilter('all')}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                activeFilter === 'all'
                  ? 'bg-[#121316] text-white shadow-xs'
                  : 'text-[#3C404D] hover:bg-white hover:text-[#121316]'
              }`}
            >
              <span>All Diagrams</span>
              <span className="text-xs font-mono tabular-nums opacity-75">{diagrams.length}</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveFilter('favorites')}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                activeFilter === 'favorites'
                  ? 'bg-[#121316] text-white shadow-xs'
                  : 'text-[#3C404D] hover:bg-white hover:text-[#121316]'
              }`}
            >
              <span className="inline-flex items-center gap-2">
                <Star className="w-3.5 h-3.5" />
                Favorites
              </span>
              <span className="text-xs font-mono tabular-nums opacity-75">{stats.favorites}</span>
            </button>

            <div className="pt-5 pb-1.5 px-3 flex items-center justify-between">
              <span className="text-[11px] font-mono uppercase tracking-[0.08em] font-semibold text-ink-muted">
                Folders
              </span>
              <button
                type="button"
                onClick={() => setNewFolderOpen((v) => !v)}
                className="text-ink-muted hover:text-brand p-1 rounded-md hover:bg-white transition-colors"
                title="Create new folder"
                aria-label="Create new folder"
              >
                <FolderPlus className="w-3.5 h-3.5" />
              </button>
            </div>

            {newFolderOpen && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void handleCreateFolder();
                }}
                className="px-2 pb-2 flex gap-1.5"
              >
                <input
                  type="text"
                  value={newFolderName}
                  onChange={(e) => setNewFolderName(e.target.value)}
                  placeholder="Folder name..."
                  autoFocus
                  className="flex-1 min-w-0 text-xs bg-white border border-[#121316]/12 rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-brand"
                />
                <button
                  type="submit"
                  className="px-3 py-1.5 text-xs font-semibold text-white bg-[#121316] hover:bg-[#272A36] rounded-lg transition-colors"
                >
                  Add
                </button>
              </form>
            )}

            {folders.map((folder) => {
              const count = diagrams.filter((d) => d.folderId === folder.id).length;
              return (
                <div
                  key={folder.id}
                  className={`group flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                    activeFilter === folder.id
                      ? 'bg-[#121316] text-white shadow-xs'
                      : 'text-[#3C404D] hover:bg-white hover:text-[#121316]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setActiveFilter(folder.id)}
                    className="flex-1 flex items-center gap-2 text-left min-w-0"
                  >
                    <Folder className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{folder.name}</span>
                  </button>
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-mono tabular-nums opacity-75">{count}</span>
                    <button
                      type="button"
                      onClick={() => void handleDeleteFolder(folder)}
                      className="opacity-0 group-hover:opacity-100 text-[#8E93A2] hover:text-[#DC2626] p-0.5 transition-opacity"
                      title={`Delete folder ${folder.name}`}
                      aria-label={`Delete folder ${folder.name}`}
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              );
            })}

            <div className="pt-5 px-3">
              <Link
                to="/templates"
                className="text-xs font-semibold text-brand hover:text-brand-hover hover:underline inline-flex items-center gap-1"
              >
                Explore ready-made templates
                <ExternalLink className="w-3 h-3" />
              </Link>
            </div>
          </aside>

          {/* Main Diagram Listing Column */}
          <div className="flex-1 min-w-0">
            {/* Search, Sort & View Controls */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 mb-5">
              <div className="relative flex-1 max-w-md">
                <Search className="w-4 h-4 text-[#8E93A2] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search diagrams by title or node text..."
                  aria-label="Search diagrams"
                  className="w-full pl-10 pr-3.5 py-2 text-sm bg-white border border-[#121316]/10 rounded-xl text-[#121316] placeholder:text-[#8E93A2] focus:outline-none focus:border-brand focus:ring-4 focus:ring-brand/10 transition-all"
                />
              </div>

              <div className="flex items-center gap-2.5">
                <select
                  value={preferences.dashboardSort}
                  onChange={(e) =>
                    updatePreferences({
                      dashboardSort: e.target.value as 'updatedAt' | 'createdAt' | 'title',
                    })
                  }
                  aria-label="Sort diagrams"
                  className="text-xs font-semibold text-[#121316] bg-white border border-[#121316]/10 rounded-xl px-3 py-2 focus:outline-none focus:border-brand"
                >
                  <option value="updatedAt">Sort: Last Modified</option>
                  <option value="createdAt">Sort: Created Date</option>
                  <option value="title">Sort: Name (A–Z)</option>
                </select>

                <div className="flex items-center p-1 bg-[#EAE8E1] rounded-xl border border-[#121316]/6">
                  <button
                    type="button"
                    onClick={() => updatePreferences({ dashboardView: 'grid' })}
                    className={`p-1.5 rounded-lg transition-all ${
                      preferences.dashboardView === 'grid'
                        ? 'bg-white text-[#121316] shadow-xs'
                        : 'text-ink-muted hover:text-[#121316]'
                    }`}
                    aria-label="Grid view"
                    title="Grid view"
                  >
                    <Grid className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => updatePreferences({ dashboardView: 'list' })}
                    className={`p-1.5 rounded-lg transition-all ${
                      preferences.dashboardView === 'list'
                        ? 'bg-white text-[#121316] shadow-xs'
                        : 'text-ink-muted hover:text-[#121316]'
                    }`}
                    aria-label="List view"
                    title="List view"
                  >
                    <List className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Loading State */}
            {loading && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {[1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="fc-surface-card rounded-2xl overflow-hidden animate-pulse"
                  >
                    <div className="h-40 bg-surface-section" />
                    <div className="p-4 space-y-2">
                      <div className="h-4 bg-line rounded w-2/3" />
                      <div className="h-3 bg-surface-section rounded w-1/2" />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Empty State */}
            {!loading && filteredDiagrams.length === 0 && (
              <div className="fc-surface-card rounded-2xl px-6 py-16 text-center">
                <div className="w-12 h-12 rounded-2xl bg-brand-soft border border-brand/15 text-brand flex items-center justify-center mx-auto mb-4">
                  <Plus className="w-6 h-6" />
                </div>
                <h2 className="text-lg font-bold text-[#121316]">
                  {search || activeFilter !== 'all'
                    ? 'No matching diagrams found'
                    : 'Your workspace is ready.'}
                </h2>
                <p className="text-sm text-ink-muted mt-1.5 max-w-md mx-auto">
                  {search || activeFilter !== 'all'
                    ? 'Try clearing your search or switching back to All Diagrams.'
                    : 'Create your first flowchart and start turning ideas into clear visual diagrams.'}
                </p>
                <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => void handleCreateNew()}
                    className="fc-btn-primary inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-full"
                  >
                    Create New Flowchart
                  </button>
                  <Link
                    to="/templates"
                    className="inline-flex items-center gap-2 px-4.5 py-2.5 text-sm font-semibold text-[#121316] bg-white border border-[#121316]/12 hover:border-[#121316]/30 rounded-full transition-colors"
                  >
                    Browse Templates
                  </Link>
                </div>
              </div>
            )}

            {/* GRID VIEW */}
            {!loading && filteredDiagrams.length > 0 && preferences.dashboardView === 'grid' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                {filteredDiagrams.map((diagram, idx) => (
                  <motion.div
                    key={diagram.id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: idx * 0.03 }}
                    className="fc-surface-card fc-surface-card-hover group rounded-2xl overflow-visible flex flex-col"
                  >
                    <Link
                      to={`/editor/${diagram.id}`}
                      className="block rounded-t-2xl overflow-hidden border-b border-[#121316]/[0.07] bg-surface-secondary"
                    >
                      <DiagramThumbnail
                        nodes={diagram.nodes}
                        edges={diagram.edges}
                        className="w-full h-40 group-hover:scale-[1.03] transition-transform duration-500 ease-out"
                      />
                    </Link>

                    <div className="p-4 flex items-start justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        {renamingId === diagram.id ? (
                          <input
                            type="text"
                            value={renameDraft}
                            onChange={(e) => setRenameDraft(e.target.value)}
                            onBlur={() => void handleCommitRename(diagram.id)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') void handleCommitRename(diagram.id);
                              if (e.key === 'Escape') setRenamingId(null);
                            }}
                            autoFocus
                            className="w-full text-sm font-semibold text-[#121316] border border-brand rounded-lg px-2 py-0.5 focus:outline-none"
                          />
                        ) : (
                          <Link
                            to={`/editor/${diagram.id}`}
                            className="block text-sm font-bold text-[#121316] hover:text-brand truncate transition-colors"
                          >
                            {diagram.title}
                          </Link>
                        )}
                        <p className="text-xs text-ink-muted mt-1 tabular-nums">
                          Modified {formatRelativeDate(diagram.updatedAt)} · Created{' '}
                          {formatShortDate(diagram.createdAt)}
                        </p>
                      </div>

                      <div className="flex items-center gap-0.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => void handleToggleFavorite(diagram)}
                          className={`p-1.5 rounded-lg transition-colors ${
                            diagram.isFavorite
                              ? 'text-[#D97706]'
                              : 'text-[#8E93A2] hover:text-[#3C404D]'
                          }`}
                          aria-label={diagram.isFavorite ? 'Remove favorite' : 'Add to favorites'}
                        >
                          <Star
                            className="w-4 h-4"
                            fill={diagram.isFavorite ? '#F59E0B' : 'none'}
                          />
                        </button>

                        <div className="relative">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setOpenMenuId((cur) => (cur === diagram.id ? null : diagram.id));
                            }}
                            className="p-1.5 rounded-lg text-ink-muted hover:text-[#121316] hover:bg-surface-section transition-colors"
                            aria-label="Diagram actions"
                          >
                            <MoreHorizontal className="w-4 h-4" />
                          </button>

                          <AnimatePresence>
                            {openMenuId === diagram.id && (
                              <motion.div
                                initial={{ opacity: 0, scale: 0.96, y: -4 }}
                                animate={{ opacity: 1, scale: 1, y: 0 }}
                                exit={{ opacity: 0, scale: 0.96, y: -4 }}
                                transition={{ duration: 0.14 }}
                                onClick={(e) => e.stopPropagation()}
                                className="absolute right-0 mt-1 w-48 bg-white/95 backdrop-blur-xl border border-[#121316]/10 rounded-xl shadow-[0_18px_40px_-12px_rgba(18,19,22,0.22)] py-1.5 z-30 text-xs"
                              >
                                <button
                                  type="button"
                                  onClick={() => navigate(`/editor/${diagram.id}`)}
                                  className="w-full px-3.5 py-2 text-left hover:bg-surface-section flex items-center gap-2 text-[#121316]"
                                >
                                  <ExternalLink className="w-3.5 h-3.5 text-ink-muted" />
                                  Open in Editor
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setRenamingId(diagram.id);
                                    setRenameDraft(diagram.title);
                                    setOpenMenuId(null);
                                  }}
                                  className="w-full px-3.5 py-2 text-left hover:bg-surface-section flex items-center gap-2 text-[#121316]"
                                >
                                  <Edit3 className="w-3.5 h-3.5 text-ink-muted" />
                                  Rename
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setOpenMenuId(null);
                                    void handleDuplicate(diagram);
                                  }}
                                  className="w-full px-3.5 py-2 text-left hover:bg-surface-section flex items-center gap-2 text-[#121316]"
                                >
                                  <Copy className="w-3.5 h-3.5 text-ink-muted" />
                                  Duplicate
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setOpenMenuId(null);
                                    exportService.exportJson(diagram);
                                    addToast({
                                      type: 'success',
                                      title: 'JSON exported',
                                      description: `Downloaded "${diagram.title}.flowcraft.json".`,
                                    });
                                  }}
                                  className="w-full px-3.5 py-2 text-left hover:bg-surface-section flex items-center gap-2 text-[#121316]"
                                >
                                  <Download className="w-3.5 h-3.5 text-ink-muted" />
                                  Export JSON
                                </button>

                                {folders.length > 0 && (
                                  <>
                                    <div className="my-1 border-t border-[#121316]/[0.07]" />
                                    <p className="px-3.5 py-1 text-[10px] font-mono uppercase tracking-wider font-semibold text-[#8E93A2]">
                                      Move to Folder
                                    </p>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setOpenMenuId(null);
                                        void handleMoveToFolder(diagram.id, null);
                                      }}
                                      className="w-full px-3.5 py-1.5 text-left hover:bg-surface-section text-ink-muted"
                                    >
                                      None (Root)
                                    </button>
                                    {folders.map((f) => (
                                      <button
                                        key={f.id}
                                        type="button"
                                        onClick={() => {
                                          setOpenMenuId(null);
                                          void handleMoveToFolder(diagram.id, f.id);
                                        }}
                                        className="w-full px-3.5 py-1.5 text-left hover:bg-surface-section text-[#121316] truncate"
                                      >
                                        {f.name}
                                      </button>
                                    ))}
                                  </>
                                )}

                                <div className="my-1 border-t border-[#121316]/[0.07]" />
                                <button
                                  type="button"
                                  onClick={() => {
                                    setOpenMenuId(null);
                                    setDeleteTarget(diagram);
                                  }}
                                  className="w-full px-3.5 py-2 text-left hover:bg-red-50 flex items-center gap-2 text-[#DC2626]"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                  Delete
                                </button>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}

            {/* LIST VIEW */}
            {!loading && filteredDiagrams.length > 0 && preferences.dashboardView === 'list' && (
              <div className="fc-surface-card rounded-2xl overflow-hidden divide-y divide-[#121316]/[0.07]">
                {filteredDiagrams.map((diagram) => (
                  <div
                    key={diagram.id}
                    className="px-4 py-3.5 flex items-center justify-between gap-4 hover:bg-surface-secondary transition-colors"
                  >
                    <div className="flex items-center gap-3.5 min-w-0 flex-1">
                      <Link
                        to={`/editor/${diagram.id}`}
                        className="w-16 h-11 rounded-lg border border-[#121316]/8 overflow-hidden shrink-0 bg-white"
                      >
                        <DiagramThumbnail
                          nodes={diagram.nodes}
                          edges={diagram.edges}
                          className="w-full h-full"
                        />
                      </Link>
                      <div className="min-w-0">
                        {renamingId === diagram.id ? (
                          <input
                            type="text"
                            value={renameDraft}
                            onChange={(e) => setRenameDraft(e.target.value)}
                            onBlur={() => void handleCommitRename(diagram.id)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') void handleCommitRename(diagram.id);
                              if (e.key === 'Escape') setRenamingId(null);
                            }}
                            autoFocus
                            className="text-sm font-semibold text-[#121316] border border-brand rounded-lg px-2 py-0.5 focus:outline-none"
                          />
                        ) : (
                          <Link
                            to={`/editor/${diagram.id}`}
                            className="text-sm font-bold text-[#121316] hover:text-brand truncate block transition-colors"
                          >
                            {diagram.title}
                          </Link>
                        )}
                        <p className="text-xs text-ink-muted tabular-nums mt-0.5">
                          {diagram.nodes.length} shapes · Created{' '}
                          {formatShortDate(diagram.createdAt)} · Modified{' '}
                          {formatRelativeDate(diagram.updatedAt)}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => void handleToggleFavorite(diagram)}
                        className={`p-2 rounded-lg transition-colors ${
                          diagram.isFavorite ? 'text-[#D97706]' : 'text-[#8E93A2] hover:text-[#3C404D]'
                        }`}
                        aria-label="Toggle favorite"
                      >
                        <Star
                          className="w-4 h-4"
                          fill={diagram.isFavorite ? '#F59E0B' : 'none'}
                        />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setRenamingId(diagram.id);
                          setRenameDraft(diagram.title);
                        }}
                        className="p-2 text-ink-muted hover:text-[#121316] hover:bg-surface-section rounded-lg transition-colors"
                        title="Rename"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDuplicate(diagram)}
                        className="p-2 text-ink-muted hover:text-[#121316] hover:bg-surface-section rounded-lg transition-colors"
                        title="Duplicate"
                      >
                        <Copy className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => exportService.exportJson(diagram)}
                        className="p-2 text-ink-muted hover:text-[#121316] hover:bg-surface-section rounded-lg transition-colors"
                        title="Export JSON"
                      >
                        <Download className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(diagram)}
                        className="p-2 text-ink-muted hover:text-[#DC2626] hover:bg-red-50 rounded-lg transition-colors"
                        title="Delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete flowchart permanently?"
        description={
          deleteTarget
            ? `Are you sure you want to delete "${deleteTarget.title}" and its local version history? This cannot be undone.`
            : ''
        }
        confirmLabel="Delete Flowchart"
        danger
        onConfirm={() => void handleConfirmDelete()}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
