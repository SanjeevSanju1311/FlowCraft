import type { Diagram } from '../types/diagram';
import { validateDiagramPayload } from '../utils/validation';
import { diagramService } from './diagramService';
import { imageService } from './imageService';

export interface ImportResult {
  success: boolean;
  error?: string;
  importedDiagrams?: Diagram[];
}

export const importService = {
  async importFromFile(file: File, folderId?: string | null): Promise<ImportResult> {
    if (!file.name.toLowerCase().endsWith('.json') && file.type !== 'application/json') {
      return {
        success: false,
        error: 'Unsupported file type. Please select a valid .json file exported from FlowCraft.',
      };
    }

    try {
      const text = await file.text();
      let parsed: unknown;
      try {
        parsed = JSON.parse(text);
      } catch {
        return {
          success: false,
          error: 'The file contains malformed JSON and could not be parsed.',
        };
      }

      const validation = validateDiagramPayload(parsed);
      if (!validation.valid || !validation.diagrams) {
        return {
          success: false,
          error: validation.error || 'Invalid FlowCraft diagram format.',
        };
      }

      if (validation.images && validation.images.length > 0) {
        await imageService.upsertImagesFromBackup(validation.images);
      }

      const created: Diagram[] = [];
      for (const item of validation.diagrams) {
        const diagram = await diagramService.create({
          title: item.title || 'Imported Flowchart',
          nodes: item.nodes || [],
          edges: item.edges || [],
          viewport: item.viewport,
          folderId: folderId ?? null,
          canvasSettings: item.canvasSettings,
        });
        created.push(diagram);
      }

      return {
        success: true,
        importedDiagrams: created,
      };
    } catch {
      return {
        success: false,
        error: 'Unable to read the selected file. Please try again.',
      };
    }
  },
};
