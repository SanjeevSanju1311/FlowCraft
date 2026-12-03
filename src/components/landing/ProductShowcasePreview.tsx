import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  ArrowRight,
  Bot,
  Download,
  Layers,
  LayoutGrid,
  SlidersHorizontal,
  MousePointerClick,
} from 'lucide-react';
import { DIAGRAM_TEMPLATES } from '../../data/templates';
import { DiagramThumbnail } from '../common/DiagramThumbnail';

type ShowcaseArea = 'shapes' | 'canvas' | 'properties' | 'toolbar' | 'export';

const AREAS: Array<{
  id: ShowcaseArea;
  title: string;
  description: string;
  icon: typeof Layers;
}> = [
  {
    id: 'shapes',
    title: 'Shape Library',
    description:
      '14 ISO-aligned flowchart symbols organized by category with instant search, drag-and-drop, and click-to-add placement.',
    icon: Layers,
  },
  {
    id: 'canvas',
    title: 'Infinite Interactive Canvas',
    description:
      'Smooth panning, wheel zoom, snap-to-grid alignment guides, multi-select marquee, minimap navigation, and right-click menus.',
    icon: MousePointerClick,
  },
  {
    id: 'properties',
    title: 'Properties & Alignment Panel',
    description:
      'Customize fill colors, border widths, typography, connector styles, Yes/No branch labels, layering, and smart distribution.',
    icon: SlidersHorizontal,
  },
  {
    id: 'toolbar',
    title: 'Toolbar & AI Assistant',
    description:
      'Undo/redo history, Dagre auto-layout, keyboard shortcuts, automatic save status, and a built-in AI assistant.',
    icon: LayoutGrid,
  },
  {
    id: 'export',
    title: 'Multi-Format Exports',
    description:
      'Download high-DPI PNG (transparent or white), JPEG, vector SVG, auto-fitted PDF documents, or full editable JSON backups.',
    icon: Download,
  },
];

export function ProductShowcasePreview() {
  const [activeArea, setActiveArea] = useState<ShowcaseArea>('canvas');
  const sdlcTemplate = DIAGRAM_TEMPLATES.find((t) => t.id === 'tpl-sdlc') || DIAGRAM_TEMPLATES[0];

  return (
    <div className="space-y-8">
      {/* Interactive Feature Selector Tabs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        {AREAS.map((area) => {
          const Icon = area.icon;
          const active = activeArea === area.id;
          return (
            <button
              key={area.id}
              type="button"
              onClick={() => setActiveArea(area.id)}
              className={`relative p-4 rounded-2xl border text-left transition-all duration-200 ${
                active
                  ? 'border-brand/35 bg-white shadow-[0_10px_30px_-14px_rgba(59,73,223,0.26)]'
                  : 'border-[#121316]/8 bg-white/80 hover:bg-white hover:border-[#121316]/20'
              }`}
            >
              {active && (
                <motion.span
                  layoutId="showcase-active-bar"
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  className="absolute inset-x-4 top-0 h-[2.5px] rounded-b-full bg-linear-to-r from-brand to-brand-accent"
                />
              )}
              <span
                className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${
                  active
                    ? 'bg-brand-soft text-brand'
                    : 'bg-surface-section text-ink-muted'
                }`}
              >
                <Icon className="w-4 h-4" />
              </span>
              <p className="text-sm font-bold text-[#121316] mt-3">{area.title}</p>
              <p className="text-xs text-ink-muted mt-1 leading-relaxed">{area.description}</p>
            </button>
          );
        })}
      </div>

      {/* Realistic Full-Width Workspace Preview Frame */}
      <div className="rounded-2xl border border-[#121316]/10 bg-white shadow-[0_2px_6px_rgba(18,19,22,0.04),0_28px_72px_-20px_rgba(18,19,22,0.18)] overflow-hidden">
        {/* Toolbar Bar */}
        <div
          className={`h-13 px-4 border-b border-[#121316]/8 flex items-center justify-between gap-3 transition-colors duration-300 ${
            activeArea === 'toolbar' || activeArea === 'export' ? 'bg-brand-soft/70' : 'bg-[#FCFCFA]'
          }`}
        >
          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-1.5" aria-hidden="true">
              <span className="w-2.5 h-2.5 rounded-full bg-line" />
              <span className="w-2.5 h-2.5 rounded-full bg-line" />
              <span className="w-2.5 h-2.5 rounded-full bg-line" />
            </div>
            <span className="text-xs font-bold text-[#121316]">Software Development Lifecycle</span>
            <span className="hidden sm:inline text-xs text-ink-muted">· Saved locally</span>
          </div>
          <div className="hidden md:flex items-center gap-4 text-xs text-[#3C404D] font-medium">
            <span>Undo / Redo</span>
            <span>Copy / Paste</span>
            <span>Auto-Layout</span>
            <span className="font-mono tabular-nums px-2 py-0.5 rounded bg-surface-section text-[#121316]">
              100%
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded-lg border transition-all ${
                activeArea === 'toolbar'
                  ? 'border-brand bg-white text-brand shadow-xs'
                  : 'border-[#121316]/10 bg-white text-[#3C404D]'
              }`}
            >
              <Bot className="w-3.5 h-3.5 text-brand" />
              AI Assistant
            </span>
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 text-xs font-semibold rounded-lg transition-all ${
                activeArea === 'export'
                  ? 'fc-btn-accent ring-4 ring-brand/20'
                  : 'fc-btn-primary'
              }`}
            >
              <Download className="w-3.5 h-3.5" />
              Export
            </span>
          </div>
        </div>

        {/* 3-Column Editor Workspace Representation */}
        <div className="grid grid-cols-1 lg:grid-cols-[204px_1fr_228px] min-h-[420px]">
          {/* Left Library */}
          <div
            className={`hidden lg:block border-r border-[#121316]/8 p-4 transition-colors duration-300 ${
              activeArea === 'shapes' ? 'bg-brand-soft/55' : 'bg-[#FCFCFA]'
            }`}
          >
            <p className="text-xs font-bold text-[#121316]">Shape Library</p>
            <p className="text-[11px] text-ink-muted mt-0.5">Core Flow · Data · Control</p>
            <div className="mt-4 space-y-2 text-xs text-[#3C404D]">
              {[
                'Start / End',
                'Process',
                'Decision',
                'Input / Output',
                'Database',
                'Document',
                'Subprocess',
                'Annotation',
              ].map((name) => (
                <div
                  key={name}
                  className="px-2.5 py-1.5 rounded-lg border border-[#121316]/8 bg-white hover:border-brand/40 flex items-center justify-between transition-colors"
                >
                  <span className="font-medium">{name}</span>
                  <span className="text-[#8E93A2]">+</span>
                </div>
              ))}
            </div>
          </div>

          {/* Center Canvas */}
          <div
            className={`relative p-4 flex items-center justify-center bg-surface-secondary transition-all duration-300 ${
              activeArea === 'canvas' ? 'ring-2 ring-inset ring-brand/30' : ''
            }`}
          >
            <DiagramThumbnail
              nodes={sdlcTemplate.nodes}
              edges={sdlcTemplate.edges}
              className="w-full h-[380px] rounded-xl border border-[#121316]/8 shadow-xs"
            />
          </div>

          {/* Right Properties Panel */}
          <div
            className={`hidden lg:block border-l border-[#121316]/8 p-4 transition-colors duration-300 ${
              activeArea === 'properties' ? 'bg-brand-soft/55' : 'bg-[#FCFCFA]'
            }`}
          >
            <p className="text-xs font-bold text-[#121316]">Properties</p>
            <div className="mt-4 space-y-3.5 text-xs">
              <div>
                <p className="text-[11px] text-ink-muted">Selected Node</p>
                <div className="mt-1 px-2.5 py-1.5 rounded-lg border border-[#121316]/8 bg-white font-medium text-[#121316]">
                  All Checks Passing?
                </div>
              </div>
              <div>
                <p className="text-[11px] text-ink-muted">Shape Geometry</p>
                <div className="mt-1 px-2.5 py-1.5 rounded-lg border border-[#121316]/8 bg-white text-[#3C404D]">
                  Decision (Diamond)
                </div>
              </div>
              <div>
                <p className="text-[11px] text-ink-muted">Fill & Border</p>
                <div className="mt-1.5 flex items-center gap-2">
                  <span className="w-6 h-6 rounded-md border border-[#C67A08] bg-[#FEF5E4]" />
                  <span className="w-6 h-6 rounded-md border border-brand bg-brand-soft" />
                  <span className="w-6 h-6 rounded-md border border-[#059669] bg-[#ECFDF5]" />
                  <span className="w-6 h-6 rounded-md border border-[#1E2028] bg-white" />
                </div>
              </div>
              <div className="pt-3 border-t border-[#121316]/8">
                <p className="text-[11px] text-ink-muted">Typography & Position</p>
                <div className="mt-1.5 grid grid-cols-2 gap-2 font-mono tabular-nums text-[11px] text-[#3C404D]">
                  <span className="px-2 py-1 rounded-md border border-[#121316]/8 bg-white">X: 240</span>
                  <span className="px-2 py-1 rounded-md border border-[#121316]/8 bg-white">Y: 420</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="text-center">
        <Link
          to="/editor"
          className="fc-btn-accent inline-flex items-center gap-2 px-6 py-3.5 text-sm font-semibold rounded-full"
        >
          Open FlowCraft Editor
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
}
