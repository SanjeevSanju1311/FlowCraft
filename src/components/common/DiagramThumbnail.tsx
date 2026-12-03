import { memo } from 'react';
import type { FlowEdge, FlowNode } from '../../types/diagram';
import { getNodeDimensions } from '../../utils/layout';

interface DiagramThumbnailProps {
  nodes: FlowNode[];
  edges: FlowEdge[];
  className?: string;
}

export const DiagramThumbnail = memo(function DiagramThumbnail({
  nodes,
  edges,
  className = 'w-full h-40',
}: DiagramThumbnailProps) {
  if (!nodes || nodes.length === 0) {
    return (
      <div
        className={`${className} bg-[#F8FAFC] flex flex-col items-center justify-center text-[#94A3B8] select-none`}
      >
        <svg width="48" height="36" viewBox="0 0 48 36" fill="none" aria-hidden="true">
          <rect x="4" y="4" width="16" height="10" rx="5" stroke="#CBD5E1" strokeWidth="1.5" />
          <rect x="28" y="22" width="16" height="10" rx="2" stroke="#CBD5E1" strokeWidth="1.5" />
          <path d="M20 9H36V22" stroke="#CBD5E1" strokeWidth="1.5" strokeDasharray="3 2" />
        </svg>
        <span className="text-[11px] font-medium mt-2">Blank canvas</span>
      </div>
    );
  }

  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;

  const boxes = nodes.map((node) => {
    const { width, height } = getNodeDimensions(node);
    minX = Math.min(minX, node.position.x);
    minY = Math.min(minY, node.position.y);
    maxX = Math.max(maxX, node.position.x + width);
    maxY = Math.max(maxY, node.position.y + height);
    return {
      id: node.id,
      x: node.position.x,
      y: node.position.y,
      w: width,
      h: height,
      cx: node.position.x + width / 2,
      cy: node.position.y + height / 2,
      shape: node.data?.shape || 'process',
      fill: node.data?.fillColor || '#FFFFFF',
      stroke: node.data?.borderColor || '#111827',
      textColor: node.data?.textColor || '#111827',
      label: node.data?.label || '',
      imageSrc: node.data?.imageSrc,
    };
  });

  const pad = 42;
  const vbX = minX - pad;
  const vbY = minY - pad;
  const vbW = Math.max(260, maxX - minX + pad * 2);
  const vbH = Math.max(180, maxY - minY + pad * 2);

  const boxById = new Map(boxes.map((b) => [b.id, b]));

  return (
    <div
      className={`${className} bg-[#F8FAFC] overflow-hidden relative select-none`}
      style={{
        backgroundImage: 'radial-gradient(#CBD5E1 0.75px, transparent 0.75px)',
        backgroundSize: '12px 12px',
      }}
    >
      <svg
        viewBox={`${vbX} ${vbY} ${vbW} ${vbH}`}
        className="w-full h-full"
        preserveAspectRatio="xMidYMid meet"
        aria-hidden="true"
      >
        {edges.map((edge) => {
          const s = boxById.get(edge.source);
          const t = boxById.get(edge.target);
          if (!s || !t) return null;
          const midY = (s.cy + t.cy) / 2;
          const stroke = edge.data?.strokeColor || '#111827';
          return (
            <path
              key={edge.id}
              d={`M ${s.cx} ${s.cy} L ${s.cx} ${midY} L ${t.cx} ${midY} L ${t.cx} ${t.cy}`}
              fill="none"
              stroke={stroke}
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          );
        })}

        {boxes.map((b) => {
          if (b.shape === 'decision') {
            const pts = `${b.cx},${b.y} ${b.x + b.w},${b.cy} ${b.cx},${b.y + b.h} ${b.x},${b.cy}`;
            return (
              <g key={b.id}>
                <polygon points={pts} fill={b.fill} stroke={b.stroke} strokeWidth="2.5" />
                <text
                  x={b.cx}
                  y={b.cy + 4}
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight="600"
                  fill={b.textColor}
                >
                  {b.label.length > 14 ? `${b.label.slice(0, 12)}…` : b.label}
                </text>
              </g>
            );
          }

          if (b.shape === 'input-output') {
            const skew = Math.min(20, b.w * 0.14);
            const pts = `${b.x + skew},${b.y} ${b.x + b.w},${b.y} ${b.x + b.w - skew},${b.y + b.h} ${b.x},${b.y + b.h}`;
            return (
              <g key={b.id}>
                <polygon points={pts} fill={b.fill} stroke={b.stroke} strokeWidth="2.5" />
                <text
                  x={b.cx}
                  y={b.cy + 4}
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight="500"
                  fill={b.textColor}
                >
                  {b.label.length > 16 ? `${b.label.slice(0, 14)}…` : b.label}
                </text>
              </g>
            );
          }

          if (b.shape === 'image' && b.imageSrc) {
            return (
              <g key={b.id}>
                <rect
                  x={b.x}
                  y={b.y}
                  width={b.w}
                  height={b.h}
                  rx={8}
                  fill={b.fill}
                  stroke={b.stroke}
                  strokeWidth="2"
                />
                <image
                  href={b.imageSrc}
                  x={b.x + 2}
                  y={b.y + 2}
                  width={Math.max(10, b.w - 4)}
                  height={Math.max(10, b.h - 4)}
                  preserveAspectRatio="xMidYMid meet"
                />
              </g>
            );
          }

          const rx =
            b.shape === 'start-end'
              ? b.h / 2
              : b.shape === 'connector'
              ? Math.min(b.w, b.h) / 2
              : b.shape === 'icon'
              ? 12
              : 8;

          return (
            <g key={b.id}>
              <rect
                x={b.x}
                y={b.y}
                width={b.w}
                height={b.h}
                rx={rx}
                fill={b.fill}
                stroke={b.stroke}
                strokeWidth="2.5"
              />
              <text
                x={b.cx}
                y={b.cy + 4}
                textAnchor="middle"
                fontSize="11"
                fontWeight="600"
                fill="#1E293B"
              >
                {b.label.length > 18 ? `${b.label.slice(0, 16)}…` : b.label}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
});
