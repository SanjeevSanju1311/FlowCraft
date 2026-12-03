import { db } from './database';
import type { StoredImageAsset } from '../types/diagram';
import { generateId } from '../utils/helpers';

const ALLOWED_MIME_TYPES = new Set([
  'image/png',
  'image/jpeg',
  'image/jpg',
  'image/webp',
  'image/svg+xml',
]);

const ALLOWED_EXTENSIONS = ['.png', '.jpg', '.jpeg', '.webp', '.svg'];

export function isValidImageFile(file: File): boolean {
  if (ALLOWED_MIME_TYPES.has(file.type.toLowerCase())) return true;
  const lower = file.name.toLowerCase();
  return ALLOWED_EXTENSIONS.some((ext) => lower.endsWith(ext));
}

export function isValidBackgroundImageFile(file: File): boolean {
  const mime = file.type.toLowerCase();
  if (mime === 'image/png' || mime === 'image/jpeg' || mime === 'image/jpg' || mime === 'image/webp') {
    return true;
  }
  const lower = file.name.toLowerCase();
  return ['.png', '.jpg', '.jpeg', '.webp'].some((ext) => lower.endsWith(ext));
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Failed to read image file.'));
      }
    };
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.readAsDataURL(file);
  });
}

function measureImageDimensions(dataUrl: string): Promise<{ width: number; height: number }> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const w = img.naturalWidth || 240;
      const h = img.naturalHeight || 160;
      resolve({ width: w, height: h });
    };
    img.onerror = () => resolve({ width: 240, height: 160 });
    img.src = dataUrl;
  });
}

export function getFittedNodeDimensions(
  naturalW: number,
  naturalH: number,
  maxDimension = 260
): { width: number; height: number } {
  if (!naturalW || !naturalH) return { width: 224, height: 160 };
  const ratio = naturalW / naturalH;
  let width = naturalW;
  let height = naturalH;
  if (width > maxDimension || height > maxDimension) {
    if (ratio >= 1) {
      width = maxDimension;
      height = Math.round(maxDimension / ratio);
    } else {
      height = maxDimension;
      width = Math.round(maxDimension * ratio);
    }
  }
  return {
    width: Math.max(80, Math.round(width)),
    height: Math.max(64, Math.round(height)),
  };
}

export const imageService = {
  async saveImageFile(file: File): Promise<StoredImageAsset> {
    if (!isValidImageFile(file)) {
      throw new Error(`Unsupported file "${file.name}". Use PNG, JPG, JPEG, SVG, or WebP.`);
    }

    const dataUrl = await readFileAsDataUrl(file);
    const { width, height } = await measureImageDimensions(dataUrl);
    const asset: StoredImageAsset = {
      id: generateId('img'),
      name: file.name || `pasted-image-${Date.now()}.png`,
      mimeType: file.type || 'image/png',
      dataUrl,
      width,
      height,
      sizeBytes: file.size,
      createdAt: Date.now(),
    };
    await db.images.add(asset);
    return asset;
  },

  async saveImageFiles(
    files: File[]
  ): Promise<{ saved: StoredImageAsset[]; rejected: string[] }> {
    const saved: StoredImageAsset[] = [];
    const rejected: string[] = [];

    for (const file of files) {
      if (!isValidImageFile(file)) {
        rejected.push(file.name || 'unknown');
        continue;
      }
      try {
        const asset = await this.saveImageFile(file);
        saved.push(asset);
      } catch {
        rejected.push(file.name || 'unknown');
      }
    }

    return { saved, rejected };
  },

  async getAllImages(): Promise<StoredImageAsset[]> {
    return db.images.orderBy('createdAt').reverse().toArray();
  },

  async getImageById(id: string): Promise<StoredImageAsset | undefined> {
    return db.images.get(id);
  },

  async deleteImage(id: string): Promise<void> {
    await db.images.delete(id);
  },

  async getUsedImageIds(): Promise<Set<string>> {
    const diagrams = await db.diagrams.toArray();
    const used = new Set<string>();
    for (const d of diagrams) {
      for (const node of d.nodes || []) {
        if (node.data?.imageId) used.add(node.data.imageId);
      }
      if (d.canvasSettings?.backgroundConfig?.imageId) {
        used.add(d.canvasSettings.backgroundConfig.imageId);
      }
    }
    return used;
  },

  async deleteUnusedImages(extraActiveIds: string[] = []): Promise<number> {
    const [all, used] = await Promise.all([this.getAllImages(), this.getUsedImageIds()]);
    extraActiveIds.forEach((id) => used.add(id));
    const unusedIds = all.filter((img) => !used.has(img.id)).map((img) => img.id);
    if (unusedIds.length > 0) {
      await db.images.bulkDelete(unusedIds);
    }
    return unusedIds.length;
  },

  async upsertImagesFromBackup(assets?: StoredImageAsset[]): Promise<void> {
    if (!assets || assets.length === 0) return;
    const sanitized = assets.filter(
      (a) =>
        a &&
        typeof a.id === 'string' &&
        typeof a.dataUrl === 'string' &&
        a.dataUrl.startsWith('data:image/')
    );
    if (sanitized.length > 0) {
      await db.images.bulkPut(sanitized);
    }
  },
};
