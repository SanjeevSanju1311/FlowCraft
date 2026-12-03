import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  Bot,
  Check,
  Download,
  LayoutGrid,
  Redo2,
  Undo2,
  ZoomIn,
} from 'lucide-react';
import { ShapeSvg } from '../shapes/ShapeSvg';
import type { ShapeType } from '../../types/diagram';

interface PreviewNode {
  id: string;
  label: string;
  shape: ShapeType;
  x: number;
  y: number;
  w: number;
  h: number;
  fill: string;
  border: string;
  text: string;
}

const SAMPLE_NODES: PreviewNode[] = [
  {
    id: 'p1',
    label: 'User Signs In',
    shape: 'start-end',
    x: 215,
    y: 22,
    w: 150,
    h: 46,
    fill: '#EEF0FF',
    border: '#3B49DF',
    text: '#1B216B',
  },
  {
    id: 'p2',
    label: 'Verify Credentials',
    shape: 'process',
    x: 205,
    y: 98,
    w: 170,
    h: 50,
    fill: '#FFFFFF',
    border: '#1E2028',
    text: '#121316',
  },
  {
    id: 'p3',
    label: 'Valid Token?',
    shape: 'decision',
    x: 220,
    y: 178,
    w: 140,
    h: 88,
    fill: '#FEF5E4',
    border: '#C67A08',
    text: '#6A3D04',
  },
  {
    id: 'p4',
    label: 'Load Workspace DB',
    shape: 'database',
    x: 68,
    y: 292,
    w: 152,
    h: 66,
    fill: '#ECFDF5',
    border: '#059669',
    text: '#064E3B',
  },
  {
    id: 'p5',
    label: 'Show Retry Prompt',
    shape: 'input-output',
    x: 368,
    y: 300,
    w: 164,
    h: 50,
    fill: '#EFF6FF',
    border: '#2563EB',
    text: '#1E3A8A',
  },
];

const SIDEBAR_SHAPES: Array<{ shape: ShapeType; name: string; fill: string; border: string }> = [
  { shape: 'start-end', name: 'Start / End', fill: '#EEF0FF', border: '#3B49DF' },
  { shape: 'process', name: 'Process', fill: '#FFFFFF', border: '#1E2028' },
  { shape: 'decision', name: 'Decision', fill: '#FEF5E4', border: '#C67A08' },
  { shape: 'input-output', name: 'Input / Out', fill: '#EFF6FF', border: '#2563EB' },
  { shape: 'database', name: 'Database', fill: '#ECFDF5', border: '#059669' },
  { shape: 'document', name: 'Document', fill: '#FAF9F6', border: '#5C606D' },
];

export function HeroEditorPreview() {
  const [selectedId, setSelectedId] = useState<string>('p3');
  const selected = SAMPLE_NODES.find((n) => n.id === selectedId) || SAMPLE_NODES[2];

  return (
    <div className="relative rounded-2xl border border-[#121316]/10 bg-white shadow-[0_2px_4px_rgba(18,19,22,0.04),0_28px_70px_-20px_rgba(18,19,22,0.22)] overflow-hidden">
      {/* Mini Editor Top Toolbar */}
      <div className="h-12 px-4 border-b border-[#121316]/8 bg-[#FCFCFA] flex items-center justify-between gap-2">
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex items-center gap-1.5" aria-hidden="true">
            <span className="w-2.5 h-2.5 rounded-full bg-line" />
            <span className="w-2.5 h-2.5 rounded-full bg-line" />
            <span className="w-2.5 h-2.5 rounded-full bg-line" />
          </div>
          <span className="text-xs font-semibold text-[#121316] tracking-tight truncate">
            Authentication Flow
          </span>
        </div>

        <div className="hidden sm:flex items-center gap-1 p-1 rounded-lg bg-surface-section border border-[#121316]/5 text-ink-muted">
          <span className="p-1.5 rounded-md hover:bg-white transition-colors"><Undo2 className="w-3.5 h-3.5" /></span>
          <span className="p-1.5 rounded-md hover:bg-white transition-colors"><Redo2 className="w-3.5 h-3.5" /></span>
          <span className="p-1.5 rounded-md hover:bg-white transition-colors"><ZoomIn className="w-3.5 h-3.5" /></span>
          <span className="p-1.5 rounded-md hover:bg-white transition-colors"><LayoutGrid className="w-3.5 h-3.5" /></span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="hidden sm:inline-flex items-center gap-1.5 px-2 py-1 rounded-full bg-[#ECFDF5] border border-[#059669]/15 text-[11px] font-medium text-[#065F46]">
            <Check className="w-3 h-3 text-[#059669]" />
            Saved locally
          </span>
          <span className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-brand bg-brand-soft border border-brand/15 rounded-lg">
            <Bot className="w-3 h-3" />
            AI
          </span>
          <Link
            to="/editor"
            className="fc-btn-primary inline-flex items-center gap-1 px-3 py-1 text-[11px] font-semibold rounded-lg"
          >
            <Download className="w-3 h-3" />
            Open
          </Link>
        </div>
      </div>

      {/* Editor Body: Left Shape Sidebar + Interactive Canvas */}
      <div className="grid grid-cols-1 md:grid-cols-[156px_1fr] min-h-[340px]">
        {/* Shape Sidebar */}
        <div className="hidden md:flex flex-col border-r border-[#121316]/8 bg-[#FCFCFA] p-3">
          <p className="text-[10px] font-mono uppercase tracking-[0.08em] font-semibold text-ink-muted mb-2.5">
            Shape Library
          </p>
          <div className="grid grid-cols-2 gap-1.5">
            {SIDEBAR_SHAPES.map((item) => (
              <div
                key={item.shape}
                className="flex flex-col items-center gap-1 p-1.5 rounded-lg border border-[#121316]/[0.07] bg-white hover:border-brand/35 hover:shadow-xs transition-all"
              >
                <div className="w-10 h-6">
                  <ShapeSvg
                    shape={item.shape}
                    fillColor={item.fill}
                    borderColor={item.border}
                    borderWidth={1.7}
                  />
                </div>
                <span className="text-[9px] font-medium text-[#3C404D] truncate max-w-full">
                  {item.name}
                </span>
              </div>
            ))}
          </div>

          <div className="mt-auto pt-3 border-t border-[#121316]/8">
            <p className="text-[10px] font-mono uppercase tracking-[0.06em] text-ink-muted font-medium">
              Selected Shape
            </p>
            <AnimatePresence mode="wait">
              <motion.div
                key={selected.id}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.16 }}
              >
                <p className="text-[11px] font-semibold text-[#121316] mt-0.5 truncate">
                  {selected.label}
                </p>
                <p className="text-[10px] font-mono tabular-nums text-ink-muted mt-0.5">
                  {selected.w} × {selected.h} px
                </p>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* Interactive Diagram Canvas */}
        <div
          className="relative bg-surface-secondary overflow-hidden flex items-center justify-center p-3"
          style={{
            backgroundImage: 'radial-gradient(rgba(18, 19, 22, 0.14) 0.9px, transparent 0.9px)',
            backgroundSize: '18px 18px',
          }}
        >
          <svg
            viewBox="0 0 580 382"
            className="w-full h-auto max-h-[330px] select-none"
            role="img"
            aria-label="Interactive preview of an authentication flowchart in FlowCraft"
          >
            <defs>
              <filter id="hero-node-shadow" x="-12%" y="-12%" width="124%" height="132%">
                <feDropShadow dx="0" dy="4" stdDeviation="5" floodColor="#121316" floodOpacity="0.08" />
              </filter>
              <marker
                id="hero-arrow-slate"
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="#5C606D" />
              </marker>
              <marker
                id="hero-arrow-green"
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="#059669" />
              </marker>
              <marker
                id="hero-arrow-red"
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="#DC2626" />
              </marker>
            </defs>

            {/* Connectors + subtle live animated signal */}
            <path
              d="M 290 68 L 290 94"
              fill="none"
              stroke="#5C606D"
              strokeWidth="2"
              markerEnd="url(#hero-arrow-slate)"
            />
            <path
              d="M 290 68 L 290 94"
              fill="none"
              stroke="#3B49DF"
              strokeOpacity="0.45"
              strokeWidth="2"
              className="fc-flow-animate"
            />
            <path
              d="M 290 148 L 290 174"
              fill="none"
              stroke="#5C606D"
              strokeWidth="2"
              markerEnd="url(#hero-arrow-slate)"
            />
            <path
              d="M 290 148 L 290 174"
              fill="none"
              stroke="#3B49DF"
              strokeOpacity="0.45"
              strokeWidth="2"
              className="fc-flow-animate"
            />

            {/* Yes branch */}
            <path
              d="M 220 222 L 144 222 L 144 288"
              fill="none"
              stroke="#059669"
              strokeWidth="2"
              strokeLinejoin="round"
              markerEnd="url(#hero-arrow-green)"
            />
            <path
              d="M 220 222 L 144 222 L 144 288"
              fill="none"
              stroke="#34D399"
              strokeOpacity="0.65"
              strokeWidth="2"
              strokeLinejoin="round"
              className="fc-flow-animate"
            />
            <rect x="158" y="210" width="32" height="20" rx="5" fill="#FFFFFF" stroke="#A7F3D0" />
            <text x="174" y="224" textAnchor="middle" fontSize="11" fontWeight="600" fill="#059669">
              Yes
            </text>

            {/* No branch */}
            <path
              d="M 360 222 L 450 222 L 450 296"
              fill="none"
              stroke="#DC2626"
              strokeWidth="2"
              strokeLinejoin="round"
              markerEnd="url(#hero-arrow-red)"
            />
            <rect x="394" y="210" width="28" height="20" rx="5" fill="#FFFFFF" stroke="#FECACA" />
            <text x="408" y="224" textAnchor="middle" fontSize="11" fontWeight="600" fill="#DC2626">
              No
            </text>

            {/* Clickable Nodes */}
            {SAMPLE_NODES.map((node) => {
              const isSelected = node.id === selectedId;
              return (
                <motion.g
                  key={node.id}
                  initial={false}
                  animate={{
                    x: node.x,
                    y: node.y,
                    scale: isSelected ? 1.02 : 1,
                  }}
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.99 }}
                  transition={{ type: 'spring', stiffness: 380, damping: 28 }}
                  onClick={() => setSelectedId(node.id)}
                  className="cursor-pointer"
                  filter="url(#hero-node-shadow)"
                >
                  {isSelected && (
                    <rect
                      x="-6"
                      y="-6"
                      width={node.w + 12}
                      height={node.h + 12}
                      rx="11"
                      fill="none"
                      stroke="#3B49DF"
                      strokeWidth="1.6"
                      strokeDasharray="4 3"
                    />
                  )}

                  {node.shape === 'start-end' && (
                    <rect
                      width={node.w}
                      height={node.h}
                      rx={node.h / 2}
                      fill={node.fill}
                      stroke={node.border}
                      strokeWidth="2"
                    />
                  )}
                  {node.shape === 'process' && (
                    <rect
                      width={node.w}
                      height={node.h}
                      rx="9"
                      fill={node.fill}
                      stroke={node.border}
                      strokeWidth="2"
                    />
                  )}
                  {node.shape === 'decision' && (
                    <polygon
                      points={`${node.w / 2},0 ${node.w},${node.h / 2} ${node.w / 2},${node.h} 0,${node.h / 2}`}
                      fill={node.fill}
                      stroke={node.border}
                      strokeWidth="2"
                    />
                  )}
                  {node.shape === 'database' && (
                    <>
                      <path
                        d={`M 2 12 V ${node.h - 10} A ${(node.w - 4) / 2} 9 0 0 0 ${node.w - 2} ${node.h - 10} V 12 Z`}
                        fill={node.fill}
                        stroke={node.border}
                        strokeWidth="2"
                      />
                      <ellipse
                        cx={node.w / 2}
                        cy="12"
                        rx={(node.w - 4) / 2}
                        ry="9"
                        fill={node.fill}
                        stroke={node.border}
                        strokeWidth="2"
                      />
                    </>
                  )}
                  {node.shape === 'input-output' && (
                    <polygon
                      points={`18,0 ${node.w},0 ${node.w - 18},${node.h} 0,${node.h}`}
                      fill={node.fill}
                      stroke={node.border}
                      strokeWidth="2"
                    />
                  )}

                  <text
                    x={node.w / 2}
                    y={node.shape === 'database' ? node.h / 2 + 8 : node.h / 2 + 4}
                    textAnchor="middle"
                    fontSize="12"
                    fontWeight="600"
                    fill={node.text}
                  >
                    {node.label}
                  </text>
                </motion.g>
              );
            })}
          </svg>
        </div>
      </div>
    </div>
  );
}
