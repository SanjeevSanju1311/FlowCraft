import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { Bot, Download, Keyboard, Layers, LayoutGrid, Save } from 'lucide-react';
import { MarketingLayout } from '../components/layout/MarketingLayout';
import { SHAPE_LIBRARY } from '../data/shapes';
import { ShapeSvg } from '../components/shapes/ShapeSvg';
import { useAppStore } from '../store/appStore';

const SHORTCUTS = [
  ['Ctrl / Cmd + Z', 'Undo last action'],
  ['Ctrl / Cmd + Shift + Z', 'Redo action'],
  ['Ctrl / Cmd + C / V', 'Copy and paste selected shapes'],
  ['Ctrl / Cmd + D', 'Duplicate selected shapes'],
  ['Delete / Backspace', 'Delete selected shapes or connectors'],
  ['Ctrl / Cmd + A', 'Select all shapes and edges'],
  ['Ctrl / Cmd + S', 'Save a manual local version checkpoint'],
  ['Ctrl / Cmd + Plus / Minus', 'Zoom in and out'],
  ['Ctrl / Cmd + 0', 'Fit entire diagram to viewport'],
  ['Double-click shape', 'Edit shape text inline'],
];

const REVEAL_EASE = [0.22, 1, 0.36, 1] as const;

export default function Help() {
  const setAssistantOpen = useAppStore((s) => s.setAssistantOpen);

  return (
    <MarketingLayout>
      <section className="relative overflow-hidden bg-surface-section border-b border-[#121316]/8 py-14 sm:py-20">
        <div
          className="pointer-events-none absolute inset-0 fc-studio-grid opacity-55 mask-[radial-gradient(ellipse_75%_70%_at_50%_20%,#000_35%,transparent_100%)]"
          aria-hidden="true"
        />
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: REVEAL_EASE }}
          className="relative max-w-5xl mx-auto px-4 sm:px-6 lg:px-8"
        >
          <h1 className="text-3xl sm:text-5xl font-extrabold text-[#121316] tracking-[-0.03em]">
            FlowCraft Help & Documentation
          </h1>
          <p className="mt-3.5 text-base sm:text-lg text-ink-muted max-w-2xl leading-relaxed">
            Everything you need to build, style, auto-arrange, back up, and export professional
            flowcharts directly in your browser.
          </p>
        </motion.div>
      </section>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-16">
        {/* Getting Started */}
        <section id="getting-started" className="scroll-mt-24">
          <h2 className="text-2xl sm:text-3xl font-bold text-[#121316] tracking-tight">
            Getting Started
          </h2>
          <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                icon: Layers,
                title: '1. Add & Edit Shapes',
                desc: 'Drag any of the 14 flowchart shapes from the left Shape Library onto the canvas, or click a shape to drop it in the center. Double-click any node to edit its label.',
              },
              {
                icon: LayoutGrid,
                title: '2. Connect & Arrange',
                desc: 'Hover over any shape to reveal its connection handles and drag to another shape. Decision diamonds automatically suggest Yes and No branches. Use Auto-Layout to arrange your graph cleanly.',
              },
              {
                icon: Download,
                title: '3. Save & Export',
                desc: 'Every change autosaves to IndexedDB in your browser. Export high-resolution PNG, JPEG, vector SVG, fitted PDF, or editable JSON backups anytime.',
              },
            ].map((item, idx) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={item.title}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.45, delay: idx * 0.06, ease: REVEAL_EASE }}
                  className="fc-surface-card fc-surface-card-hover p-6 rounded-2xl"
                >
                  <span className="w-10 h-10 rounded-xl bg-brand-soft border border-brand/15 text-brand flex items-center justify-center">
                    <Icon className="w-5 h-5" />
                  </span>
                  <h3 className="text-base font-bold text-[#121316] mt-4">{item.title}</h3>
                  <p className="text-sm text-ink-muted mt-2 leading-relaxed">{item.desc}</p>
                </motion.div>
              );
            })}
          </div>
        </section>

        {/* Flowchart Shapes Guide */}
        <section>
          <h2 className="text-2xl sm:text-3xl font-bold text-[#121316] tracking-tight">
            Standard Flowchart Shape Guide
          </h2>
          <p className="text-sm text-ink-muted mt-1.5">
            Reference for all 14 shapes available inside the FlowCraft editor.
          </p>
          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {SHAPE_LIBRARY.map((shape) => (
              <div
                key={shape.type}
                className="fc-surface-card fc-surface-card-hover p-4 rounded-2xl flex items-start gap-3.5"
              >
                <div className="w-14 h-10 shrink-0 flex items-center justify-center">
                  <ShapeSvg
                    shape={shape.type}
                    fillColor={shape.defaultStyle.fillColor || '#FFFFFF'}
                    borderColor={shape.defaultStyle.borderColor || '#334155'}
                    borderWidth={1.8}
                    borderRadius={shape.defaultStyle.borderRadius ?? 6}
                  />
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm font-bold text-[#121316]">{shape.name}</h3>
                  <p className="text-xs text-ink-muted mt-1 leading-relaxed">
                    {shape.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Keyboard Shortcuts */}
        <section>
          <div className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-xl bg-brand-soft border border-brand/15 text-brand flex items-center justify-center">
              <Keyboard className="w-4 h-4" />
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#121316] tracking-tight">
              Keyboard Shortcuts
            </h2>
          </div>
          <div className="fc-surface-card mt-5 rounded-2xl divide-y divide-[#121316]/[0.07] overflow-hidden">
            {SHORTCUTS.map(([keys, desc]) => (
              <div
                key={keys}
                className="px-5 py-3.5 flex items-center justify-between gap-4 text-sm hover:bg-surface-secondary transition-colors"
              >
                <span className="text-[#3C404D]">{desc}</span>
                <kbd className="font-mono text-xs text-[#121316] bg-surface-section border border-[#121316]/10 rounded-md px-2.5 py-1 whitespace-nowrap shadow-[inset_0_-1px_0_rgba(18,19,22,0.08)]">
                  {keys}
                </kbd>
              </div>
            ))}
          </div>
        </section>

        {/* Local Storage & On-Device Assistant */}
        <section id="support" className="scroll-mt-24 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="fc-surface-card p-6 rounded-2xl">
            <span className="w-10 h-10 rounded-xl bg-brand-soft border border-brand/15 text-brand flex items-center justify-center">
              <Save className="w-5 h-5" />
            </span>
            <h3 className="text-base font-bold text-[#121316] mt-4">
              Local Storage & Portability
            </h3>
            <p className="text-sm text-ink-muted mt-2 leading-relaxed">
              Diagrams are stored locally in your browser’s IndexedDB database and are not synced to
              external servers. To move work to another computer or browser, click{' '}
              <strong className="text-[#121316]">Backup All</strong> on your{' '}
              <Link to="/dashboard" className="text-brand font-semibold hover:underline">
                Workspace Dashboard
              </Link>{' '}
              and import the JSON file on the destination browser.
            </p>
          </div>

          <div className="fc-surface-card p-6 rounded-2xl">
            <span className="w-10 h-10 rounded-xl bg-brand-soft border border-brand/15 text-brand flex items-center justify-center">
              <Bot className="w-5 h-5" />
            </span>
            <h3 className="text-base font-bold text-[#121316] mt-4">
              FlowCraft AI Assistant
            </h3>
            <p className="text-sm text-ink-muted mt-2 leading-relaxed">
              Need instant help understanding a flowchart pattern, generating a software workflow,
              or auditing your current diagram? Launch FlowCraft’s AI Assistant right inside your
              workspace.
            </p>
            <button
              type="button"
              onClick={() => setAssistantOpen(true)}
              className="fc-btn-primary mt-4 inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-full"
            >
              <Bot className="w-3.5 h-3.5" />
              Open AI Assistant
            </button>
          </div>
        </section>
      </div>
    </MarketingLayout>
  );
}
