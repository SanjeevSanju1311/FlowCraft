import { toJpeg, toPng, toSvg } from 'html-to-image';
import { getNodesBounds } from '@xyflow/react';
import { jsPDF } from 'jspdf';
import type {
  CanvasBackgroundConfig,
  Diagram,
  FlowNode,
  StoredImageAsset,
} from '../types/diagram';
import { downloadBlob, downloadDataUrl, sanitizeFilename } from '../utils/helpers';
import { db } from './database';
import { DEFAULT_BACKGROUND_CONFIG } from './diagramService';

export type ExportFormat = 'png' | 'jpeg' | 'svg' | 'pdf' | 'json';

export interface ExportOptions {
  format: ExportFormat;
  transparentBackground?: boolean;
  scale?: number;
  filename?: string;
}

function getExportDimensions(nodes: FlowNode[]) {
  if (nodes.length === 0) {
    return {
      width: 1200,
      height: 800,
      transform: 'translate(0px, 0px) scale(1)',
    };
  }
  const bounds = getNodesBounds(nodes);
  const marginX = 110;
  const marginY = 135;
  const width = Math.max(600, Math.ceil(bounds.width + marginX * 2));
  const height = Math.max(500, Math.ceil(bounds.height + marginY * 2));

  // Keep exact top/bottom and side margins around the full diagram bounds
  const offsetX = Math.round((width - bounds.width) / 2 - bounds.x);
  const offsetY = Math.round((height - bounds.height) / 2 - bounds.y);

  return {
    width,
    height,
    transform: `translate(${offsetX}px, ${offsetY}px) scale(1)`,
  };
}

function getViewportElement(): HTMLElement | null {
  return document.querySelector('.react-flow__viewport') as HTMLElement | null;
}

function loadHtmlImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}

async function resolveBackgroundImageSrc(
  bg: CanvasBackgroundConfig
): Promise<string | undefined> {
  if (bg.imageSrc) return bg.imageSrc;
  if (bg.imageId) {
    const asset = await db.images.get(bg.imageId);
    return asset?.dataUrl;
  }
  return undefined;
}

async function renderBackgroundToCanvas(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  diagram: Diagram
) {
  const bg: CanvasBackgroundConfig = {
    ...DEFAULT_BACKGROUND_CONFIG,
    ...(diagram.canvasSettings?.backgroundConfig || {}),
  };

  if (!bg.visible) {
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, width, height);
    return;
  }

  if (bg.mode === 'solid') {
    ctx.fillStyle = bg.solidColor || diagram.canvasSettings?.canvasBackground || '#FFFFFF';
    ctx.fillRect(0, 0, width, height);
    return;
  }

  if (bg.mode === 'gradient') {
    const stops = [...bg.gradientStops].sort((a, b) => a.position - b.position);
    let grad: CanvasGradient;
    if (bg.gradientType === 'radial') {
      const cx = width / 2;
      const cy = height / 2;
      const r = Math.hypot(width, height) / 2;
      grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
    } else {
      const rad = ((bg.gradientAngle - 90) * Math.PI) / 180;
      const halfDiag = Math.hypot(width, height) / 2;
      const cx = width / 2;
      const cy = height / 2;
      grad = ctx.createLinearGradient(
        cx - Math.cos(rad) * halfDiag,
        cy - Math.sin(rad) * halfDiag,
        cx + Math.cos(rad) * halfDiag,
        cy + Math.sin(rad) * halfDiag
      );
    }
    stops.forEach((s) => {
      grad.addColorStop(Math.max(0, Math.min(1, s.position / 100)), s.color);
    });
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);
    return;
  }

  if (bg.mode === 'pattern') {
    ctx.fillStyle = bg.patternBackgroundColor || '#F8FAFC';
    ctx.fillRect(0, 0, width, height);

    const spacing = Math.max(10, bg.patternSpacing || 20);
    ctx.save();
    ctx.globalAlpha = Math.max(0.05, Math.min(1, bg.patternOpacity ?? 0.9));
    ctx.fillStyle = bg.patternColor || '#CBD5E1';
    ctx.strokeStyle = bg.patternColor || '#CBD5E1';
    ctx.lineWidth = 1;

    if (bg.patternType === 'dots') {
      for (let x = spacing / 2; x < width; x += spacing) {
        for (let y = spacing / 2; y < height; y += spacing) {
          ctx.beginPath();
          ctx.arc(x, y, 1.35, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    } else {
      if (bg.patternType === 'grid' || bg.patternType === 'vertical') {
        for (let x = 0; x < width; x += spacing) {
          ctx.beginPath();
          ctx.moveTo(x + 0.5, 0);
          ctx.lineTo(x + 0.5, height);
          ctx.stroke();
        }
      }
      if (bg.patternType === 'grid' || bg.patternType === 'horizontal') {
        for (let y = 0; y < height; y += spacing) {
          ctx.beginPath();
          ctx.moveTo(0, y + 0.5);
          ctx.lineTo(width, y + 0.5);
          ctx.stroke();
        }
      }
    }
    ctx.restore();
    return;
  }

  if (bg.mode === 'image') {
    ctx.fillStyle = bg.solidColor || '#FFFFFF';
    ctx.fillRect(0, 0, width, height);
    const src = await resolveBackgroundImageSrc(bg);
    if (!src) return;
    try {
      const img = await loadHtmlImage(src);
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, bg.imageOpacity ?? 1));

      let drawW = img.naturalWidth || width;
      let drawH = img.naturalHeight || height;
      const scaleFactor = (bg.imageScale ?? 100) / 100;

      if (bg.imageFit === 'cover') {
        const ratio = Math.max(width / drawW, height / drawH);
        drawW = drawW * ratio * scaleFactor;
        drawH = drawH * ratio * scaleFactor;
      } else if (bg.imageFit === 'contain') {
        const ratio = Math.min(width / drawW, height / drawH);
        drawW = drawW * ratio * scaleFactor;
        drawH = drawH * ratio * scaleFactor;
      } else if (bg.imageFit === 'stretch') {
        drawW = width;
        drawH = height;
      } else {
        drawW = drawW * scaleFactor;
        drawH = drawH * scaleFactor;
      }

      const posX = ((bg.imagePositionX ?? 50) / 100) * (width - drawW);
      const posY = ((bg.imagePositionY ?? 50) / 100) * (height - drawH);

      if (bg.imageRepeat === 'no-repeat') {
        ctx.drawImage(img, posX, posY, drawW, drawH);
      } else {
        const startX =
          bg.imageRepeat === 'repeat' || bg.imageRepeat === 'repeat-x'
            ? ((posX % drawW) + drawW) % drawW - drawW
            : posX;
        const endX =
          bg.imageRepeat === 'repeat' || bg.imageRepeat === 'repeat-x' ? width : posX + drawW;
        const startY =
          bg.imageRepeat === 'repeat' || bg.imageRepeat === 'repeat-y'
            ? ((posY % drawH) + drawH) % drawH - drawH
            : posY;
        const endY =
          bg.imageRepeat === 'repeat' || bg.imageRepeat === 'repeat-y' ? height : posY + drawH;

        for (let y = startY; y < endY; y += drawH) {
          for (let x = startX; x < endX; x += drawW) {
            ctx.drawImage(img, x, y, drawW, drawH);
          }
        }
      }

      ctx.restore();
    } catch {
      // Ignore failed background image decode during export
    }
  }
}

async function compositeDiagramWithBackground(
  foregroundDataUrl: string,
  width: number,
  height: number,
  scale: number,
  diagram: Diagram,
  mimeType: 'image/png' | 'image/jpeg'
): Promise<string> {
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  const ctx = canvas.getContext('2d');
  if (!ctx) return foregroundDataUrl;

  ctx.save();
  ctx.scale(scale, scale);
  await renderBackgroundToCanvas(ctx, width, height, diagram);
  ctx.restore();

  const fgImg = await loadHtmlImage(foregroundDataUrl);
  ctx.drawImage(fgImg, 0, 0, canvas.width, canvas.height);

  return mimeType === 'image/jpeg'
    ? canvas.toDataURL('image/jpeg', 0.95)
    : canvas.toDataURL('image/png');
}

async function collectReferencedImages(diagrams: Diagram[]): Promise<StoredImageAsset[]> {
  const ids = new Set<string>();
  for (const d of diagrams) {
    for (const node of d.nodes || []) {
      if (node.data?.imageId) ids.add(node.data.imageId);
    }
    if (d.canvasSettings?.backgroundConfig?.imageId) {
      ids.add(d.canvasSettings.backgroundConfig.imageId);
    }
  }
  if (ids.size === 0) return [];
  const all = await db.images.bulkGet(Array.from(ids));
  return all.filter((item): item is StoredImageAsset => Boolean(item));
}

export const exportService = {
  async exportJson(diagram: Diagram, customFilename?: string): Promise<void> {
    const images = await collectReferencedImages([diagram]);
    const payload = {
      format: 'flowcraft-diagram',
      schemaVersion: 2,
      exportedAt: new Date().toISOString(),
      title: diagram.title,
      nodes: diagram.nodes,
      edges: diagram.edges,
      viewport: diagram.viewport,
      canvasSettings: diagram.canvasSettings,
      images,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const name = sanitizeFilename(customFilename || diagram.title);
    downloadBlob(blob, `${name}.flowcraft.json`);
  },

  async exportWorkspaceBackup(diagrams: Diagram[]): Promise<void> {
    const images = await collectReferencedImages(diagrams);
    const payload = {
      format: 'flowcraft-backup',
      schemaVersion: 2,
      exportedAt: new Date().toISOString(),
      diagrams: diagrams.map((d) => ({
        title: d.title,
        nodes: d.nodes,
        edges: d.edges,
        viewport: d.viewport,
        canvasSettings: d.canvasSettings,
      })),
      images,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const dateStamp = new Date().toISOString().slice(0, 10);
    downloadBlob(blob, `flowcraft-workspace-backup-${dateStamp}.json`);
  },

  async exportCanvas(diagram: Diagram, options: ExportOptions): Promise<void> {
    const name = sanitizeFilename(options.filename || diagram.title);

    if (options.format === 'json') {
      await this.exportJson(diagram, name);
      return;
    }

    const viewportEl = getViewportElement();
    if (!viewportEl) {
      throw new Error('Could not locate diagram canvas viewport for export.');
    }

    const { width, height, transform } = getExportDimensions(diagram.nodes);
    const scale = options.scale || 2;
    const isTransparent =
      (options.format === 'png' || options.format === 'svg') &&
      Boolean(options.transparentBackground);

    const commonConfig = {
      backgroundColor: undefined as string | undefined,
      width,
      height,
      pixelRatio: scale,
      cacheBust: true,
      style: {
        width: `${width}px`,
        height: `${height}px`,
        transform,
      },
      filter: (node: HTMLElement) => {
        if (!node || !node.classList) return true;
        return (
          !node.classList.contains('react-flow__minimap') &&
          !node.classList.contains('react-flow__controls') &&
          !node.classList.contains('react-flow__panel') &&
          !node.classList.contains('react-flow__resize-control') &&
          !node.classList.contains('react-flow__handle') &&
          !node.classList.contains('fc-edge-align-grip') &&
          !node.classList.contains('fc-selection-ring')
        );
      },
    };

    if (options.format === 'png') {
      const fgDataUrl = await toPng(viewportEl, commonConfig);
      if (isTransparent) {
        downloadDataUrl(fgDataUrl, `${name}.png`);
        return;
      }
      const composed = await compositeDiagramWithBackground(
        fgDataUrl,
        width,
        height,
        scale,
        diagram,
        'image/png'
      );
      downloadDataUrl(composed, `${name}.png`);
      return;
    }

    if (options.format === 'jpeg') {
      const fgDataUrl = await toPng(viewportEl, commonConfig);
      const composed = await compositeDiagramWithBackground(
        fgDataUrl,
        width,
        height,
        scale,
        diagram,
        'image/jpeg'
      );
      downloadDataUrl(composed, `${name}.jpg`);
      return;
    }

    if (options.format === 'svg') {
      const bg = diagram.canvasSettings?.backgroundConfig;
      const svgBg = isTransparent
        ? undefined
        : bg?.visible === false
        ? '#FFFFFF'
        : bg?.mode === 'pattern'
        ? bg.patternBackgroundColor
        : bg?.mode === 'solid'
        ? bg.solidColor
        : bg?.mode === 'gradient'
        ? bg.gradientStops[0]?.color || '#FFFFFF'
        : diagram.canvasSettings?.canvasBackground || '#FFFFFF';

      const dataUrl = await toSvg(viewportEl, {
        ...commonConfig,
        backgroundColor: svgBg,
      });
      downloadDataUrl(dataUrl, `${name}.svg`);
      return;
    }

    if (options.format === 'pdf') {
      const fgDataUrl = await toPng(viewportEl, commonConfig);
      const composed = await compositeDiagramWithBackground(
        fgDataUrl,
        width,
        height,
        scale,
        diagram,
        'image/png'
      );
      const orientation = width >= height ? 'landscape' : 'portrait';
      const pdf = new jsPDF({
        orientation,
        unit: 'pt',
        format: 'a4',
      });

      const pageW = pdf.internal.pageSize.getWidth();
      const pageH = pdf.internal.pageSize.getHeight();
      const margin = 36;
      const availW = pageW - margin * 2;
      const availH = pageH - margin * 2 - 28;
      const ratio = Math.min(availW / width, availH / height);
      const renderW = width * ratio;
      const renderH = height * ratio;
      const offsetX = (pageW - renderW) / 2;
      const offsetY = margin + 24 + (availH - renderH) / 2;

      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(13);
      pdf.setTextColor(17, 24, 39);
      pdf.text(diagram.title, margin, margin + 8);

      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(9);
      pdf.setTextColor(100, 116, 139);
      pdf.text(
        `Exported from FlowCraft · ${new Date().toLocaleDateString()}`,
        pageW - margin,
        margin + 8,
        { align: 'right' }
      );

      pdf.addImage(composed, 'PNG', offsetX, offsetY, renderW, renderH);
      pdf.save(`${name}.pdf`);
    }
  },
};
