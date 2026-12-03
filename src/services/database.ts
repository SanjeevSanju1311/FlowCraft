import Dexie, { type Table } from 'dexie';
import type {
  Diagram,
  DiagramFolder,
  DiagramVersion,
  StoredImageAsset,
} from '../types/diagram';

class FlowCraftDatabase extends Dexie {
  diagrams!: Table<Diagram, string>;
  folders!: Table<DiagramFolder, string>;
  versions!: Table<DiagramVersion, string>;
  images!: Table<StoredImageAsset, string>;

  constructor() {
    super('FlowCraftLocalDB');
    this.version(1).stores({
      diagrams: 'id, title, updatedAt, createdAt, isFavorite, folderId',
      folders: 'id, name, createdAt',
      versions: 'id, diagramId, savedAt, version',
    });
    this.version(2).stores({
      diagrams: 'id, title, updatedAt, createdAt, isFavorite, folderId',
      folders: 'id, name, createdAt',
      versions: 'id, diagramId, savedAt, version',
      images: 'id, name, mimeType, createdAt',
    });
  }
}

export const db = new FlowCraftDatabase();
