import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  ArrowRight,
  Bot,
  Download,
  FolderKanban,
  GitBranch,
  Infinity as InfinityIcon,
  Keyboard,
  Layers,
  LayoutGrid,
  MousePointerClick,
  Palette,
  Save,
  Shapes,
  Undo2,
} from 'lucide-react';
import { MarketingLayout } from '../components/layout/MarketingLayout';
import { HeroEditorPreview } from '../components/landing/HeroEditorPreview';
import { ProductShowcasePreview } from '../components/landing/ProductShowcasePreview';
import { FaqAccordion } from '../components/landing/FaqAccordion';
import { DIAGRAM_TEMPLATES, TEMPLATE_CATEGORIES } from '../data/templates';
import { templateService } from '../services/templateService';
import { DiagramThumbnail } from '../components/common/DiagramThumbnail';
import { useAppStore } from '../store/appStore';
import type { TemplateCategory } from '../types/diagram';

const FEATURES = [
  {
    icon: MousePointerClick,
    title: 'Drag-and-Drop Editor',
    description:
      'Place, move, resize, and multi-select shapes directly on a responsive canvas with crisp tactile feedback.',
  },
  {
    icon: Shapes,
    title: 'Standard Flowchart Shapes',
    description:
      '14 geometric flowchart symbols including Terminator, Process, Decision, Input/Output, Database, and Subprocess.',
  },
  {
    icon: GitBranch,
    title: 'Smart Connectors',
    description:
      'Connect handles with orthogonal, straight, or curved arrows and automatic Yes/No labels on decision branches.',
  },
  {
    icon: Palette,
    title: 'Custom Styling',
    description:
      'Control fills, border colors, stroke weights, corner radii, opacity, font families, weights, and alignments.',
  },
  {
    icon: LayoutGrid,
    title: 'Automatic Layout',
    description:
      'Arrange complex graphs Top-to-Bottom or Left-to-Right in one click with built-in Dagre layout.',
  },
  {
    icon: InfinityIcon,
    title: 'Infinite Canvas',
    description:
      'Pan smoothly across large architectures with wheel zoom, snap-to-grid guides, fit-to-screen, and a live minimap.',
  },
  {
    icon: Layers,
    title: 'Ready-Made Templates',
    description:
      'Start from 11 editable templates covering authentication, algorithms, SDLC, education, and business workflows.',
  },
  {
    icon: Undo2,
    title: 'Undo and Redo',
    description:
      'Experiment fearlessly with a multi-step history stack covering node edits, connector changes, and layout passes.',
  },
  {
    icon: Save,
    title: 'Auto Save',
    description:
      'Debounced IndexedDB persistence records your edits and viewport automatically so refreshing never loses work.',
  },
  {
    icon: Download,
    title: 'Multiple Export Formats',
    description:
      'Export clean high-resolution PNG, JPEG, scalable vector SVG, formatted PDF sheets, or editable FlowCraft JSON.',
  },
  {
    icon: FolderKanban,
    title: 'Local Diagram Management',
    description:
      'Organize diagrams into folders, star favorites, search across titles and node text, duplicate, and back up locally.',
  },
  {
    icon: Keyboard,
    title: 'Keyboard Shortcuts',
    description:
      'Work rapidly with desktop-grade hotkeys for copy, paste, duplicate, undo/redo, select all, zoom, and saving.',
  },
];

const WHY_FLOWCRAFT = [
  {
    title: 'Intuitive by Design',
    description:
      'Every panel, handle, and toolbar action sits exactly where you expect it — no buried menus or steep training manuals.',
  },
  {
    title: 'Flexible by Nature',
    description:
      'Map a quick 5-step homework algorithm or a 30-node production system architecture with the same crisp toolset.',
  },
  {
    title: 'Professional by Default',
    description:
      'Balanced typography, consistent geometry, and clean connector routing ensure your exports look publication-ready immediately.',
  },
  {
    title: 'Your Workspace, Your Control',
    description:
      'All diagrams and the built-in AI assistant are ready directly in your browser with automatic saving and instant exports.',
  },
];

const REVEAL_EASE = [0.22, 1, 0.36, 1] as const;

const RUNNING_TEXT_ITEMS = [
  'Drag-and-drop flowchart editor',
  '14 standard ISO 5807 shapes',
  '140+ Engineering, UML & DevOps icons',
  'Smart connectors & auto-layout',
  'Image uploads & custom backgrounds',
  'Export PNG, JPEG, SVG, PDF & JSON',
  '100% private local IndexedDB storage',
];

export default function Home() {
  const navigate = useNavigate();
  const addToast = useAppStore((s) => s.addToast);
  const setAssistantOpen = useAppStore((s) => s.setAssistantOpen);
  const [selectedCategory, setSelectedCategory] = useState<'All' | TemplateCategory>('All');
  const [openingTpl, setOpeningTpl] = useState<string | null>(null);

  const visibleTemplates =
    selectedCategory === 'All'
      ? DIAGRAM_TEMPLATES.slice(0, 6)
      : DIAGRAM_TEMPLATES.filter((t) => t.category === selectedCategory);

  const handleOpenTemplate = async (templateId: string) => {
    setOpeningTpl(templateId);
    try {
      const created = await templateService.createDiagramFromTemplate(templateId);
      if (created) {
        addToast({
          type: 'success',
          title: 'Template opened as editable copy',
          description: `"${created.title}" is ready to edit in your workspace.`,
        });
        navigate(`/editor/${created.id}`);
      }
    } finally {
      setOpeningTpl(null);
    }
  };

  return (
    <MarketingLayout>
      {/* B. HERO SECTION (Fits cleanly within one screen with running text below) */}
      <section className="relative overflow-hidden bg-surface-secondary pt-6 pb-4 sm:pt-8 sm:pb-6 lg:min-h-[calc(100vh-68px)] flex flex-col justify-between border-b border-[#121316]/8">
        {/* Architectural dot canvas + radial studio spotlight */}
        <div
          className="pointer-events-none absolute inset-0 fc-studio-grid opacity-65 mask-[radial-gradient(ellipse_75%_65%_at_50%_20%,#000_40%,transparent_100%)]"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -top-32 left-1/2 -translate-x-1/2 w-[960px] h-[460px] rounded-full bg-[radial-gradient(circle_at_center,rgba(59,73,223,0.12)_0%,rgba(59,73,223,0.03)_45%,transparent_72%)] blur-2xl"
          aria-hidden="true"
        />

        <div className="relative max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 my-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            {/* Hero Copy */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: REVEAL_EASE }}
              className="lg:col-span-5"
            >
              <h1
                className="text-4xl sm:text-5xl font-extrabold text-[#121316] leading-[1.08] tracking-[-0.035em] text-balance"
                style={{ fontSize: 'clamp(2.15rem, 3.8vw, 3.35rem)' }}
              >
                Turn Complex Ideas Into Clear{' '}
                <span className="relative inline-block px-3 -mx-1">
                  {/* Soft ambient color glow */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -inset-x-2 inset-y-0.5 rounded-full bg-linear-to-r from-brand/25 via-[#6366F1]/20 to-[#0EA5E9]/25 blur-md"
                  />
                  {/* Multi-layered painter's brush splash & swash */}
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 260 96"
                    preserveAspectRatio="none"
                    className="pointer-events-none absolute -inset-x-3 -inset-y-2 w-[calc(100%+24px)] h-[calc(100%+16px)] rotate-[-1.2deg]"
                  >
                    <defs>
                      <linearGradient id="fc-splash-main" x1="0%" y1="10%" x2="100%" y2="90%">
                        <stop offset="0%" stopColor="#DDE4FF" stopOpacity="0.96" />
                        <stop offset="52%" stopColor="#C7D2FE" stopOpacity="0.92" />
                        <stop offset="100%" stopColor="#BAE6FD" stopOpacity="0.95" />
                      </linearGradient>
                      <linearGradient id="fc-splash-layer" x1="15%" y1="0%" x2="95%" y2="100%">
                        <stop offset="0%" stopColor="#3B49DF" stopOpacity="0.24" />
                        <stop offset="55%" stopColor="#6366F1" stopOpacity="0.2" />
                        <stop offset="100%" stopColor="#0EA5E9" stopOpacity="0.28" />
                      </linearGradient>
                      <linearGradient id="fc-splash-swash" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#3B49DF" stopOpacity="0.85" />
                        <stop offset="55%" stopColor="#6366F1" stopOpacity="0.9" />
                        <stop offset="100%" stopColor="#0EA5E9" stopOpacity="0.85" />
                      </linearGradient>
                    </defs>

                    {/* Primary painterly highlight body with tapered bristle tails */}
                    <path
                      d="M18 32 C42 15, 118 11, 198 16 C225 18, 245 21, 250 28 C252 31, 236 33, 224 35 C239 39, 253 46, 244 55 C233 66, 200 76, 146 78 C88 80, 32 76, 15 65 C5 59, 4 49, 14 44 C7 40, 8 36, 18 32 Z"
                      fill="url(#fc-splash-main)"
                    />

                    {/* Secondary translucent wash stroke for depth */}
                    <path
                      d="M28 24 C78 17, 174 20, 228 31 C236 33, 238 43, 226 50 C198 66, 108 72, 34 62 C22 60, 18 46, 28 24 Z"
                      fill="url(#fc-splash-layer)"
                    />

                    {/* Dynamic brush underline swash */}
                    <path
                      d="M20 75 C78 82, 168 81, 232 69"
                      fill="none"
                      stroke="url(#fc-splash-swash)"
                      strokeWidth="4.2"
                      strokeLinecap="round"
                    />
                    <path
                      d="M44 82 C106 86, 162 84, 210 77"
                      fill="none"
                      stroke="#3B49DF"
                      strokeOpacity="0.35"
                      strokeWidth="2"
                      strokeLinecap="round"
                    />

                    {/* Organic ink-splash droplets */}
                    <circle cx="246" cy="14" r="3.4" fill="#3B49DF" fillOpacity="0.55" />
                    <circle cx="253" cy="22" r="1.8" fill="#0EA5E9" fillOpacity="0.7" />
                    <circle cx="9" cy="24" r="2.3" fill="#6366F1" fillOpacity="0.5" />
                    <circle cx="13" cy="74" r="2.8" fill="#0EA5E9" fillOpacity="0.6" />
                    <circle cx="240" cy="74" r="2.2" fill="#3B49DF" fillOpacity="0.45" />
                  </svg>
                  <span className="relative z-10 bg-linear-to-r from-[#1E2BB8] via-brand to-[#0284C7] bg-clip-text text-transparent">
                    Visual
                  </span>
                </span>{' '}
                Flows.
              </h1>

              <p className="mt-4 text-base text-ink-muted leading-relaxed max-w-xl">
                Create beautiful, structured flowcharts with an intuitive visual workspace. Design
                processes, map ideas and bring your logic to life — all in one simple place.
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <Link
                  to="/editor"
                  className="fc-btn-primary inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold rounded-full whitespace-nowrap"
                >
                  Start Creating — It&apos;s Free
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/templates"
                  className="inline-flex items-center gap-2 px-5.5 py-3 text-sm font-semibold text-[#121316] bg-white border border-[#121316]/12 hover:border-[#121316]/30 hover:bg-surface-section rounded-full transition-all shadow-[0_1px_2px_rgba(18,19,22,0.04)] whitespace-nowrap"
                >
                  Explore Templates
                </Link>
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-ink-muted">
                <span>No installation. No complicated setup. Just open and create.</span>
                <button
                  type="button"
                  onClick={() => setAssistantOpen(true)}
                  className="inline-flex items-center gap-1.5 font-semibold text-brand hover:text-brand-hover hover:underline transition-colors"
                >
                  <Bot className="w-3.5 h-3.5" />
                  Try AI Assistant
                </button>
              </div>
            </motion.div>

            {/* Hero Interactive Product Preview */}
            <motion.div
              initial={{ opacity: 0, y: 24, scale: 0.985 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.65, delay: 0.1, ease: REVEAL_EASE }}
              className="lg:col-span-7"
            >
              <HeroEditorPreview />
            </motion.div>
          </div>
        </div>

        {/* Running Text Ticker at bottom of first screen */}
        <div className="relative mt-6 pt-3.5 border-t border-[#121316]/8 fc-marquee-wrapper overflow-hidden">
          <div className="fc-marquee-track flex items-center gap-8 text-xs font-medium text-ink-muted">
            {[...RUNNING_TEXT_ITEMS, ...RUNNING_TEXT_ITEMS].map((item, idx) => (
              <span
                key={`${item}-${idx}`}
                className="inline-flex items-center gap-3 whitespace-nowrap"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-brand/70 shrink-0" />
                <span className="tracking-tight text-[#121316]/85 font-semibold">{item}</span>
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* D. ABOUT SECTION */}
      <section className="py-20 sm:py-28 bg-surface-section border-b border-[#121316]/8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.5, ease: REVEAL_EASE }}
            className="max-w-2xl"
          >
            <h2 className="text-3xl sm:text-4xl font-bold text-[#121316] tracking-[-0.03em] text-balance">
              Make Your Ideas Easier to Understand.
            </h2>
            <p className="mt-4 text-base text-ink-muted leading-relaxed">
              Great ideas deserve clear communication. FlowCraft provides a simple visual workspace
              where complicated processes become structured, understandable and easy-to-share
              diagrams.
            </p>
          </motion.div>

          <div className="mt-14 grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                num: '01',
                title: 'Clarity',
                desc: 'Organize complex information visually using unmistakable flowchart symbols, labeled branches, and balanced hierarchy.',
              },
              {
                num: '02',
                title: 'Control',
                desc: 'Customize every element of your diagram — from exact coordinates and grid snapping to connector routing, colors, and typography.',
              },
              {
                num: '03',
                title: 'Simplicity',
                desc: 'Create professional flowcharts without a steep learning curve, mandatory accounts, or cluttered enterprise toolbars.',
              },
            ].map((item, idx) => (
              <motion.div
                key={item.num}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.5, delay: idx * 0.08, ease: REVEAL_EASE }}
                className="group pt-6 border-t-2 border-[#121316]/12 hover:border-brand transition-colors duration-300"
              >
                <p className="text-xs font-mono font-semibold text-brand tracking-wider">
                  {item.num}
                </p>
                <h3 className="text-lg font-bold text-[#121316] mt-2.5">{item.title}</h3>
                <p className="text-sm text-ink-muted mt-2 leading-relaxed">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* E. FEATURES SECTION */}
      <section
        id="features"
        className="py-20 sm:py-28 bg-surface-secondary border-b border-[#121316]/8 scroll-mt-16"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.5, ease: REVEAL_EASE }}
            className="max-w-2xl"
          >
            <h2 className="text-3xl sm:text-4xl font-bold text-[#121316] tracking-[-0.03em] text-balance">
              Everything You Need to Build Better Flowcharts.
            </h2>
            <p className="mt-3 text-base text-ink-muted leading-relaxed">
              From your first shape to your final export, every tool is designed to make diagram
              creation effortless.
            </p>
          </motion.div>

          <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {FEATURES.map((feature, idx) => {
              const Icon = feature.icon;
              return (
                <motion.div
                  key={feature.title}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.12 }}
                  transition={{
                    duration: 0.45,
                    delay: (idx % 4) * 0.05,
                    ease: REVEAL_EASE,
                  }}
                  className="fc-surface-card fc-surface-card-hover group p-6 rounded-2xl"
                >
                  <div className="w-10 h-10 rounded-xl bg-linear-to-b from-brand-soft to-[#E4E7FF] border border-brand/15 text-brand flex items-center justify-center transition-transform duration-300 group-hover:scale-105">
                    <Icon className="w-[18px] h-[18px]" />
                  </div>
                  <h3 className="text-[15.5px] font-bold text-[#121316] mt-4 group-hover:text-brand transition-colors">
                    {feature.title}
                  </h3>
                  <p className="text-sm text-ink-muted mt-1.5 leading-relaxed">
                    {feature.description}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* F. HOW IT WORKS SECTION */}
      <section
        id="how-it-works"
        className="py-20 sm:py-28 bg-surface-section border-b border-[#121316]/8 scroll-mt-16"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.5, ease: REVEAL_EASE }}
            className="max-w-2xl"
          >
            <h2 className="text-3xl sm:text-4xl font-bold text-[#121316] tracking-[-0.03em] text-balance">
              From Idea to Flowchart in Three Simple Steps.
            </h2>
          </motion.div>

          <div className="mt-12 grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Step 1 */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.5, delay: 0, ease: REVEAL_EASE }}
              className="fc-surface-card fc-surface-card-hover group rounded-2xl p-6 flex flex-col"
            >
              <div className="h-40 rounded-xl bg-surface-secondary border border-[#121316]/[0.07] p-4 flex items-center justify-center gap-3">
                <div className="px-3.5 py-1.5 rounded-full bg-brand-soft border-2 border-brand text-[11px] font-semibold text-[#1B216B] shadow-xs transition-transform duration-300 group-hover:-translate-y-1">
                  Start
                </div>
                <div className="px-3.5 py-2 rounded-lg bg-white border-2 border-[#1E2028] text-[11px] font-medium text-[#121316] shadow-xs transition-transform duration-300 group-hover:translate-y-1">
                  Process
                </div>
                <div className="w-12 h-12 rotate-45 bg-[#FEF5E4] border-2 border-[#C67A08] flex items-center justify-center shadow-xs transition-transform duration-300 group-hover:-translate-y-1">
                  <span className="-rotate-45 text-[10px] font-semibold text-[#6A3D04]">If?</span>
                </div>
              </div>
              <p className="text-xs font-mono font-semibold text-brand mt-6">Step 01</p>
              <h3 className="text-lg font-bold text-[#121316] mt-1">Build Your Structure</h3>
              <p className="text-sm text-ink-muted mt-2 leading-relaxed">
                Choose shapes from the library and place them on your canvas.
              </p>
            </motion.div>

            {/* Step 2 */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.5, delay: 0.08, ease: REVEAL_EASE }}
              className="fc-surface-card fc-surface-card-hover group rounded-2xl p-6 flex flex-col"
            >
              <div className="h-40 rounded-xl bg-surface-secondary border border-[#121316]/[0.07] p-4 flex items-center justify-center">
                <svg viewBox="0 0 240 100" className="w-full h-full max-w-[230px]" aria-hidden="true">
                  <rect x="8" y="34" width="64" height="32" rx="7" fill="#FFFFFF" stroke="#1E2028" strokeWidth="2" />
                  <text x="40" y="54" textAnchor="middle" fontSize="10" fontWeight="600" fill="#121316">Check</text>
                  <path d="M 72 50 H 112" stroke="#3B49DF" strokeWidth="2" />
                  <path d="M 72 50 H 112" stroke="#8C9BFF" strokeWidth="2" className="fc-flow-animate" />
                  <polygon points="140,22 168,50 140,78 112,50" fill="#FEF5E4" stroke="#C67A08" strokeWidth="2" />
                  <text x="140" y="53" textAnchor="middle" fontSize="9.5" fontWeight="600" fill="#6A3D04">Valid?</text>
                  <path d="M 168 50 H 196" stroke="#059669" strokeWidth="2" />
                  <rect x="196" y="34" width="38" height="32" rx="16" fill="#ECFDF5" stroke="#059669" strokeWidth="2" />
                  <text x="215" y="54" textAnchor="middle" fontSize="9.5" fontWeight="600" fill="#064E3B">Done</text>
                </svg>
              </div>
              <p className="text-xs font-mono font-semibold text-brand mt-6">Step 02</p>
              <h3 className="text-lg font-bold text-[#121316] mt-1">Connect Your Ideas</h3>
              <p className="text-sm text-ink-muted mt-2 leading-relaxed">
                Add text, connect elements, customize styles and organize your workflow.
              </p>
            </motion.div>

            {/* Step 3 */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.5, delay: 0.16, ease: REVEAL_EASE }}
              className="fc-surface-card fc-surface-card-hover group rounded-2xl p-6 flex flex-col"
            >
              <div className="h-40 rounded-xl bg-surface-secondary border border-[#121316]/[0.07] p-4 flex flex-col items-center justify-center gap-3">
                <div className="flex items-center gap-2">
                  {['PNG', 'SVG', 'PDF', 'JSON'].map((fmt) => (
                    <span
                      key={fmt}
                      className="px-2.5 py-1.5 rounded-lg bg-white border border-[#121316]/9 shadow-xs text-xs font-mono font-semibold text-[#121316] group-hover:border-brand/30 transition-colors"
                    >
                      .{fmt.toLowerCase()}
                    </span>
                  ))}
                </div>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#ECFDF5] border border-[#059669]/15 text-[11px] font-medium text-[#059669]">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#059669]" />
                  Autosaved locally in IndexedDB
                </span>
              </div>
              <p className="text-xs font-mono font-semibold text-brand mt-6">Step 03</p>
              <h3 className="text-lg font-bold text-[#121316] mt-1">Save and Export</h3>
              <p className="text-sm text-ink-muted mt-2 leading-relaxed">
                Save your diagram locally and download it in your preferred format.
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* G. PRODUCT SHOWCASE SECTION */}
      <section className="py-20 sm:py-28 bg-surface-secondary border-b border-[#121316]/8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.5, ease: REVEAL_EASE }}
            className="max-w-2xl mb-10"
          >
            <h2 className="text-3xl sm:text-4xl font-bold text-[#121316] tracking-[-0.03em] text-balance">
              Your Entire Diagramming Workspace, One Screen.
            </h2>
            <p className="mt-3 text-base text-ink-muted leading-relaxed">
              Everything you need to create and refine diagrams, organized into one intuitive
              editor.
            </p>
          </motion.div>

          <ProductShowcasePreview />
        </div>
      </section>

      {/* H. TEMPLATES SECTION */}
      <section className="py-20 sm:py-28 bg-surface-section border-b border-[#121316]/8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.5, ease: REVEAL_EASE }}
              className="max-w-2xl"
            >
              <h2 className="text-3xl sm:text-4xl font-bold text-[#121316] tracking-[-0.03em] text-balance">
                Start With a Structure. Make It Your Own.
              </h2>
              <p className="mt-3 text-base text-ink-muted leading-relaxed">
                Click any template to create a fully editable copy in your local workspace.
              </p>
            </motion.div>
            <Link
              to="/templates"
              className="group inline-flex items-center gap-1.5 text-sm font-semibold text-brand hover:text-brand-hover whitespace-nowrap"
            >
              View all {DIAGRAM_TEMPLATES.length} templates
              <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" />
            </Link>
          </div>

          {/* Interactive Category Filter Controls */}
          <div className="mt-8 flex flex-wrap gap-1.5">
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
                  layoutId="home-tpl-cat"
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  className="absolute inset-0 rounded-full bg-[#121316] shadow-xs"
                />
              )}
              <span className="relative z-10">Featured</span>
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
                    layoutId="home-tpl-cat"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-full bg-[#121316] shadow-xs"
                  />
                )}
                <span className="relative z-10">{category}</span>
              </button>
            ))}
          </div>

          {/* Template Cards with Real Diagram Previews */}
          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {visibleTemplates.map((tpl, idx) => (
              <motion.article
                key={tpl.id}
                layout
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: idx * 0.04, ease: REVEAL_EASE }}
                className="fc-surface-card fc-surface-card-hover group rounded-2xl overflow-hidden flex flex-col"
              >
                <div className="border-b border-[#121316]/8 overflow-hidden bg-surface-secondary">
                  <DiagramThumbnail
                    nodes={tpl.nodes}
                    edges={tpl.edges}
                    className="w-full h-44 transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                  />
                </div>
                <div className="p-5 flex flex-col flex-1">
                  <p className="text-[11px] font-mono font-medium text-ink-muted tabular-nums">
                    {tpl.category} · {tpl.nodes.length} shapes
                  </p>
                  <h3 className="text-base font-bold text-[#121316] mt-1.5 group-hover:text-brand transition-colors">
                    {tpl.title}
                  </h3>
                  <p className="text-sm text-ink-muted mt-1.5 leading-relaxed flex-1">
                    {tpl.description}
                  </p>
                  <button
                    type="button"
                    disabled={openingTpl === tpl.id}
                    onClick={() => void handleOpenTemplate(tpl.id)}
                    className="mt-4 w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-[#121316] bg-surface-section border border-[#121316]/6 group-hover:bg-[#121316] group-hover:text-white rounded-xl transition-all duration-200"
                  >
                    {openingTpl === tpl.id ? 'Creating editable copy...' : 'Use Template'}
                    <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
                  </button>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      {/* I. WHY FLOWCRAFT SECTION */}
      <section className="py-20 sm:py-28 bg-surface-secondary border-b border-[#121316]/8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.5, ease: REVEAL_EASE }}
            className="max-w-2xl"
          >
            <h2 className="text-3xl sm:text-4xl font-bold text-[#121316] tracking-[-0.03em] text-balance">
              Designed for the Way You Think.
            </h2>
          </motion.div>

          <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-6">
            {WHY_FLOWCRAFT.map((item, idx) => (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.18 }}
                transition={{ duration: 0.45, delay: idx * 0.06, ease: REVEAL_EASE }}
                className="fc-surface-card fc-surface-card-hover p-8 rounded-2xl"
              >
                <p className="text-xs font-mono font-semibold text-brand">
                  0{idx + 1}
                </p>
                <h3 className="text-lg font-bold text-[#121316] mt-2.5">{item.title}</h3>
                <p className="text-sm text-ink-muted mt-2 leading-relaxed">{item.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* J. FAQ SECTION */}
      <section
        id="faq"
        className="py-20 sm:py-28 bg-surface-section border-b border-[#121316]/8 scroll-mt-16"
      >
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.5, ease: REVEAL_EASE }}
          >
            <h2 className="text-3xl sm:text-4xl font-bold text-[#121316] tracking-[-0.03em] text-balance">
              Frequently Asked Questions
            </h2>
            <p className="mt-3 text-base text-ink-muted">
              Clear answers on local storage, exports, customization, and browser compatibility.
            </p>
          </motion.div>
          <div className="mt-10 fc-surface-card rounded-2xl px-6 sm:px-8 py-2">
            <FaqAccordion />
          </div>
        </div>
      </section>

      {/* K. FINAL CALL TO ACTION */}
      <section className="py-20 sm:py-28 bg-surface-secondary">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.55, ease: REVEAL_EASE }}
            className="fc-obsidian-frame relative overflow-hidden rounded-3xl px-6 py-16 sm:px-14 sm:py-20 text-center"
          >
            <div
              className="pointer-events-none absolute -top-28 left-1/2 -translate-x-1/2 w-[560px] h-[280px] rounded-full bg-[radial-gradient(circle_at_center,rgba(92,107,255,0.32)_0%,transparent_70%)] blur-2xl"
              aria-hidden="true"
            />
            <div className="relative z-10">
              <h2 className="text-3xl sm:text-4xl font-bold text-white tracking-[-0.03em] text-balance">
                Your Next Great Idea Starts With a Flowchart.
              </h2>
              <p className="mt-4 text-base sm:text-lg text-[#A7ACB8] max-w-xl mx-auto">
                Bring clarity to your processes. Start creating professional diagrams today.
              </p>
              <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                <Link
                  to="/editor"
                  className="fc-btn-accent inline-flex items-center gap-2 px-6 py-3.5 text-sm font-semibold rounded-full"
                >
                  Create Your First Flowchart
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/dashboard"
                  className="inline-flex items-center gap-2 px-6 py-3.5 text-sm font-semibold text-white bg-white/8 border border-white/[0.14] hover:bg-white/[0.14] rounded-full transition-colors"
                >
                  Open Local Workspace
                </Link>
              </div>
              <p className="mt-5 text-xs text-[#8E93A2]">
                Free to use. No installation required.
              </p>
            </div>
          </motion.div>
        </div>
      </section>
    </MarketingLayout>
  );
}
