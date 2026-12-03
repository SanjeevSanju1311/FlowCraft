import { AnimatePresence, motion } from 'motion/react';
import { Keyboard, X } from 'lucide-react';

interface ShortcutsModalProps {
  open: boolean;
  onClose: () => void;
}

const SHORTCUT_LIST = [
  { keys: 'Ctrl / Cmd + Z', action: 'Undo last change' },
  { keys: 'Ctrl / Cmd + Shift + Z', action: 'Redo change' },
  { keys: 'Ctrl / Cmd + C', action: 'Copy selected shapes' },
  { keys: 'Ctrl / Cmd + V', action: 'Paste copied shapes' },
  { keys: 'Ctrl / Cmd + D', action: 'Duplicate selection' },
  { keys: 'Delete / Backspace', action: 'Delete selected shapes or connectors' },
  { keys: 'Ctrl / Cmd + A', action: 'Select all elements on canvas' },
  { keys: 'Ctrl / Cmd + S', action: 'Save checkpoint immediately' },
  { keys: 'Ctrl / Cmd + Plus', action: 'Zoom in' },
  { keys: 'Ctrl / Cmd + Minus', action: 'Zoom out' },
  { keys: 'Ctrl / Cmd + 0', action: 'Fit entire diagram to screen' },
  { keys: 'Escape', action: 'Deselect all or finish text editing' },
  { keys: 'Double-Click Shape', action: 'Edit node text inline' },
];

export function ShortcutsModal({ open, onClose }: ShortcutsModalProps) {
  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-75 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Keyboard shortcuts"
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
            className="relative z-10 w-full max-w-md bg-white border border-[#121316]/10 rounded-2xl shadow-[0_28px_72px_-16px_rgba(18,19,22,0.32)] overflow-hidden"
          >
            <div className="px-6 py-4 border-b border-[#121316]/8 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span className="w-8 h-8 rounded-lg bg-brand-soft text-brand flex items-center justify-center">
                  <Keyboard className="w-4 h-4" />
                </span>
                <h2 className="text-base font-bold text-[#121316]">Keyboard Shortcuts</h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 text-ink-muted hover:text-[#121316] rounded-lg hover:bg-surface-section"
                aria-label="Close shortcuts dialog"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="px-6 py-4 max-h-[70vh] overflow-y-auto divide-y divide-[#121316]/6">
              {SHORTCUT_LIST.map((item) => (
                <div
                  key={item.keys}
                  className="py-2.5 flex items-center justify-between gap-4 text-xs"
                >
                  <span className="text-[#3C404D]">{item.action}</span>
                  <kbd className="font-mono text-[11px] font-medium text-[#121316] bg-surface-section border border-[#121316]/10 rounded-md px-2 py-0.5 whitespace-nowrap shrink-0 shadow-[inset_0_-1px_0_rgba(18,19,22,0.08)]">
                    {item.keys}
                  </kbd>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
