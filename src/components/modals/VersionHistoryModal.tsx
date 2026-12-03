import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { History, RotateCcw, X } from 'lucide-react';
import { diagramService } from '../../services/diagramService';
import type { DiagramVersion } from '../../types/diagram';
import { formatRelativeDate } from '../../utils/helpers';

interface VersionHistoryModalProps {
  open: boolean;
  diagramId: string | null;
  onClose: () => void;
  onRestore: (version: DiagramVersion) => void;
}

export function VersionHistoryModal({
  open,
  diagramId,
  onClose,
  onRestore,
}: VersionHistoryModalProps) {
  const [versions, setVersions] = useState<DiagramVersion[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open || !diagramId) return;
    setLoading(true);
    diagramService
      .getVersions(diagramId)
      .then(setVersions)
      .finally(() => setLoading(false));
  }, [open, diagramId]);

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-75 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Local version history"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#121316]/40 backdrop-blur-xs"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
            className="relative z-10 w-full max-w-lg bg-white border border-[#121316]/10 rounded-2xl shadow-[0_28px_72px_-16px_rgba(18,19,22,0.32)] overflow-hidden"
          >
            <div className="px-6 py-4 border-b border-[#121316]/8 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span className="w-8 h-8 rounded-lg bg-brand-soft text-brand flex items-center justify-center">
                  <History className="w-4 h-4" />
                </span>
                <div>
                  <h2 className="text-base font-bold text-[#121316]">Local Version History</h2>
                  <p className="text-xs text-ink-muted">
                    Checkpoints saved locally in your browser’s IndexedDB
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 text-ink-muted hover:text-[#121316] rounded-lg hover:bg-surface-section"
                aria-label="Close version history"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 max-h-[60vh] overflow-y-auto">
              {loading ? (
                <p className="text-sm text-ink-muted text-center py-8">Loading snapshots...</p>
              ) : versions.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-sm font-semibold text-[#121316]">No checkpoints yet</p>
                  <p className="text-xs text-ink-muted mt-1">
                    Press Ctrl+S or choose “Save Version Checkpoint” from the toolbar menu to record a snapshot.
                  </p>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {versions.map((ver) => (
                    <div
                      key={ver.id}
                      className="p-3.5 rounded-xl border border-[#121316]/8 bg-surface-secondary flex items-center justify-between gap-4 hover:border-[#121316]/25 transition-colors"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#121316] truncate">
                          {ver.note || `Revision ${ver.version}`}
                        </p>
                        <p className="text-xs text-ink-muted tabular-nums mt-0.5">
                          {formatRelativeDate(ver.savedAt)} · {ver.nodes.length} shapes ·{' '}
                          {ver.edges.length} connectors
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          onRestore(ver);
                          onClose();
                        }}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-brand bg-brand-soft hover:bg-brand hover:text-white rounded-full transition-colors whitespace-nowrap shrink-0"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        Restore
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
