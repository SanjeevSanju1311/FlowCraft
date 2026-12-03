import { useEffect } from 'react';
import { useEditorStore } from '../store/editorStore';

interface ShortcutHandlers {
  onSave: () => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onFitView: () => void;
  onPasteImageFiles?: (files: File[]) => void;
}

function isEditableElement(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName.toLowerCase();
  return (
    tag === 'input' ||
    tag === 'textarea' ||
    tag === 'select' ||
    target.isContentEditable
  );
}

export function useKeyboardShortcuts({
  onSave,
  onZoomIn,
  onZoomOut,
  onFitView,
  onPasteImageFiles,
}: ShortcutHandlers) {
  useEffect(() => {
    const handlePaste = (e: ClipboardEvent) => {
      const store = useEditorStore.getState();
      if (isEditableElement(document.activeElement) || store.editingNodeId) {
        return;
      }

      const items = Array.from(e.clipboardData?.items || []);
      const imageFiles: File[] = [];
      for (const item of items) {
        if (item.kind === 'file' && item.type.startsWith('image/')) {
          const f = item.getAsFile();
          if (f) imageFiles.push(f);
        }
      }

      if (imageFiles.length > 0 && onPasteImageFiles) {
        e.preventDefault();
        onPasteImageFiles(imageFiles);
        return;
      }

      if (store.clipboard?.nodes.length) {
        e.preventDefault();
        store.pasteClipboard();
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      const store = useEditorStore.getState();
      const mod = e.metaKey || e.ctrlKey;

      // Always allow Escape to exit inline edit or deselect
      if (e.key === 'Escape') {
        if (store.editingNodeId) {
          store.setEditingNodeId(null);
        } else {
          store.deselectAll();
        }
        return;
      }

      // Allow Ctrl/Cmd + S anywhere in the editor
      if (mod && e.key.toLowerCase() === 's') {
        e.preventDefault();
        onSave();
        return;
      }

      // Ignore canvas shortcuts while typing in inputs or inline node editing
      if (isEditableElement(e.target) || store.editingNodeId) {
        return;
      }

      const key = e.key.toLowerCase();

      if (mod && key === 'z' && !e.shiftKey) {
        e.preventDefault();
        store.undo();
        return;
      }

      if ((mod && key === 'z' && e.shiftKey) || (mod && key === 'y')) {
        e.preventDefault();
        store.redo();
        return;
      }

      if (mod && key === 'c') {
        e.preventDefault();
        store.copySelected();
        return;
      }

      if (mod && key === 'd') {
        e.preventDefault();
        store.duplicateSelected();
        return;
      }

      if (mod && key === 'a') {
        e.preventDefault();
        store.selectAll();
        return;
      }

      if (mod && (e.key === '=' || e.key === '+')) {
        e.preventDefault();
        onZoomIn();
        return;
      }

      if (mod && (e.key === '-' || e.key === '_')) {
        e.preventDefault();
        onZoomOut();
        return;
      }

      if (mod && e.key === '0') {
        e.preventDefault();
        onFitView();
        return;
      }

      if (e.key === 'Delete' || e.key === 'Backspace') {
        e.preventDefault();
        store.deleteSelected();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('paste', handlePaste);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('paste', handlePaste);
    };
  }, [onSave, onZoomIn, onZoomOut, onFitView, onPasteImageFiles]);
}
