import { memo, useCallback, useRef, type PointerEvent as ReactPointerEvent } from 'react';
import {
  BaseEdge,
  EdgeLabelRenderer,
  getBezierPath,
  getSmoothStepPath,
  getStraightPath,
  Position,
  useReactFlow,
  type EdgeProps,
} from '@xyflow/react';
import { Move } from 'lucide-react';
import type { FlowEdge } from '../../types/diagram';
import { useEditorStore } from '../../store/editorStore';

function getPointOnSegment(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  t: number
): { x: number; y: number } {
  return {
    x: x1 + (x2 - x1) * t,
    y: y1 + (y2 - y1) * t,
  };
}

function pullPointTowardShape(
  x: number,
  y: number,
  pos: Position | undefined,
  inset: number
): { x: number; y: number } {
  switch (pos) {
    case Position.Left:
      return { x: x + inset, y };
    case Position.Right:
      return { x: x - inset, y };
    case Position.Top:
      return { x, y: y + inset };
    case Position.Bottom:
      return { x, y: y - inset };
    default:
      return { x, y };
  }
}

export const FlowchartEdge = memo(function FlowchartEdge({
  id,
  sourceX: rawSourceX,
  sourceY: rawSourceY,
  targetX: rawTargetX,
  targetY: rawTargetY,
  sourcePosition,
  targetPosition,
  style,
  markerEnd,
  label,
  labelStyle,
  labelBgStyle,
  selected,
  data,
  type,
}: EdgeProps<FlowEdge>) {
  // Pull endpoints slightly inward from the outer edge of the 13px handle dot
  // so arrows join shape borders cleanly with zero gap on screen and in exports.
  const srcPt = pullPointTowardShape(rawSourceX, rawSourceY, sourcePosition, 7.5);
  const tgtPt = pullPointTowardShape(rawTargetX, rawTargetY, targetPosition, 5.5);
  const sourceX = srcPt.x;
  const sourceY = srcPt.y;
  const targetX = tgtPt.x;
  const targetY = tgtPt.y;
  const { getZoom } = useReactFlow();
  const updateEdgeBendOffset = useEditorStore((s) => s.updateEdgeBendOffset);
  const pushHistory = useEditorStore((s) => s.pushHistory);
  const lockCanvas = useEditorStore((s) => s.canvasSettings.lockCanvas);

  const offsetX = Number(data?.centerOffsetX || 0);
  const offsetY = Number(data?.centerOffsetY || 0);
  const pathOffset = Number(data?.pathOffset ?? 24);

  const midX = (sourceX + targetX) / 2;
  const midY = (sourceY + targetY) / 2;
  const customCenterX = midX + offsetX;
  const customCenterY = midY + offsetY;

  let edgePath = '';
  let labelX = customCenterX;
  let labelY = customCenterY;

  if (type === 'straight') {
    if (Math.abs(offsetX) > 1 || Math.abs(offsetY) > 1) {
      edgePath = `M ${sourceX} ${sourceY} L ${customCenterX} ${customCenterY} L ${targetX} ${targetY}`;
      labelX = customCenterX;
      labelY = customCenterY;
    } else {
      const [p, lx, ly] = getStraightPath({ sourceX, sourceY, targetX, targetY });
      edgePath = p;
      labelX = lx;
      labelY = ly;
    }
  } else if (type === 'default') {
    if (Math.abs(offsetX) > 1 || Math.abs(offsetY) > 1) {
      // Shift control point proportionally so midpoint passes cleanly near customCenter
      const ctrlX = customCenterX * 2 - midX;
      const ctrlY = customCenterY * 2 - midY;
      edgePath = `M ${sourceX} ${sourceY} Q ${ctrlX} ${ctrlY} ${targetX} ${targetY}`;
      labelX = customCenterX;
      labelY = customCenterY;
    } else {
      const [p, lx, ly] = getBezierPath({
        sourceX,
        sourceY,
        sourcePosition: sourcePosition || Position.Bottom,
        targetX,
        targetY,
        targetPosition: targetPosition || Position.Top,
      });
      edgePath = p;
      labelX = lx;
      labelY = ly;
    }
  } else {
    const isNearHorizontalStraight =
      Math.abs(offsetX) < 1 &&
      Math.abs(offsetY) < 1 &&
      Math.abs(sourceY - targetY) <= 6 &&
      ((sourcePosition === Position.Right && targetPosition === Position.Left && targetX > sourceX) ||
        (sourcePosition === Position.Left && targetPosition === Position.Right && targetX < sourceX));

    const isNearVerticalStraight =
      Math.abs(offsetX) < 1 &&
      Math.abs(offsetY) < 1 &&
      Math.abs(sourceX - targetX) <= 6 &&
      ((sourcePosition === Position.Bottom && targetPosition === Position.Top && targetY > sourceY) ||
        (sourcePosition === Position.Top && targetPosition === Position.Bottom && targetY < sourceY));

    if (isNearHorizontalStraight) {
      const y = (sourceY + targetY) / 2;
      edgePath = `M ${sourceX} ${y} L ${targetX} ${y}`;
      labelX = (sourceX + targetX) / 2;
      labelY = y;
    } else if (isNearVerticalStraight) {
      const x = (sourceX + targetX) / 2;
      edgePath = `M ${x} ${sourceY} L ${x} ${targetY}`;
      labelX = x;
      labelY = (sourceY + targetY) / 2;
    } else {
      const [p, lx, ly] = getSmoothStepPath({
        sourceX,
        sourceY,
        sourcePosition: sourcePosition || Position.Bottom,
        targetX,
        targetY,
        targetPosition: targetPosition || Position.Top,
        borderRadius: type === 'step' ? 0 : 10,
        offset: pathOffset,
        centerX: customCenterX,
        centerY: customCenterY,
      });
      edgePath = p;
      labelX = lx;
      labelY = ly;
    }
  }

  // Respect labelPosition ('start' | 'center' | 'end')
  const labelPosition = data?.labelPosition || 'center';
  if (labelPosition === 'start') {
    const pt = getPointOnSegment(sourceX, sourceY, labelX, labelY, 0.45);
    labelX = pt.x;
    labelY = pt.y;
  } else if (labelPosition === 'end') {
    const pt = getPointOnSegment(labelX, labelY, targetX, targetY, 0.55);
    labelX = pt.x;
    labelY = pt.y;
  }

  const dragSessionRef = useRef<{
    startX: number;
    startY: number;
    initOffsetX: number;
    initOffsetY: number;
    pushed: boolean;
  } | null>(null);

  const handlePointerDown = useCallback(
    (e: ReactPointerEvent<Element>) => {
      if (e.button !== 0 || lockCanvas) return;
      // Don't hijack double-click or right-click
      if (e.detail >= 2) return;

      const startX = e.clientX;
      const startY = e.clientY;
      dragSessionRef.current = {
        startX,
        startY,
        initOffsetX: offsetX,
        initOffsetY: offsetY,
        pushed: false,
      };

      const onPointerMove = (moveEvent: PointerEvent) => {
        const session = dragSessionRef.current;
        if (!session) return;
        const dxScreen = moveEvent.clientX - session.startX;
        const dyScreen = moveEvent.clientY - session.startY;
        if (!session.pushed && Math.hypot(dxScreen, dyScreen) < 4) {
          return;
        }
        if (!session.pushed) {
          pushHistory();
          session.pushed = true;
        }
        const zoom = getZoom() || 1;
        updateEdgeBendOffset(id, {
          centerOffsetX: Math.round(session.initOffsetX + dxScreen / zoom),
          centerOffsetY: Math.round(session.initOffsetY + dyScreen / zoom),
        });
      };

      const onPointerUp = () => {
        dragSessionRef.current = null;
        window.removeEventListener('pointermove', onPointerMove);
        window.removeEventListener('pointerup', onPointerUp);
      };

      window.addEventListener('pointermove', onPointerMove);
      window.addEventListener('pointerup', onPointerUp);
    },
    [id, lockCanvas, offsetX, offsetY, getZoom, pushHistory, updateEdgeBendOffset]
  );

  const handleResetOffset = useCallback(() => {
    if (lockCanvas) return;
    pushHistory();
    updateEdgeBendOffset(id, { centerOffsetX: 0, centerOffsetY: 0 });
  }, [id, lockCanvas, pushHistory, updateEdgeBendOffset]);

  const strokeColor = (style?.stroke as string) || '#111827';
  const strokeWidth = Number(style?.strokeWidth || 2);

  return (
    <>
      <BaseEdge
        id={id}
        path={edgePath}
        markerEnd={markerEnd}
        interactionWidth={24}
        style={{
          ...style,
          stroke: selected ? '#3B49DF' : strokeColor,
          strokeWidth: selected ? Math.max(2.5, strokeWidth + 0.5) : strokeWidth,
        }}
      />

      {/* Wide invisible hit target for easy click & hold-drag alignment */}
      <path
        d={edgePath}
        fill="none"
        stroke="transparent"
        strokeWidth={24}
        onPointerDown={handlePointerDown}
        onDoubleClick={handleResetOffset}
        className="react-flow__edge-interaction cursor-grab active:cursor-grabbing"
      />

      <EdgeLabelRenderer>
        {/* Edge Label */}
        {label && (
          <div
            style={{
              position: 'absolute',
              transform: `translate(-50%, -50%) translate(${labelX}px, ${labelY}px)`,
              pointerEvents: 'all',
              color: (labelStyle?.fill as string) || '#111827',
              backgroundColor: (labelBgStyle?.fill as string) || '#FFFFFF',
              borderColor: (labelBgStyle?.stroke as string) || '#CBD5E1',
            }}
            onPointerDown={handlePointerDown}
            onDoubleClick={handleResetOffset}
            title="Hold and drag to align arrow (double-click to reset)"
            className={`nodrag nopan px-2 py-0.5 rounded-md border text-[11px] font-semibold shadow-xs select-none cursor-grab active:cursor-grabbing transition-shadow ${
              selected ? 'ring-2 ring-brand/30 border-brand' : ''
            }`}
          >
            {label}
          </div>
        )}

        {/* Explicit draggable alignment grip when arrow is selected */}
        {selected && !lockCanvas && (
          <button
            type="button"
            onPointerDown={(e) => {
              e.stopPropagation();
              handlePointerDown(e);
            }}
            onDoubleClick={(e) => {
              e.stopPropagation();
              handleResetOffset();
            }}
            style={{
              position: 'absolute',
              transform: `translate(-50%, -50%) translate(${customCenterX}px, ${
                label ? customCenterY + 22 : customCenterY
              }px)`,
              pointerEvents: 'all',
            }}
            title="Hold & drag to align arrow path (double-click to reset)"
            aria-label="Drag to align arrow path"
            className="fc-edge-align-grip nodrag nopan w-6 h-6 rounded-full bg-brand text-white border-2 border-white shadow-md flex items-center justify-center cursor-grab active:cursor-grabbing hover:scale-110 transition-transform"
          >
            <Move className="w-3 h-3" />
          </button>
        )}
      </EdgeLabelRenderer>
    </>
  );
});
