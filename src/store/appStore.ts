import { create } from 'zustand';
import type { AssistantMessage, ToastMessage } from '../types/diagram';
import { generateId } from '../utils/helpers';

const PREFS_KEY = 'flowcraft_preferences_v1';

export interface LocalPreferences {
  dashboardView: 'grid' | 'list';
  dashboardSort: 'updatedAt' | 'createdAt' | 'title';
  onboardingDismissed: boolean;
  workspaceName: string;
}

const DEFAULT_PREFS: LocalPreferences = {
  dashboardView: 'grid',
  dashboardSort: 'updatedAt',
  onboardingDismissed: false,
  workspaceName: 'Local Workspace',
};

function loadPreferences(): LocalPreferences {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    if (!raw) return DEFAULT_PREFS;
    return { ...DEFAULT_PREFS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_PREFS;
  }
}

function savePreferences(prefs: LocalPreferences): void {
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage quota issues for lightweight preferences
  }
}

interface AppState {
  toasts: ToastMessage[];
  preferences: LocalPreferences;
  assistantOpen: boolean;
  assistantMessages: AssistantMessage[];
  addToast: (toast: Omit<ToastMessage, 'id'>) => void;
  dismissToast: (id: string) => void;
  updatePreferences: (patch: Partial<LocalPreferences>) => void;
  setAssistantOpen: (open: boolean) => void;
  toggleAssistant: () => void;
  pushAssistantMessage: (msg: AssistantMessage) => void;
  clearAssistantMessages: () => void;
}

const INITIAL_ASSISTANT_MESSAGE: AssistantMessage = {
  id: 'welcome_local_ai',
  role: 'assistant',
  timestamp: Date.now(),
  content:
    'Hello! I’m FlowCraft AI. I can generate flowcharts from prompts or arrow syntax, audit your active diagram, and help you structure clear workflows.',
  highlights: [
    'Generate diagrams from software & business blueprints (CI/CD, REST API, Auth, Binary Search, Checkout).',
    'Convert custom arrow text like "Start -> Validate -> Valid? -> Yes: Save -> End | No: Error -> End" directly into nodes.',
    'Audit your active flowchart for missing branches, dead ends, or layout issues.',
  ],
};

export const useAppStore = create<AppState>((set) => ({
  toasts: [],
  preferences: loadPreferences(),
  assistantOpen: false,
  assistantMessages: [INITIAL_ASSISTANT_MESSAGE],

  addToast: (toast) => {
    const id = generateId('toast');
    set((state) => ({ toasts: [...state.toasts, { ...toast, id }] }));
    setTimeout(() => {
      set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) }));
    }, 3800);
  },

  dismissToast: (id) =>
    set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) })),

  updatePreferences: (patch) =>
    set((state) => {
      const next = { ...state.preferences, ...patch };
      savePreferences(next);
      return { preferences: next };
    }),

  setAssistantOpen: (open) => set({ assistantOpen: open }),
  toggleAssistant: () => set((state) => ({ assistantOpen: !state.assistantOpen })),

  pushAssistantMessage: (msg) =>
    set((state) => ({ assistantMessages: [...state.assistantMessages, msg] })),

  clearAssistantMessages: () =>
    set({ assistantMessages: [INITIAL_ASSISTANT_MESSAGE] }),
}));
