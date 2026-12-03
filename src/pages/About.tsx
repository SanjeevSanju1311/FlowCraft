import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowRight, CheckCircle2, Layers, ShieldCheck, Sliders } from 'lucide-react';
import { MarketingLayout } from '../components/layout/MarketingLayout';

const AUDIENCES = [
  {
    title: 'Students & Educators',
    description:
      'Build clean algorithm, logic, and academic flowcharts with standard ISO 5807 shapes and instant PDF or PNG exports for reports.',
  },
  {
    title: 'Software Engineers',
    description:
      'Map authentication flows, state machines, API pipelines, and system logic without fighting bloated enterprise whiteboard software.',
  },
  {
    title: 'Operations & Business Teams',
    description:
      'Document onboarding, recruitment, checkout, and approval workflows into repeatable diagrams anyone on the team can read.',
  },
  {
    title: 'Product & UX Designers',
    description:
      'Prototype user journeys, decision trees, and branching edge cases directly in the browser with snap-to-grid precision.',
  },
];

const REVEAL_EASE = [0.22, 1, 0.36, 1] as const;

export default function About() {
  return (
    <MarketingLayout>
      <section className="relative overflow-hidden bg-surface-section border-b border-[#121316]/8 py-16 sm:py-24">
        <div
          className="pointer-events-none absolute inset-0 fc-studio-grid opacity-55 mask-[radial-gradient(ellipse_75%_70%_at_50%_20%,#000_35%,transparent_100%)]"
          aria-hidden="true"
        />
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: REVEAL_EASE }}
          className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8"
        >
          <h1 className="text-3xl sm:text-5xl font-extrabold text-[#121316] leading-[1.08] tracking-[-0.03em] text-balance">
            Built to Make Complex Logic Effortless to See.
          </h1>
          <p className="mt-5 text-lg text-ink-muted leading-relaxed max-w-2xl">
            FlowCraft exists because diagramming tools shouldn’t require mandatory sign-ups,
            heavy desktop installers, or cloud lock-in just to draw a clear flowchart.
          </p>
        </motion.div>
      </section>

      <section className="py-16 sm:py-24 bg-surface-secondary">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
          {/* Mission & Core Principles */}
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#121316] tracking-tight">
              Our Three Core Principles
            </h2>
            <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                {
                  icon: Layers,
                  title: 'Clarity',
                  desc: 'Organize intricate decisions and multi-step processes into structured visual flows that communicate immediately.',
                },
                {
                  icon: Sliders,
                  title: 'Control',
                  desc: 'Fine-tune every symbol, connector style, branch label, typography setting, and export format without fighting presets.',
                },
                {
                  icon: ShieldCheck,
                  title: 'Local Ownership',
                  desc: 'Your diagrams, version snapshots, and assistant queries stay inside your own browser — fast, private, and completely free.',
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
          </div>

          {/* Who It Helps */}
          <div className="pt-14 border-t border-[#121316]/8">
            <h2 className="text-2xl sm:text-3xl font-bold text-[#121316] tracking-tight">
              Who Uses FlowCraft
            </h2>
            <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-6">
              {AUDIENCES.map((item, idx) => (
                <motion.div
                  key={item.title}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.45, delay: idx * 0.05, ease: REVEAL_EASE }}
                  className="fc-surface-card fc-surface-card-hover p-6 rounded-2xl"
                >
                  <div className="flex items-center gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-brand shrink-0" />
                    <h3 className="text-base font-bold text-[#121316]">{item.title}</h3>
                  </div>
                  <p className="text-sm text-ink-muted mt-2.5 leading-relaxed">
                    {item.description}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>

          {/* CTA */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.5, ease: REVEAL_EASE }}
            className="fc-obsidian-frame rounded-3xl p-8 sm:p-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6"
          >
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-white">Ready to start mapping?</h2>
              <p className="text-sm text-[#A7ACB8] mt-1.5">
                Open the editor directly or start from one of our editable templates.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Link
                to="/templates"
                className="px-4.5 py-2.5 text-sm font-semibold text-white bg-white/8 border border-white/[0.14] hover:bg-white/[0.14] rounded-full transition-colors"
              >
                Explore Templates
              </Link>
              <Link
                to="/editor"
                className="fc-btn-accent inline-flex items-center gap-2 px-5.5 py-2.5 text-sm font-semibold rounded-full"
              >
                Open Editor
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </motion.div>
        </div>
      </section>
    </MarketingLayout>
  );
}
