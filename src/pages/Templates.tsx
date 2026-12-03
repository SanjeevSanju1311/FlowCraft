import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowRight, Search } from 'lucide-react';
import { MarketingLayout } from '../components/layout/MarketingLayout';
import { DIAGRAM_TEMPLATES, TEMPLATE_CATEGORIES } from '../data/templates';
import { templateService } from '../services/templateService';
import { DiagramThumbnail } from '../components/common/DiagramThumbnail';
import { useAppStore } from '../store/appStore';
import type { TemplateCategory } from '../types/diagram';

const REVEAL_EASE = [0.22, 1, 0.36, 1] as const;

export default function Templates() {
  const navigate = useNavigate();
  const addToast = useAppStore((s) => s.addToast);
  const [selectedCategory, setSelectedCategory] = useState<'All' | TemplateCategory>('All');
  const [search, setSearch] = useState('');
  const [creatingId, setCreatingId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return DIAGRAM_TEMPLATES.filter((t) => {
      const catMatch = selectedCategory === 'All' || t.category === selectedCategory;
      const qMatch =
        !q ||
        t.title.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q);
      return catMatch && qMatch;
    });
  }, [selectedCategory, search]);

  const handleUseTemplate = async (templateId: string) => {
    setCreatingId(templateId);
    try {
      const created = await templateService.createDiagramFromTemplate(templateId);
      if (created) {
        addToast({
          type: 'success',
          title: 'Editable copy created',
          description: `Opened "${created.title}" in the FlowCraft editor.`,
        });
        navigate(`/editor/${created.id}`);
      }
    } finally {
      setCreatingId(null);
    }
  };

  return (
    <MarketingLayout>
      <section className="relative overflow-hidden bg-surface-section border-b border-[#121316]/8 py-14 sm:py-20">
        <div
          className="pointer-events-none absolute inset-0 fc-studio-grid opacity-55 mask-[radial-gradient(ellipse_75%_70%_at_50%_20%,#000_35%,transparent_100%)]"
          aria-hidden="true"
        />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: REVEAL_EASE }}
            className="max-w-2xl"
          >
            <h1 className="text-3xl sm:text-5xl font-extrabold text-[#121316] tracking-[-0.03em] text-balance">
              Start With a Structure. Make It Your Own.
            </h1>
            <p className="mt-3.5 text-base sm:text-lg text-ink-muted leading-relaxed">
              Every template opens as an independent, fully editable flowchart saved locally in your
              workspace while preserving the original structure.
            </p>
          </motion.div>

          {/* Search & Category Filter */}
          <div className="mt-8 flex flex-col gap-4">
            <div className="relative max-w-md">
              <Search className="w-4 h-4 text-[#8E93A2] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search templates (e.g. Login, ATM, SDLC, Algorithm)..."
                aria-label="Search templates"
                className="w-full pl-10 pr-4 py-2.5 text-sm bg-white border border-[#121316]/10 rounded-xl text-[#121316] placeholder:text-[#8E93A2] shadow-[0_1px_2px_rgba(18,19,22,0.03)] focus:outline-none focus:border-brand focus:ring-4 focus:ring-brand/10 transition-all"
              />
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setSelectedCategory('All')}
                className={`relative px-3.5 py-1.5 text-xs font-semibold rounded-full transition-colors whitespace-nowrap ${
                  selectedCategory === 'All'
                    ? 'text-white'
                    : 'bg-white border border-[#121316]/8 text-[#3C404D] hover:text-[#121316]'
                }`}
              >
                {selectedCategory === 'All' && (
                  <motion.span
                    layoutId="tpl-page-cat"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-full bg-[#121316] shadow-xs"
                  />
                )}
                <span className="relative z-10">All Templates ({DIAGRAM_TEMPLATES.length})</span>
              </button>
              {TEMPLATE_CATEGORIES.map((category) => (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  className={`relative px-3.5 py-1.5 text-xs font-medium rounded-full transition-colors whitespace-nowrap ${
                    selectedCategory === category
                      ? 'text-white font-semibold'
                      : 'bg-white border border-[#121316]/8 text-[#3C404D] hover:text-[#121316]'
                  }`}
                >
                  {selectedCategory === category && (
                    <motion.span
                      layoutId="tpl-page-cat"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-full bg-[#121316] shadow-xs"
                    />
                  )}
                  <span className="relative z-10">{category}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="py-12 sm:py-16 bg-surface-secondary">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {filtered.length === 0 ? (
            <div className="fc-surface-card text-center py-16 rounded-2xl">
              <p className="text-base font-semibold text-[#121316]">No matching templates</p>
              <p className="text-sm text-ink-muted mt-1">
                Try another keyword or reset the category filter.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setSelectedCategory('All');
                }}
                className="fc-btn-primary mt-4 px-5 py-2 text-xs font-semibold rounded-full"
              >
                Show All Templates
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filtered.map((tpl, idx) => (
                <motion.article
                  key={tpl.id}
                  layout
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35, delay: idx * 0.03, ease: REVEAL_EASE }}
                  className="fc-surface-card fc-surface-card-hover group rounded-2xl overflow-hidden flex flex-col"
                >
                  <div className="border-b border-[#121316]/8 overflow-hidden bg-surface-secondary">
                    <DiagramThumbnail
                      nodes={tpl.nodes}
                      edges={tpl.edges}
                      className="w-full h-48 transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="p-5 flex flex-col flex-1">
                    <p className="text-[11px] font-mono font-medium text-ink-muted tabular-nums">
                      {tpl.category} · {tpl.nodes.length} shapes · {tpl.edges.length} links
                    </p>
                    <h2 className="text-base font-bold text-[#121316] mt-1.5 group-hover:text-brand transition-colors">
                      {tpl.title}
                    </h2>
                    <p className="text-sm text-ink-muted mt-1.5 leading-relaxed flex-1">
                      {tpl.description}
                    </p>
                    <button
                      type="button"
                      disabled={creatingId === tpl.id}
                      onClick={() => void handleUseTemplate(tpl.id)}
                      className="mt-5 w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-[#121316] bg-surface-section border border-[#121316]/6 group-hover:bg-[#121316] group-hover:text-white rounded-xl transition-all duration-200"
                    >
                      {creatingId === tpl.id ? 'Creating copy...' : 'Use This Template'}
                      <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
                    </button>
                  </div>
                </motion.article>
              ))}
            </div>
          )}
        </div>
      </section>
    </MarketingLayout>
  );
}
