import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Download, FileCode, FileImage, FileJson, FileText, Loader2, X } from 'lucide-react';
import { exportService, type ExportFormat } from '../../services/exportService';
import type { Diagram } from '../../types/diagram';
import { useAppStore } from '../../store/appStore';

interface ExportModalProps {
  open: boolean;
  onClose: () => void;
  diagram: Diagram | null;
}

const FORMATS: Array<{
  id: ExportFormat;
  label: string;
  desc: string;
  icon: typeof FileImage;
}> = [
  {
    id: 'png',
    label: 'PNG Image',
    desc: 'High-resolution raster export with transparent or white background.',
    icon: FileImage,
  },
  {
    id: 'jpeg',
    label: 'JPEG Image',
    desc: 'Compressed image on a clean white background for quick sharing.',
    icon: FileImage,
  },
  {
    id: 'svg',
    label: 'SVG Vector',
    desc: 'Crisp resolution-independent vector diagram for docs and web.',
    icon: FileCode,
  },
  {
    id: 'pdf',
    label: 'PDF Document',
    desc: 'Auto-fitted printable A4 sheet with diagram title header.',
    icon: FileText,
  },
  {
    id: 'json',
    label: 'FlowCraft JSON',
    desc: 'Full editable backup including nodes, edges, styles, and layout.',
    icon: FileJson,
  },
];

export function ExportModal({ open, onClose, diagram }: ExportModalProps) {
  const [format, setFormat] = useState<ExportFormat>('png');
  const [transparentBg, setTransparentBg] = useState(false);
  const [scale, setScale] = useState(2);
  const [exporting, setExporting] = useState(false);
  const addToast = useAppStore((s) => s.addToast);

  const handleExport = async () => {
    if (!diagram) return;
    setExporting(true);
    try {
      await exportService.exportCanvas(diagram, {
        format,
        transparentBackground: transparentBg,
        scale,
        filename: diagram.title,
      });
      addToast({
        type: 'success',
        title: `Exported as ${format.toUpperCase()}`,
        description: `Downloaded "${diagram.title}" to your device.`,
      });
      onClose();
    } catch (err) {
      addToast({
        type: 'error',
        title: 'Export failed',
        description:
          err instanceof Error ? err.message : 'Unable to export the diagram right now.',
      });
    } finally {
      setExporting(false);
    }
  };

  return (
    <AnimatePresence>
      {open && diagram && (
        <div
          className="fixed inset-0 z-75 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Export diagram"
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
              <div>
                <h2 className="text-base font-bold text-[#121316]">Export Flowchart</h2>
                <p className="text-xs text-ink-muted mt-0.5 truncate max-w-[340px]">
                  {diagram.title} · {diagram.nodes.length} shapes
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 text-ink-muted hover:text-[#121316] rounded-lg hover:bg-surface-section"
                aria-label="Close export modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div className="space-y-2">
                {FORMATS.map((item) => {
                  const Icon = item.icon;
                  const active = format === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setFormat(item.id)}
                      className={`w-full flex items-start gap-3.5 p-3 rounded-xl border text-left transition-all ${
                        active
                          ? 'border-brand/50 bg-brand-soft/55 shadow-xs'
                          : 'border-[#121316]/8 hover:border-[#121316]/25 bg-white'
                      }`}
                    >
                      <div
                        className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                          active
                            ? 'bg-brand text-white'
                            : 'bg-surface-section text-[#3C404D]'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#121316]">{item.label}</p>
                        <p className="text-xs text-ink-muted mt-0.5">{item.desc}</p>
                      </div>
                    </button>
                  );
                })}
              </div>

              {(format === 'png' || format === 'svg') && (
                <label className="flex items-center justify-between pt-2 border-t border-[#121316]/8 text-xs cursor-pointer">
                  <span className="font-medium text-[#121316]">Transparent background</span>
                  <input
                    type="checkbox"
                    checked={transparentBg}
                    onChange={(e) => setTransparentBg(e.target.checked)}
                    className="accent-brand w-4 h-4"
                  />
                </label>
              )}

              {(format === 'png' || format === 'jpeg' || format === 'pdf') && (
                <div className="flex items-center justify-between pt-2 border-t border-[#121316]/8 text-xs">
                  <span className="font-medium text-[#121316]">Resolution quality</span>
                  <div className="flex items-center gap-1 p-1 bg-[#EAE8E1] rounded-xl">
                    {[1, 2, 3].map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => setScale(s)}
                        className={`px-2.5 py-1 rounded-lg font-mono font-semibold transition-all ${
                          scale === s
                            ? 'bg-white text-[#121316] shadow-xs'
                            : 'text-ink-muted hover:text-[#121316]'
                        }`}
                      >
                        {s}x
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="px-6 py-4 bg-surface-secondary border-t border-[#121316]/8 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs font-semibold text-[#3C404D] hover:text-[#121316] rounded-full border border-[#121316]/10 bg-white transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={exporting}
                onClick={() => void handleExport()}
                className="fc-btn-primary inline-flex items-center gap-2 px-5 py-2 text-xs font-semibold disabled:opacity-60 rounded-full"
              >
                {exporting ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Download className="w-3.5 h-3.5" />
                )}
                {exporting ? 'Exporting...' : `Download ${format.toUpperCase()}`}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
