const DB_NAME = 'waifu_chess_media_v1';
const DB_VERSION = 2;
const STORE_NAME = 'media';
const PRESETS_STORE = 'presets';

const IDB_PREFIX = 'idb:';

// In-memory fallback when IndexedDB is unavailable (e.g., private mode / tests)
const memoryFallback = new Map<string, string>();
const libraryFallback = new Map<string, unknown>();

let dbPromise: Promise<IDBDatabase | null> | null = null;

function openMediaDb(): Promise<IDBDatabase | null> {
  if (typeof window === 'undefined' || !('indexedDB' in window)) {
    return Promise.resolve(null);
  }
  if (dbPromise) return dbPromise;

  dbPromise = new Promise((resolve) => {
    try {
      const request = window.indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME);
        }
        if (!db.objectStoreNames.contains(PRESETS_STORE)) {
          db.createObjectStore(PRESETS_STORE);
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => {
        console.error('[mediaStore] Failed to open IndexedDB:', request.error);
        resolve(null);
      };
      request.onblocked = () => {
        console.error('[mediaStore] IndexedDB open blocked by another tab.');
        resolve(null);
      };
    } catch (err) {
      console.error('[mediaStore] Exception opening IndexedDB:', err);
      resolve(null);
    }
  });
  return dbPromise;
}

export function isIdbRef(value?: string | null): value is string {
  return Boolean(value && value.startsWith(IDB_PREFIX));
}

export function getIdbKey(ref: string): string {
  return ref.slice(IDB_PREFIX.length);
}

export function makeIdbRef(key: string): string {
  return `${IDB_PREFIX}${key}`;
}

export async function putMediaData(key: string, dataUrl: string): Promise<string> {
  memoryFallback.set(key, dataUrl);
  const db = await openMediaDb();
  if (!db) {
    console.warn('[mediaStore] IndexedDB unavailable; falling back to inline data URL for key:', key);
    return dataUrl;
  }
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      store.put(dataUrl, key);
      tx.oncomplete = () => resolve(makeIdbRef(key));
      tx.onerror = () => {
        console.error('[mediaStore] Failed saving media to IndexedDB:', key, tx.error);
        resolve(dataUrl);
      };
      tx.onabort = () => {
        console.error('[mediaStore] Aborted saving media to IndexedDB:', key, tx.error);
        resolve(dataUrl);
      };
    } catch (err) {
      console.error('[mediaStore] Exception saving media to IndexedDB:', key, err);
      resolve(dataUrl);
    }
  });
}

export async function getMediaData(refOrKey: string): Promise<string | null> {
  const key = isIdbRef(refOrKey) ? getIdbKey(refOrKey) : refOrKey;
  if (memoryFallback.has(key)) {
    return memoryFallback.get(key) ?? null;
  }
  const db = await openMediaDb();
  if (!db) return null;

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(key);
      req.onsuccess = () => {
        const result = typeof req.result === 'string' ? req.result : null;
        if (result) memoryFallback.set(key, result);
        resolve(result);
      };
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function deleteMediaData(refOrKey: string): Promise<void> {
  const key = isIdbRef(refOrKey) ? getIdbKey(refOrKey) : refOrKey;
  memoryFallback.delete(key);
  const db = await openMediaDb();
  if (!db) return;

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

export async function exportAllMedia(): Promise<Record<string, string>> {
  const out: Record<string, string> = {};
  memoryFallback.forEach((v, k) => {
    out[k] = v;
  });

  const db = await openMediaDb();
  if (!db) return out;

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.openCursor();
      req.onsuccess = () => {
        const cursor = req.result;
        if (cursor) {
          if (typeof cursor.value === 'string') {
            out[String(cursor.key)] = cursor.value;
          }
          cursor.continue();
        } else {
          resolve(out);
        }
      };
      req.onerror = () => resolve(out);
    } catch {
      resolve(out);
    }
  });
}

export async function importAllMedia(
  mediaMap: Record<string, string>
): Promise<number> {
  let count = 0;
  for (const [key, dataUrl] of Object.entries(mediaMap)) {
    if (typeof dataUrl === 'string' && dataUrl.startsWith('data:')) {
      await putMediaData(key, dataUrl);
      count += 1;
    }
  }
  return count;
}

export interface OrphanCleanupResult {
  totalKeys: number;
  orphanCount: number;
  freedBytes: number;
}

export async function cleanupOrphanMedia(
  referencedRefs: Set<string>
): Promise<OrphanCleanupResult> {
  const referencedKeys = new Set<string>();
  referencedRefs.forEach((ref) => {
    if (isIdbRef(ref)) referencedKeys.add(getIdbKey(ref));
  });

  let totalKeys = 0;
  let orphanCount = 0;
  let freedBytes = 0;

  const db = await openMediaDb();
  if (!db) {
    memoryFallback.forEach((val, key) => {
      totalKeys += 1;
      if (!referencedKeys.has(key)) {
        orphanCount += 1;
        freedBytes += Math.round((val.length * 3) / 4);
        memoryFallback.delete(key);
      }
    });
    return { totalKeys, orphanCount, freedBytes };
  }

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const req = store.openCursor();
      req.onsuccess = () => {
        const cursor = req.result;
        if (cursor) {
          totalKeys += 1;
          const key = String(cursor.key);
          if (!referencedKeys.has(key)) {
            orphanCount += 1;
            const raw = typeof cursor.value === 'string' ? cursor.value : '';
            freedBytes += Math.round((raw.length * 3) / 4);
            cursor.delete();
            memoryFallback.delete(key);
          }
          cursor.continue();
        } else {
          resolve({ totalKeys, orphanCount, freedBytes });
        }
      };
      req.onerror = () => resolve({ totalKeys, orphanCount, freedBytes });
    } catch {
      resolve({ totalKeys, orphanCount, freedBytes });
    }
  });
}

export async function clearUnusedMedia(referencedRefs: Set<string>): Promise<void> {
  await cleanupOrphanMedia(referencedRefs);
}

export interface LoadedMediaFile {
  dataUrl: string;
  mimeType: string;
  bytes: number;
  isAnimatedOrVector: boolean;
  warning?: string;
}

const SOFT_WARN_BYTES = 2.5 * 1024 * 1024; // 2.5 MB
const HARD_WARN_BYTES = 6 * 1024 * 1024; // 6 MB

/**
 * Reads an uploaded image/SVG/GIF file cleanly while preserving GIF animation
 * and SVG crispness (never draws GIF/SVG through a canvas).
 * Static raster images larger than maxSize are optionally downscaled.
 */
export function loadImageFilePreservingGif(
  file: File,
  options: { maxDim?: number; preserveOriginal?: boolean; quality?: number } = {}
): Promise<LoadedMediaFile> {
  const mime = (file.type || '').toLowerCase();
  const nameLower = file.name.toLowerCase();
  const isGif = mime === 'image/gif' || nameLower.endsWith('.gif');
  const isSvg = mime === 'image/svg+xml' || nameLower.endsWith('.svg');

  const sizeWarning =
    file.size >= HARD_WARN_BYTES
      ? `File khá nặng (${(file.size / (1024 * 1024)).toFixed(1)}MB). Có thể làm chậm trình duyệt khi mở nhiều GIF/ảnh cùng lúc.`
      : file.size >= SOFT_WARN_BYTES
        ? `File hơi lớn (${(file.size / (1024 * 1024)).toFixed(1)}MB) — đã lưu an toàn vào IndexedDB.`
        : undefined;

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Không thể đọc tệp ảnh này.'));
    reader.onload = () => {
      const rawUrl = String(reader.result || '');
      if (isGif || isSvg || options.preserveOriginal) {
        resolve({
          dataUrl: rawUrl,
          mimeType: mime || (isGif ? 'image/gif' : isSvg ? 'image/svg+xml' : 'image/png'),
          bytes: file.size,
          isAnimatedOrVector: isGif || isSvg,
          warning: sizeWarning
        });
        return;
      }

      const maxDim = options.maxDim ?? 900;
      const img = new Image();
      img.onerror = () =>
        resolve({
          dataUrl: rawUrl,
          mimeType: mime || 'image/png',
          bytes: file.size,
          isAnimatedOrVector: false,
          warning: sizeWarning
        });
      img.onload = () => {
        const largest = Math.max(img.width, img.height);
        if (largest <= maxDim) {
          resolve({
            dataUrl: rawUrl,
            mimeType: mime || 'image/png',
            bytes: file.size,
            isAnimatedOrVector: false,
            warning: sizeWarning
          });
          return;
        }
        const scale = maxDim / largest;
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve({
            dataUrl: rawUrl,
            mimeType: mime || 'image/png',
            bytes: file.size,
            isAnimatedOrVector: false,
            warning: sizeWarning
          });
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const outMime =
          mime === 'image/png' || mime === 'image/webp' ? mime : 'image/jpeg';
        const dataUrl =
          outMime === 'image/png'
            ? canvas.toDataURL('image/png')
            : canvas.toDataURL(outMime, options.quality ?? 0.86);
        resolve({
          dataUrl,
          mimeType: outMime,
          bytes: Math.round((dataUrl.length * 3) / 4),
          isAnimatedOrVector: false,
          warning: sizeWarning
        });
      };
      img.src = rawUrl;
    };
    reader.readAsDataURL(file);
  });
}

export async function estimateMediaStorageBytes(): Promise<number> {
  const all = await exportAllMedia();
  let total = 0;
  for (const dataUrl of Object.values(all)) {
    total += Math.round((dataUrl.length * 3) / 4);
  }
  return total;
}

export async function putLibraryRecord<T>(key: string, value: T): Promise<void> {
  libraryFallback.set(key, value);
  const db = await openMediaDb();
  if (!db || !db.objectStoreNames.contains(PRESETS_STORE)) return;

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(PRESETS_STORE, 'readwrite');
      tx.objectStore(PRESETS_STORE).put(value, key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

export async function getLibraryRecord<T>(key: string): Promise<T | null> {
  if (libraryFallback.has(key)) {
    return libraryFallback.get(key) as T;
  }
  const db = await openMediaDb();
  if (!db || !db.objectStoreNames.contains(PRESETS_STORE)) return null;

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(PRESETS_STORE, 'readonly');
      const req = tx.objectStore(PRESETS_STORE).get(key);
      req.onsuccess = () => {
        const val = req.result as T | undefined;
        if (val !== undefined) {
          libraryFallback.set(key, val);
          resolve(val);
        } else {
          resolve(null);
        }
      };
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}
