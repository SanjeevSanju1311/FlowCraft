import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Bot,
  Send,
  X,
  Sparkles,
  Trash2,
  ArrowRight,
  CheckCircle2,
  Wand2,
} from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAppStore } from '../../store/appStore';
import { useEditorStore } from '../../store/editorStore';
import {
  getLocalAssistantStats,
  queryLocalAssistant,
} from '../../services/localAssistantService';
import { diagramService } from '../../services/diagramService';
import { templateService } from '../../services/templateService';
import type { AssistantAction } from '../../types/diagram';
import { generateId } from '../../utils/helpers';

export function LocalAssistantDrawer() {
  const open = useAppStore((s) => s.assistantOpen);
  const setOpen = useAppStore((s) => s.setAssistantOpen);
  const messages = useAppStore((s) => s.assistantMessages);
  const pushMessage = useAppStore((s) => s.pushAssistantMessage);
  const clearMessages = useAppStore((s) => s.clearAssistantMessages);
  const addToast = useAppStore((s) => s.addToast);

  const location = useLocation();
  const navigate = useNavigate();
  const inEditor = location.pathname.startsWith('/editor');

  const diagramTitle = useEditorStore((s) => s.title);
  const nodes = useEditorStore((s) => s.nodes);
  const edges = useEditorStore((s) => s.edges);
  const replaceGraph = useEditorStore((s) => s.replaceGraph);
  const appendGraph = useEditorStore((s) => s.appendGraph);
  const runAutoLayout = useEditorStore((s) => s.runAutoLayout);
  const addMissingTerminators = useEditorStore((s) => s.addMissingTerminators);
  const autoLabelDecisionBranches = useEditorStore((s) => s.autoLabelDecisionBranches);
  const applyCleanPalette = useEditorStore((s) => s.applyCleanPalette);

  const [input, setInput] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);
  const stats = getLocalAssistantStats();

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, open]);

  const handleSend = (promptOverride?: string) => {
    const text = (promptOverride ?? input).trim();
    if (!text) return;

    pushMessage({
      id: generateId('user'),
      role: 'user',
      content: text,
      timestamp: Date.now(),
    });

    const reply = queryLocalAssistant(text, {
      inEditor,
      diagramTitle,
      nodes,
      edges,
    });
    pushMessage(reply);
    if (!promptOverride) setInput('');
  };

  const handleAction = async (action: AssistantAction) => {
    switch (action.kind) {
      case 'replace-diagram': {
        if (!action.payload?.nodes || !action.payload?.edges) return;
        if (inEditor) {
          replaceGraph(action.payload.nodes, action.payload.edges, action.payload.title);
          addToast({
            type: 'success',
            title: 'Flowchart applied locally',
            description: `Loaded "${action.payload.title || 'Generated Flow'}" onto the canvas.`,
          });
        } else {
          const created = await diagramService.create({
            title: action.payload.title || 'Assistant Flowchart',
            nodes: action.payload.nodes,
            edges: action.payload.edges,
          });
          setOpen(false);
          navigate(`/editor/${created.id}`);
          addToast({
            type: 'success',
            title: 'Created new diagram',
            description: `Opened "${created.title}" in the FlowCraft editor.`,
          });
        }
        break;
      }
      case 'append-diagram': {
        if (!action.payload?.nodes || !action.payload?.edges) return;
        appendGraph(action.payload.nodes, action.payload.edges);
        addToast({
          type: 'success',
          title: 'Appended to canvas',
          description: 'Added generated nodes beside your existing flowchart.',
        });
        break;
      }
      case 'auto-layout': {
        runAutoLayout(action.payload?.direction || 'TB');
        addToast({
          type: 'success',
          title: 'Auto-layout complete',
          description: 'Nodes arranged cleanly with Dagre.',
        });
        break;
      }
      case 'add-missing-terminators': {
        addMissingTerminators();
        addToast({
          type: 'success',
          title: 'Terminators added',
          description: 'Added missing Start/End nodes and updated layout.',
        });
        break;
      }
      case 'label-decisions': {
        autoLabelDecisionBranches();
        addToast({
          type: 'success',
          title: 'Decision branches labeled',
          description: 'Assigned Yes/No labels to unlabeled decision connectors.',
        });
        break;
      }
      case 'apply-clean-palette': {
        applyCleanPalette();
        addToast({
          type: 'success',
          title: 'Palette harmonized',
          description: 'Applied consistent semantic styling across all flowchart shapes.',
        });
        break;
      }
      case 'open-template': {
        if (!action.payload?.templateId) return;
        const created = await templateService.createDiagramFromTemplate(
          action.payload.templateId
        );
        if (created) {
          setOpen(false);
          navigate(`/editor/${created.id}`);
        }
        break;
      }
      case 'navigate': {
        if (action.payload?.route) {
          setOpen(false);
          navigate(action.payload.route);
        }
        break;
      }
    }
  };

  const quickPrompts = inEditor
    ? [
        'Audit my flowchart',
        'Explain this diagram',
        'Create a CI/CD pipeline flowchart',
        'Create a REST API request lifecycle',
        'Start -> Validate Input -> Valid? -> Yes: Save DB -> End | No: Show Error -> End',
      ]
    : [
        'Create a CI/CD pipeline flowchart',
        'Create a Login authentication flowchart',
        'Create a Cache-Aside pattern',
        'Explain all flowchart shapes',
        'What are the keyboard shortcuts?',
      ];

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={() => setOpen(false)}
            className="fixed inset-0 bg-[#121316]/35 backdrop-blur-xs z-70"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 380, damping: 36 }}
            role="dialog"
            aria-label="FlowCraft AI Assistant"
            className="fixed top-0 right-0 bottom-0 w-full max-w-[448px] bg-[#FCFCFA] border-l border-[#121316]/10 shadow-[0_24px_80px_-16px_rgba(18,19,22,0.38)] z-80 flex flex-col"
          >
            {/* Header */}
            <div className="px-5 py-4 bg-white border-b border-[#121316]/8 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-[#121316] text-white flex items-center justify-center shrink-0 shadow-xs">
                  <Bot className="w-5 h-5 text-[#8C9BFF]" />
                </div>
                <div className="min-w-0">
                  <h2 className="text-[15px] font-bold text-[#121316] truncate">
                    FlowCraft AI Assistant
                  </h2>
                  <p className="text-xs text-ink-muted truncate">
                    Smart diagramming &amp; workflow copilot
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={clearMessages}
                  className="p-2 text-ink-muted hover:text-[#121316] hover:bg-surface-section rounded-lg transition-colors"
                  title="Clear conversation"
                  aria-label="Clear conversation"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="p-2 text-ink-muted hover:text-[#121316] hover:bg-surface-section rounded-lg transition-colors"
                  aria-label="Close AI Assistant"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Assistant Status & Capabilities Bar */}
            <div className="px-5 py-2.5 bg-surface-section border-b border-[#121316]/[0.07] flex items-center justify-between text-xs text-ink-muted">
              <span className="inline-flex items-center gap-1.5 font-medium text-[#121316]">
                <span className="w-2 h-2 rounded-full bg-[#059669]" aria-hidden="true" />
                Assistant Ready
              </span>
              <span className="font-mono text-[11px] tabular-nums inline-flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-brand" />
                {stats.softwareBlueprints} blueprints · {stats.knowledgeArticles} guides
              </span>
            </div>

            {/* Messages */}
            <div ref={scrollRef} className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
              {messages.map((msg) => (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.22 }}
                  className={`flex flex-col ${
                    msg.role === 'user' ? 'items-end' : 'items-start'
                  }`}
                >
                  {msg.role === 'assistant' && msg.sourceTag && (
                    <span className="text-[10.5px] font-mono uppercase tracking-wider font-medium text-ink-muted mb-1">
                      {msg.sourceTag}
                    </span>
                  )}
                  <div
                    className={`rounded-2xl px-4 py-3 text-sm leading-relaxed max-w-[92%] ${
                      msg.role === 'user'
                        ? 'bg-[#121316] text-white shadow-xs'
                        : 'bg-white border border-[#121316]/8 text-[#121316] shadow-[0_2px_8px_rgba(18,19,22,0.04)]'
                    }`}
                  >
                    <p className="whitespace-pre-line">{msg.content}</p>

                    {msg.highlights && msg.highlights.length > 0 && (
                      <ul className="mt-2.5 space-y-1.5 border-t border-[#121316]/[0.07] pt-2.5 text-xs text-[#3C404D]">
                        {msg.highlights.map((item, idx) => (
                          <li key={idx} className="flex items-start gap-2">
                            <CheckCircle2 className="w-3.5 h-3.5 text-brand shrink-0 mt-0.5" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    )}

                    {msg.actions && msg.actions.length > 0 && (
                      <div className="mt-3 pt-2.5 border-t border-[#121316]/[0.07] flex flex-wrap gap-2">
                        {msg.actions.map((action) => (
                          <button
                            key={action.id}
                            type="button"
                            onClick={() => void handleAction(action)}
                            className="fc-btn-accent inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-full whitespace-nowrap"
                          >
                            <Wand2 className="w-3.5 h-3.5" />
                            {action.label}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Quick Prompts */}
            <div className="px-5 py-3 border-t border-[#121316]/8 bg-surface-section">
              <p className="text-[10px] font-mono uppercase tracking-[0.08em] font-semibold text-ink-muted mb-2">
                Quick Actions
              </p>
              <div className="flex flex-wrap gap-1.5">
                {quickPrompts.slice(0, 4).map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => handleSend(prompt)}
                    className="text-left text-xs px-2.5 py-1.5 rounded-lg bg-white border border-[#121316]/8 text-[#121316] hover:border-brand hover:text-brand transition-colors inline-flex items-center gap-1"
                  >
                    <span className="truncate max-w-[180px]">{prompt}</span>
                    <ArrowRight className="w-3 h-3 shrink-0 opacity-60" />
                  </button>
                ))}
              </div>
            </div>

            {/* Input Form */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend();
              }}
              className="p-4 border-t border-[#121316]/8 bg-white"
            >
              <div className="flex items-end gap-2">
                <textarea
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSend();
                    }
                  }}
                  rows={2}
                  placeholder={
                    inEditor
                      ? 'Ask to audit, explain, generate a flow, or type "Start -> Check? -> Yes: Done"'
                      : 'Ask about FlowCraft, software flows, or generate a diagram...'
                  }
                  className="flex-1 resize-none rounded-xl border border-[#121316]/12 px-3 py-2 text-sm text-[#121316] placeholder:text-[#8E93A2] focus:outline-none focus:border-brand focus:ring-3 focus:ring-brand/10 transition-all"
                />
                <button
                  type="submit"
                  disabled={!input.trim()}
                  className="fc-btn-primary h-10 px-3.5 rounded-xl disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center shrink-0"
                  aria-label="Send message"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
            </form>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
