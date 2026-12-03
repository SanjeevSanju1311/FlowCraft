import { useEffect, useState, type CSSProperties } from 'react';
import type { CanvasBackgroundConfig } from '../../types/diagram';
import { DEFAULT_BACKGROUND_CONFIG } from '../../services/diagramService';
import { imageService } from '../../services/imageService';

interface CanvasBackgroundLayerProps {
  config?: CanvasBackgroundConfig;
  fallbackColor: string;
}

export function CanvasBackgroundLayer({
  config,
  fallbackColor,
}: CanvasBackgroundLayerProps) {
  const bg: CanvasBackgroundConfig = {
    ...DEFAULT_BACKGROUND_CONFIG,
    solidColor: fallbackColor || DEFAULT_BACKGROUND_CONFIG.solidColor,
    ...(config || {}),
  };

  const [hydratedImg, setHydratedImg] = useState<string | undefined>(bg.imageSrc);

  useEffect(() => {
    if (bg.imageSrc) {
      setHydratedImg(bg.imageSrc);
      return;
    }
    if (bg.mode === 'image' && bg.imageId) {
      let active = true;
      void imageService.getImageById(bg.imageId).then((asset) => {
        if (active && asset?.dataUrl) {
          setHydratedImg(asset.dataUrl);
        }
      });
      return () => {
        active = false;
      };
    }
    setHydratedImg(undefined);
  }, [bg.mode, bg.imageId, bg.imageSrc]);

  if (!bg.visible) {
    return (
      <div
        className="pointer-events-none absolute inset-0 z-0 bg-surface"
        aria-hidden="true"
      />
    );
  }

  if (bg.mode === 'solid') {
    return (
      <div
        className="pointer-events-none absolute inset-0 z-0 transition-colors duration-200"
        style={{ backgroundColor: bg.solidColor || fallbackColor || '#F8FAFC' }}
        aria-hidden="true"
      />
    );
  }

  if (bg.mode === 'gradient') {
    const stops = [...bg.gradientStops]
      .sort((a, b) => a.position - b.position)
      .map((s) => `${s.color} ${s.position}%`)
      .join(', ');
    const backgroundImage =
      bg.gradientType === 'radial'
        ? `radial-gradient(circle at ${bg.gradientDirection || 'center'}, ${stops})`
        : `linear-gradient(${bg.gradientAngle}deg, ${stops})`;

    return (
      <div
        className="pointer-events-none absolute inset-0 z-0"
        style={{ backgroundImage }}
        aria-hidden="true"
      />
    );
  }

  if (bg.mode === 'pattern') {
    const spacing = Math.max(10, bg.patternSpacing || 20);
    const color = bg.patternColor || '#CBD5E1';
    const baseBg = bg.patternBackgroundColor || '#F8FAFC';

    let patternStyle: CSSProperties = {};
    if (bg.patternType === 'dots') {
      patternStyle = {
        backgroundImage: `radial-gradient(${color} 1.3px, transparent 1.3px)`,
        backgroundSize: `${spacing}px ${spacing}px`,
      };
    } else if (bg.patternType === 'grid') {
      patternStyle = {
        backgroundImage: `linear-gradient(to right, ${color} 1px, transparent 1px), linear-gradient(to bottom, ${color} 1px, transparent 1px)`,
        backgroundSize: `${spacing}px ${spacing}px`,
      };
    } else if (bg.patternType === 'horizontal') {
      patternStyle = {
        backgroundImage: `linear-gradient(to bottom, ${color} 1px, transparent 1px)`,
        backgroundSize: `100% ${spacing}px`,
      };
    } else if (bg.patternType === 'vertical') {
      patternStyle = {
        backgroundImage: `linear-gradient(to right, ${color} 1px, transparent 1px)`,
        backgroundSize: `${spacing}px 100%`,
      };
    }

    return (
      <div
        className="pointer-events-none absolute inset-0 z-0"
        style={{ backgroundColor: baseBg }}
        aria-hidden="true"
      >
        <div
          className="w-full h-full"
          style={{
            ...patternStyle,
            opacity: Math.max(0.05, Math.min(1, bg.patternOpacity ?? 0.9)),
          }}
        />
      </div>
    );
  }

  // Image mode
  const backgroundSize =
    bg.imageFit === 'stretch'
      ? '100% 100%'
      : bg.imageFit === 'auto'
      ? `${bg.imageScale ?? 100}%`
      : bg.imageFit === 'cover' || bg.imageFit === 'contain'
      ? bg.imageScale && bg.imageScale !== 100
        ? `${bg.imageScale}%`
        : bg.imageFit
      : 'cover';

  return (
    <div
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
      style={{ backgroundColor: bg.solidColor || '#FFFFFF' }}
      aria-hidden="true"
    >
      {hydratedImg && (
        <div
          className="w-full h-full"
          style={{
            backgroundImage: `url("${hydratedImg}")`,
            backgroundSize,
            backgroundPosition: `${bg.imagePositionX ?? 50}% ${bg.imagePositionY ?? 50}%`,
            backgroundRepeat: bg.imageRepeat || 'no-repeat',
            opacity: Math.max(0, Math.min(1, bg.imageOpacity ?? 1)),
          }}
        />
      )}
    </div>
  );
}
