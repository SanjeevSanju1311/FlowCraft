import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronDown } from 'lucide-react';

export interface FaqItem {
  question: string;
  answer: string;
}

const FAQ_ITEMS: FaqItem[] = [
  {
    question: 'What is FlowCraft?',
    answer:
      'FlowCraft is a browser-based online flowchart maker and visual diagramming platform. It lets students, developers, designers, and teams build structured flowcharts using standard shapes, smart connectors, automatic layout, and instant exports — all without installing desktop software.',
  },
  {
    question: 'How do I create a flowchart?',
    answer:
      'Click "Start Creating" to open the editor. Drag shapes from the left Shape Library onto the canvas (or click any shape to add it), double-click a shape to edit its label, and drag between connection handles to link steps. You can also start from an editable template or use the built-in AI Assistant.',
  },
  {
    question: 'Is FlowCraft free?',
    answer:
      'Yes. FlowCraft is completely free to use with no paywalls or subscriptions.',
  },
  {
    question: 'Can I customize the shapes?',
    answer:
      'Yes. Selecting any shape opens the Properties panel where you can switch between 14 standard flowchart geometries, adjust dimensions, change fill and border colors, modify border thickness and opacity, and customize font family, size, weight, color, and text alignment.',
  },
  {
    question: 'Can I save my diagrams?',
    answer:
      'Yes. FlowCraft automatically saves your diagrams locally in your browser using IndexedDB as you work, preserving every node, connector, style, and canvas zoom level. You can also record version checkpoints and organize diagrams into folders on your Dashboard.',
  },
  {
    question: 'Which formats can I export?',
    answer:
      'You can export your flowcharts as high-resolution PNG (with white or transparent background), JPEG, scalable vector SVG, auto-fitted PDF documents, and complete FlowCraft JSON files for lossless backup and re-importing.',
  },
  {
    question: 'Do I need to install anything?',
    answer:
      'No installation or sign-up is required. FlowCraft runs directly in modern desktop and mobile web browsers.',
  },
  {
    question: 'Can I use FlowCraft on mobile?',
    answer:
      'Yes. Both the marketing site and the flowchart editor adapt to tablets and mobile phones with collapsible shape and property drawers plus touch-friendly bottom editing controls.',
  },
  {
    question: 'Where are my diagrams stored?',
    answer:
      'All diagrams, folders, and local version history snapshots are stored locally inside your current browser’s IndexedDB storage (with UI preferences in localStorage). Because there is no remote cloud backend, diagrams are not automatically synced across different devices or browsers — use JSON export or Workspace Backup to transfer files between devices.',
  },
  {
    question: 'Can I edit saved flowcharts?',
    answer:
      'Yes. Every diagram saved in your Local Workspace Dashboard can be reopened at any time, edited freely, renamed, duplicated, favorited, organized into folders, restored from local version snapshots, or exported again.',
  },
];

export function FaqAccordion() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="divide-y divide-[#121316]/8">
      {FAQ_ITEMS.map((item, idx) => {
        const isOpen = openIndex === idx;
        return (
          <div key={item.question} className="group">
            <button
              type="button"
              onClick={() => setOpenIndex(isOpen ? null : idx)}
              aria-expanded={isOpen}
              className="w-full py-5 flex items-center justify-between gap-4 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand rounded-lg transition-colors"
            >
              <span
                className={`text-[15.5px] font-semibold transition-colors ${
                  isOpen ? 'text-brand' : 'text-[#121316] group-hover:text-brand'
                }`}
              >
                {item.question}
              </span>
              <span
                className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 transition-all duration-200 ${
                  isOpen
                    ? 'bg-brand-soft text-brand rotate-180'
                    : 'bg-surface-section text-ink-muted group-hover:bg-[#E9E7E0]'
                }`}
              >
                <ChevronDown className="w-4 h-4" />
              </span>
            </button>
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                  className="overflow-hidden"
                >
                  <p className="pb-5 pr-10 text-sm text-ink-muted leading-relaxed">
                    {item.answer}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}
