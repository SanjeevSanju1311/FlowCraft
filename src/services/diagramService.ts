import { db } from './database';
import type {
  CanvasBackgroundConfig,
  CanvasSettings,
  Diagram,
  DiagramFolder,
  DiagramVersion,
  FlowEdge,
  FlowNode,
} from '../types/diagram';
import { deepClone, generateId } from '../utils/helpers';
import type { Viewport } from '@xyflow/react';

export const DEFAULT_BACKGROUND_CONFIG: CanvasBackgroundConfig = {
  visible: true,
  mode: 'solid',
  solidColor: '#F8FAFC',
  gradientType: 'linear',
  gradientAngle: 135,
  gradientDirection: 'to bottom right',
  gradientStops: [
    { id: 'stop_1', color: '#F8FAFC', position: 0 },
    { id: 'stop_2', color: '#EEF2FF', position: 100 },
  ],
  imageOpacity: 1,
  imageScale: 100,
  imagePositionX: 50,
  imagePositionY: 50,
  imageFit: 'cover',
  imageRepeat: 'no-repeat',
  patternType: 'dots',
  patternColor: '#CBD5E1',
  patternBackgroundColor: '#F8FAFC',
  patternSpacing: 20,
  patternOpacity: 0.9,
};

export const DEFAULT_CANVAS_SETTINGS: CanvasSettings = {
  showGrid: true,
  snapToGrid: true,
  gridSize: 16,
  canvasBackground: '#F8FAFC',
  showMinimap: true,
  lockCanvas: false,
  backgroundConfig: { ...DEFAULT_BACKGROUND_CONFIG },
};

export const diagramService = {
  async getAll(): Promise<Diagram[]> {
    return db.diagrams.orderBy('updatedAt').reverse().toArray();
  },

  async getById(id: string): Promise<Diagram | undefined> {
    return db.diagrams.get(id);
  },

  async create(input?: {
    title?: string;
    nodes?: FlowNode[];
    edges?: FlowEdge[];
    viewport?: Viewport;
    folderId?: string | null;
    canvasSettings?: CanvasSettings;
  }): Promise<Diagram> {
    const now = Date.now();
    const diagram: Diagram = {
      id: generateId('fc'),
      title: input?.title?.trim() || 'Untitled Flowchart',
      nodes: input?.nodes ? deepClone(input.nodes) : [],
      edges: input?.edges ? deepClone(input.edges) : [],
      viewport: input?.viewport || { x: 0, y: 0, zoom: 1 },
      createdAt: now,
      updatedAt: now,
      isFavorite: false,
      folderId: input?.folderId ?? null,
      version: 1,
      canvasSettings: input?.canvasSettings || { ...DEFAULT_CANVAS_SETTINGS },
    };
    await db.diagrams.add(diagram);
    return diagram;
  },

  async update(
    id: string,
    patch: Partial<
      Pick<
        Diagram,
        'title' | 'nodes' | 'edges' | 'viewport' | 'isFavorite' | 'folderId' | 'thumbnail' | 'canvasSettings'
      >
    >
  ): Promise<Diagram | undefined> {
    const existing = await db.diagrams.get(id);
    if (!existing) return undefined;

    const updated: Diagram = {
      ...existing,
      ...patch,
      updatedAt: Date.now(),
      version: existing.version + 1,
    };

    await db.diagrams.put(updated);
    return updated;
  },

  async delete(id: string): Promise<void> {
    await db.transaction('rw', db.diagrams, db.versions, async () => {
      await db.diagrams.delete(id);
      await db.versions.where('diagramId').equals(id).delete();
    });
  },

  async duplicate(id: string): Promise<Diagram | undefined> {
    const source = await db.diagrams.get(id);
    if (!source) return undefined;
    return this.create({
      title: `${source.title} (Copy)`,
      nodes: deepClone(source.nodes),
      edges: deepClone(source.edges),
      viewport: { ...source.viewport },
      folderId: source.folderId ?? null,
      canvasSettings: source.canvasSettings ? { ...source.canvasSettings } : undefined,
    });
  },

  async toggleFavorite(id: string): Promise<Diagram | undefined> {
    const existing = await db.diagrams.get(id);
    if (!existing) return undefined;
    const next = !existing.isFavorite;
    await db.diagrams.update(id, { isFavorite: next, updatedAt: Date.now() });
    return { ...existing, isFavorite: next };
  },

  async search(query: string): Promise<Diagram[]> {
    const q = query.trim().toLowerCase();
    const all = await this.getAll();
    if (!q) return all;
    return all.filter(
      (d) =>
        d.title.toLowerCase().includes(q) ||
        d.nodes.some((n) => String(n.data?.label || '').toLowerCase().includes(q))
    );
  },

  // Folders
  async getFolders(): Promise<DiagramFolder[]> {
    return db.folders.orderBy('createdAt').toArray();
  },

  async createFolder(name: string): Promise<DiagramFolder> {
    const folder: DiagramFolder = {
      id: generateId('fld'),
      name: name.trim() || 'New Folder',
      createdAt: Date.now(),
    };
    await db.folders.add(folder);
    return folder;
  },

  async renameFolder(id: string, name: string): Promise<void> {
    await db.folders.update(id, { name: name.trim() || 'Untitled Folder' });
  },

  async deleteFolder(id: string): Promise<void> {
    await db.transaction('rw', db.folders, db.diagrams, async () => {
      await db.folders.delete(id);
      const inFolder = await db.diagrams.where('folderId').equals(id).toArray();
      await Promise.all(inFolder.map((d) => db.diagrams.update(d.id, { folderId: null })));
    });
  },

  // Local Version History
  async saveVersionSnapshot(diagram: Diagram, note?: string): Promise<DiagramVersion> {
    const snapshot: DiagramVersion = {
      id: generateId('ver'),
      diagramId: diagram.id,
      version: diagram.version,
      title: diagram.title,
      nodes: deepClone(diagram.nodes),
      edges: deepClone(diagram.edges),
      savedAt: Date.now(),
      note,
    };
    await db.versions.add(snapshot);

    // Keep last 20 snapshots per diagram to stay lightweight in IndexedDB
    const allForDiagram = await db.versions
      .where('diagramId')
      .equals(diagram.id)
      .sortBy('savedAt');
    if (allForDiagram.length > 20) {
      const toRemove = allForDiagram.slice(0, allForDiagram.length - 20);
      await db.versions.bulkDelete(toRemove.map((v) => v.id));
    }

    return snapshot;
  },

  async getVersions(diagramId: string): Promise<DiagramVersion[]> {
    const list = await db.versions.where('diagramId').equals(diagramId).sortBy('savedAt');
    return list.reverse();
  },
};
