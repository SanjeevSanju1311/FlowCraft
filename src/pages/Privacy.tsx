import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { HardDrive, ShieldCheck, Lock } from 'lucide-react';
import { MarketingLayout } from '../components/layout/MarketingLayout';

const REVEAL_EASE = [0.22, 1, 0.36, 1] as const;

export default function Privacy() {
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
          className="relative max-w-3xl mx-auto px-4 sm:px-6 lg:px-8"
        >
          <h1 className="text-3xl sm:text-5xl font-extrabold text-[#121316] tracking-[-0.03em]">
            Privacy & Local Data Policy
          </h1>
          <p className="mt-3.5 text-base sm:text-lg text-ink-muted leading-relaxed">
            FlowCraft is architected as a strictly local-first browser application. Your diagrams,
            folders, and assistant queries stay on your device.
          </p>
        </motion.div>
      </section>

      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-10 text-sm text-[#3C404D] leading-relaxed">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="fc-surface-card fc-surface-card-hover p-5 rounded-2xl">
            <span className="w-9 h-9 rounded-xl bg-brand-soft border border-brand/15 text-brand flex items-center justify-center">
              <HardDrive className="w-4 h-4" />
            </span>
            <h2 className="text-sm font-bold text-[#121316] mt-3.5">Browser Storage Only</h2>
            <p className="text-xs text-ink-muted mt-1.5 leading-relaxed">
              Diagrams and snapshots live exclusively in IndexedDB and localStorage on your device.
            </p>
          </div>
          <div className="fc-surface-card fc-surface-card-hover p-5 rounded-2xl">
            <span className="w-9 h-9 rounded-xl bg-[#ECFDF5] border border-[#059669]/15 text-[#059669] flex items-center justify-center">
              <ShieldCheck className="w-4 h-4" />
            </span>
            <h2 className="text-sm font-bold text-[#121316] mt-3.5">Zero Cloud Sync</h2>
            <p className="text-xs text-ink-muted mt-1.5 leading-relaxed">
              No accounts, no remote databases, and no background telemetry transmission.
            </p>
          </div>
          <div className="fc-surface-card fc-surface-card-hover p-5 rounded-2xl">
            <span className="w-9 h-9 rounded-xl bg-brand-soft border border-brand/15 text-brand flex items-center justify-center">
              <Lock className="w-4 h-4" />
            </span>
            <h2 className="text-sm font-bold text-[#121316] mt-3.5">Private Local Assistant</h2>
            <p className="text-xs text-ink-muted mt-1.5 leading-relaxed">
              The built-in AI Assistant runs locally on an embedded dataset with zero external API keys.
            </p>
          </div>
        </div>

        <section className="space-y-3">
          <h2 className="text-xl font-bold text-[#121316]">1. Where Your Diagrams Are Stored</h2>
          <p>
            Every flowchart you create, edit, duplicate, or import in FlowCraft is stored directly
            inside your browser’s local <strong className="text-[#121316]">IndexedDB</strong> database (using Dexie.js).
            Lightweight interface preferences such as dashboard sort order and view mode are stored
            in your browser’s <strong className="text-[#121316]">localStorage</strong>.
          </p>
          <p>
            Because FlowCraft operates without a remote backend server, your diagrams are{' '}
            <strong className="text-[#121316]">not automatically synchronized across different devices or browsers</strong>.
            Clearing your browser’s site data or using private/incognito browsing sessions will
            remove locally saved diagrams.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-bold text-[#121316]">2. Backups & Data Portability</h2>
          <p>
            You retain full ownership and portability of your work at all times. You can export
            individual diagrams as PNG, JPEG, SVG, PDF, or FlowCraft JSON from the Editor, or export
            your entire workspace in a single JSON backup file from your{' '}
            <Link to="/dashboard" className="text-brand font-semibold hover:underline">
              Local Workspace Dashboard
            </Link>
            .
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-bold text-[#121316]">3. Local AI Assistant Privacy</h2>
          <p>
            FlowCraft’s built-in AI Assistant performs all graph auditing, software pattern lookup,
            and text-to-flowchart parsing completely inside your browser’s memory using an embedded
            project and software engineering dataset. It does not require API keys and never sends
            your prompts or diagram contents to external model providers.
          </p>
        </section>

        <section id="terms" className="pt-8 border-t border-[#121316]/8 space-y-3 scroll-mt-24">
          <h2 className="text-xl font-bold text-[#121316]">Terms of Use</h2>
          <p>
            FlowCraft is provided free to use for personal, academic, and commercial diagramming.
            All diagrams and exported files you author remain your intellectual property. Because
            persistence relies on your local browser storage, we strongly recommend periodically
            downloading JSON backups for mission-critical diagrams.
          </p>
        </section>
      </div>
    </MarketingLayout>
  );
}
