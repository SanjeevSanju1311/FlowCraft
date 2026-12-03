import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Crop, RotateCcw, X } from 'lucide-react';
import { imageService } from '../../services/imageService';

export interface CropRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

interface ImageCropModalProps {
  open: boolean;
  imageId?: string;
  imageSrc?: string;
  initialCrop?: CropRect;
  onApply: (crop: CropRect | undefined) => void;
  onClose: () => void;
}

const DEFAULT_CROP: CropRect = { x: 0, y: 0, width: 100, height: 100 };

export function ImageCropModal({
  open,
  imageId,
  imageSrc,
  initialCrop,
  onApply,
  onClose,
}: ImageCropModalProps) {
  const [crop, setCrop] = useState<CropRect>(initialCrop || DEFAULT_CROP);
  const [resolvedSrc, setResolvedSrc] = useState<string | undefined>(imageSrc);

  useEffect(() => {
    if (open) {
      setCrop(initialCrop || DEFAULT_CROP);
      if (imageSrc) {
        setResolvedSrc(imageSrc);
      } else if (imageId) {
        void imageService.getImageById(imageId).then((asset) => {
          if (asset?.dataUrl) setResolvedSrc(asset.dataUrl);
        });
      }
    }
  }, [open, initialCrop, imageSrc, imageId]);

  const updateField = (key: keyof CropRect, value: number) => {
    setCrop((prev) => {
      const next = { ...prev };
      if (key === 'x') {
        next.x = Math.max(0, Math.min(90, value));
        next.width = Math.min(next.width, 100 - next.x);
      } else if (key === 'y') {
        next.y = Math.max(0, Math.min(90, value));
        next.height = Math.min(next.height, 100 - next.y);
      } else if (key === 'width') {
        next.width = Math.max(10, Math.min(100 - next.x, value));
      } else if (key === 'height') {
        next.height = Math.max(10, Math.min(100 - next.y, value));
      }
      return next;
    });
  };

  return (
    <AnimatePresence>
      {open && resolvedSrc && (
        <div
          className="fixed inset-0 z-80 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Crop image"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#121316]/45 backdrop-blur-xs"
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
                  <Crop className="w-4 h-4" />
                </span>
                <div>
                  <h2 className="text-base font-bold text-[#121316]">Crop Image</h2>
                  <p className="text-xs text-ink-muted">
                    Adjust visible region percentage non-destructively
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 text-ink-muted hover:text-[#121316] rounded-lg hover:bg-surface-section"
                aria-label="Close crop modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-5">
              {/* Visual Preview with Crop Overlay */}
              <div className="relative h-56 rounded-xl bg-surface-section border border-[#121316]/8 flex items-center justify-center overflow-hidden p-4">
                <div className="relative inline-block max-h-full max-w-full">
                  <img
                    src={resolvedSrc}
                    alt="Crop preview"
                    className="max-h-48 w-auto object-contain block select-none opacity-35"
                  />
                  {/* Active Crop Window */}
                  <div
                    className="absolute inset-0 overflow-hidden pointer-events-none"
                    style={{
                      clipPath: `inset(${crop.y}% ${100 - crop.x - crop.width}% ${
                        100 - crop.y - crop.height
                      }% ${crop.x}%)`,
                    }}
                  >
                    <img
                      src={resolvedSrc}
                      alt="Cropped active area"
                      className="max-h-48 w-auto object-contain block select-none"
                    />
                  </div>
                  <div
                    className="absolute border-2 border-brand shadow-[0_0_0_1px_rgba(255,255,255,0.85)] pointer-events-none"
                    style={{
                      left: `${crop.x}%`,
                      top: `${crop.y}%`,
                      width: `${crop.width}%`,
                      height: `${crop.height}%`,
                    }}
                  />
                </div>
              </div>

              {/* Crop Controls */}
              <div className="grid grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="block text-[11px] text-ink-muted mb-1">
                    Left Offset ({crop.x}%)
                  </label>
                  <input
                    type="range"
                    min={0}
                    max={85}
                    value={crop.x}
                    onChange={(e) => updateField('x', Number(e.target.value))}
                    className="w-full"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-ink-muted mb-1">
                    Top Offset ({crop.y}%)
                  </label>
                  <input
                    type="range"
                    min={0}
                    max={85}
                    value={crop.y}
                    onChange={(e) => updateField('y', Number(e.target.value))}
                    className="w-full"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-ink-muted mb-1">
                    Crop Width ({crop.width}%)
                  </label>
                  <input
                    type="range"
                    min={15}
                    max={100 - crop.x}
                    value={crop.width}
                    onChange={(e) => updateField('width', Number(e.target.value))}
                    className="w-full"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-ink-muted mb-1">
                    Crop Height ({crop.height}%)
                  </label>
                  <input
                    type="range"
                    min={15}
                    max={100 - crop.y}
                    value={crop.height}
                    onChange={(e) => updateField('height', Number(e.target.value))}
                    className="w-full"
                  />
                </div>
              </div>
            </div>

            <div className="px-6 py-4 bg-surface-secondary border-t border-[#121316]/8 flex items-center justify-between gap-2.5">
              <button
                type="button"
                onClick={() => setCrop(DEFAULT_CROP)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-ink-muted hover:text-[#121316] rounded-full hover:bg-[#EAE8E1]/60 transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset
              </button>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 text-xs font-semibold text-[#3C404D] hover:text-[#121316] rounded-full border border-[#121316]/10 bg-white"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const isDefault =
                      crop.x === 0 && crop.y === 0 && crop.width === 100 && crop.height === 100;
                    onApply(isDefault ? undefined : crop);
                    onClose();
                  }}
                  className="fc-btn-primary px-5 py-2 text-xs font-semibold rounded-full"
                >
                  Apply Crop
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
