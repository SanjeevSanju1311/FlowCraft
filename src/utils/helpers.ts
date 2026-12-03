import { MarkerType } from '@xyflow/react';
import type { FlowEdge, FlowNode, ShapeType, EdgeConnectorType, EdgeLineStyle, EdgeArrowStyle } from '../types/diagram';
import { createDefaultNodeData, SHAPE_MAP } from '../data/shapes';

export function generateId(prefix = 'id'): string {
  const random = Math.random().toString(36).slice(2, 9);
  const time = Date.now().toString(36);
  return `${prefix}_${time}_${random}`;
}

export function formatRelativeDate(timestamp: number): string {
  const diffMs = Date.now() - timestamp;
  const diffSec = Math.floor(diffMs / 1000);
  if (diffSec < 45) return 'Just now';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDays = Math.floor(diffHr / 24);
  if (diffDays < 7) return `${diffDays}d ago`;
  return new Date(timestamp).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatShortDate(timestamp: number): string {
  return new Date(timestamp).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function createFlowNode(
  shape: ShapeType,
  position: { x: number; y: number },
  label?: string,
  id?: string,
  overrides?: Partial<FlowNode['data']>
): FlowNode {
  const def = SHAPE_MAP[shape] || SHAPE_MAP.process;
  return {
    id: id || generateId('node'),
    type: 'flowchart',
    position,
    width: def.defaultWidth,
    height: def.defaultHeight,
    style: { width: def.defaultWidth, height: def.defaultHeight },
    data: {
      ...createDefaultNodeData(shape, label),
      ...overrides,
    },
  };
}

export function getStrokeDasharray(lineStyle?: EdgeLineStyle): string | undefined {
  if (lineStyle === 'dashed') return '6 4';
  if (lineStyle === 'dotted') return '2 4';
  return undefined;
}

export function createFlowEdge(params: {
  id?: string;
  source: string;
  target: string;
  sourceHandle?: string | null;
  targetHandle?: string | null;
  label?: string;
  type?: EdgeConnectorType;
  strokeColor?: string;
  strokeWidth?: number;
  lineStyle?: EdgeLineStyle;
  arrowStyle?: EdgeArrowStyle;
}): FlowEdge {
  const color = params.strokeColor || '#111827';
  const width = params.strokeWidth || 2;
  const lineStyle = params.lineStyle || 'solid';
  const arrowStyle = params.arrowStyle || 'arrowclosed';

  const markerEnd =
    arrowStyle === 'none'
      ? undefined
      : {
          type: arrowStyle === 'arrow' ? MarkerType.Arrow : MarkerType.ArrowClosed,
          color,
          width: 18,
          height: 18,
        };

  return {
    id: params.id || generateId('edge'),
    source: params.source,
    target: params.target,
    sourceHandle: params.sourceHandle ?? undefined,
    targetHandle: params.targetHandle ?? undefined,
    type: params.type || 'smoothstep',
    label: params.label || undefined,
    animated: false,
    interactionWidth: 24,
    markerEnd,
    style: {
      stroke: color,
      strokeWidth: width,
      strokeDasharray: getStrokeDasharray(lineStyle),
    },
    labelStyle: {
      fill: '#111827',
      fontWeight: 600,
      fontSize: 11,
    },
    labelBgStyle: {
      fill: '#FFFFFF',
      fillOpacity: 0.96,
      stroke: '#CBD5E1',
      strokeWidth: 1,
    },
    labelBgPadding: [6, 3],
    labelBgBorderRadius: 4,
    data: {
      lineStyle,
      strokeColor: color,
      strokeWidth: width,
      arrowStyle,
      labelPosition: 'center',
    },
  };
}

export function deepClone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value));
}

export function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function downloadDataUrl(dataUrl: string, filename: string): void {
  const anchor = document.createElement('a');
  anchor.href = dataUrl;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
}

export function sanitizeFilename(name: string): string {
  return (
    name
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'flowcraft-diagram'
  );
}
