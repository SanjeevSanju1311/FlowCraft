import { useEffect, useRef } from 'react';
import { useEditorStore } from '../store/editorStore';
import { diagramService } from '../services/diagramService';

export function useAutoSave() {
  const diagramId = useEditorStore((s) => s.diagramId);
  const title = useEditorStore((s) => s.title);
  const nodes = useEditorStore((s) => s.nodes);
  const edges = useEditorStore((s) => s.edges);
  const viewport = useEditorStore((s) => s.viewport);
  const canvasSettings = useEditorStore((s) => s.canvasSettings);
  const isDirty = useEditorStore((s) => s.isDirty);
  const setSaveStatus = useEditorStore((s) => s.setSaveStatus);

  const timerRef = useRef<number | null>(null);
  const lastVersionSavedRef = useRef<number>(0);

  const saveNow = async (createSnapshot = false) => {
    const state = useEditorStore.getState();
    if (!state.diagramId) return;

    setSaveStatus('saving');
    try {
      const updated = await diagramService.update(state.diagramId, {
        title: state.title.trim() || 'Untitled Flowchart',
        nodes: state.nodes,
        edges: state.edges,
        viewport: state.viewport,
        canvasSettings: state.canvasSettings,
      });

      if (updated) {
        const now = Date.now();
        setSaveStatus('saved', updated.updatedAt);

        // Create periodic version snapshot (or explicit manual Ctrl+S snapshot)
        if (createSnapshot || now - lastVersionSavedRef.current > 120_000) {
          await diagramService.saveVersionSnapshot(
            updated,
            createSnapshot ? 'Manual save checkpoint' : 'Autosave checkpoint'
          );
          lastVersionSavedRef.current = now;
        }
      }
    } catch {
      setSaveStatus('error');
    }
  };

  useEffect(() => {
    if (!diagramId || !isDirty) return;

    if (timerRef.current) {
      window.clearTimeout(timerRef.current);
    }

    timerRef.current = window.setTimeout(() => {
      void saveNow(false);
    }, 650);

    return () => {
      if (timerRef.current) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, [diagramId, title, nodes, edges, canvasSettings, isDirty]);

  // Also persist viewport smoothly with longer debounce without marking unsaved
  const viewportTimerRef = useRef<number | null>(null);
  useEffect(() => {
    if (!diagramId) return;
    if (viewportTimerRef.current) window.clearTimeout(viewportTimerRef.current);
    viewportTimerRef.current = window.setTimeout(() => {
      void diagramService.update(diagramId, { viewport });
    }, 1000);
    return () => {
      if (viewportTimerRef.current) window.clearTimeout(viewportTimerRef.current);
    };
  }, [diagramId, viewport]);

  return { saveNow };
}
