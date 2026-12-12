import type {
  ParaPaneProjectFile,
  ParaPaneWorkspaceBackup,
  SavedCardRecord,
  VaultAssetCategory,
  VaultAssetRecord,
} from '../types/card';
import { deserializeProject, PROJECT_SCHEMA, serializeProject } from './projectSerializer';

export const WORKSPACE_BACKUP_SCHEMA = 'parapane.workspace.v1' as const;

const DB_NAME = 'parapane_studio_db';
const DB_VERSION = 2;
const STORE_CARDS = 'cards';
const STORE_ASSETS = 'assets';
const STORE_DRAFTS = 'drafts';

// Fallback in-memory stores when IndexedDB is unavailable (e.g., private browsing or Node tests)
const memoryCards = new Map<string, SavedCardRecord>();
const memoryAssets = new Map<string, VaultAssetRecord>();
let memoryAutoDraft: ParaPaneProjectFile | null = null;

export function generateResourceId(prefix: 'card' | 'asset'): string {
  const rand =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().slice(0, 8)
      : Math.random().toString(36).slice(2, 10);
  return `${prefix}_${Date.now().toString(36)}_${rand}`;
}

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  if (bytes < 1024) return `${Math.round(bytes)} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function estimateDataUrlBytes(str: string): number {
  if (!str) return 0;
  const comma = str.indexOf(',');
  if (comma >= 0 && str.slice(0, comma).includes(';base64')) {
    return Math.round(((str.length - comma - 1) * 3) / 4);
  }
  return str.length;
}

export function filterSavedCards(cards: SavedCardRecord[], query: string): SavedCardRecord[] {
  const q = query.trim().toLowerCase();
  const sorted = [...cards].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  if (!q) return sorted;
  return sorted.filter((c) => {
    const fields = [
      c.name,
      c.project.copy?.title ?? '',
      c.project.copy?.subtitle ?? '',
      c.project.copy?.tag ?? '',
      c.project.template ?? '',
    ];
    return fields.some((f) => f.toLowerCase().includes(q));
  });
}

export function filterVaultAssets(
  assets: VaultAssetRecord[],
  category: VaultAssetCategory,
  query: string
): VaultAssetRecord[] {
  const q = query.trim().toLowerCase();
  return [...assets]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .filter((a) => {
      if (category !== 'all' && a.category !== category) return false;
      if (!q) return true;
      return a.name.toLowerCase().includes(q) || a.category.toLowerCase().includes(q);
    });
}

export function serializeWorkspaceBackup(
  cards: SavedCardRecord[],
  assets: VaultAssetRecord[],
  now = new Date()
): ParaPaneWorkspaceBackup {
  return {
    schema: WORKSPACE_BACKUP_SCHEMA,
    exportedAt: now.toISOString(),
    cards,
    assets,
  };
}

export interface WorkspaceBackupParseOk {
  ok: true;
  cards: SavedCardRecord[];
  assets: VaultAssetRecord[];
}

export interface WorkspaceBackupParseErr {
  ok: false;
  error: string;
}

export function parseWorkspaceBackup(
  rawJson: string
): WorkspaceBackupParseOk | WorkspaceBackupParseErr {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    return { ok: false, error: 'Invalid JSON format' };
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return { ok: false, error: 'Backup must be a JSON object' };
  }

  const obj = parsed as Record<string, unknown>;

  // Also allow importing a single .parapane.json card seamlessly!
  if (obj.schema === PROJECT_SCHEMA) {
    const single = deserializeProject(rawJson);
    if (!single.ok) return { ok: false, error: single.error };
    const now = new Date().toISOString();
    const record: SavedCardRecord = {
      id: generateResourceId('card'),
      name: single.project.copy.title || 'Imported Card',
      createdAt: now,
      updatedAt: now,
      thumbnailUrl: single.project.layers.l3.sourceUrl ?? null,
      project: serializeProject(single.project),
    };
    return { ok: true, cards: [record], assets: [] };
  }

  if (obj.schema !== WORKSPACE_BACKUP_SCHEMA) {
    return { ok: false, error: `Unsupported workspace schema: ${String(obj.schema ?? 'missing')}` };
  }

  const rawCards = Array.isArray(obj.cards) ? obj.cards : [];
  const rawAssets = Array.isArray(obj.assets) ? obj.assets : [];

  const validCards: SavedCardRecord[] = [];
  for (const item of rawCards) {
    if (!item || typeof item !== 'object') continue;
    const rec = item as Partial<SavedCardRecord>;
    if (!rec.project || rec.project.schema !== PROJECT_SCHEMA) continue;
    const now = new Date().toISOString();
    validCards.push({
      id: typeof rec.id === 'string' && rec.id.trim() ? rec.id : generateResourceId('card'),
      name:
        typeof rec.name === 'string' && rec.name.trim()
          ? rec.name.trim().slice(0, 60)
          : rec.project.copy?.title || 'Untitled Card',
      createdAt: typeof rec.createdAt === 'string' ? rec.createdAt : now,
      updatedAt: typeof rec.updatedAt === 'string' ? rec.updatedAt : now,
      thumbnailUrl: typeof rec.thumbnailUrl === 'string' ? rec.thumbnailUrl : null,
      project: rec.project,
    });
  }

  const validCategories: VaultAssetRecord['category'][] = ['l1', 'l2', 'l3', 'l4', 'svg'];
  const validAssets: VaultAssetRecord[] = [];
  for (const item of rawAssets) {
    if (!item || typeof item !== 'object') continue;
    const rec = item as Partial<VaultAssetRecord>;
    if (typeof rec.dataUrl !== 'string' && typeof rec.svgText !== 'string') continue;
    const cat = validCategories.includes(rec.category as VaultAssetRecord['category'])
      ? (rec.category as VaultAssetRecord['category'])
      : 'l3';
    validAssets.push({
      id: typeof rec.id === 'string' && rec.id.trim() ? rec.id : generateResourceId('asset'),
      name:
        typeof rec.name === 'string' && rec.name.trim()
          ? rec.name.trim().slice(0, 80)
          : 'Asset',
      category: cat,
      mimeType: typeof rec.mimeType === 'string' ? rec.mimeType : 'image/png',
      dataUrl: typeof rec.dataUrl === 'string' ? rec.dataUrl : '',
      ...(typeof rec.svgText === 'string' ? { svgText: rec.svgText } : {}),
      sizeBytes:
        typeof rec.sizeBytes === 'number' && Number.isFinite(rec.sizeBytes)
          ? rec.sizeBytes
          : estimateDataUrlBytes(rec.dataUrl ?? rec.svgText ?? ''),
      createdAt: typeof rec.createdAt === 'string' ? rec.createdAt : new Date().toISOString(),
    });
  }

  return { ok: true, cards: validCards, assets: validAssets };
}

function hasIndexedDb(): boolean {
  return typeof window !== 'undefined' && typeof window.indexedDB !== 'undefined';
}

let cachedDbPromise: Promise<IDBDatabase> | null = null;

function openStudioDb(): Promise<IDBDatabase> {
  if (cachedDbPromise) return cachedDbPromise;
  cachedDbPromise = new Promise((resolve, reject) => {
    const req = window.indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_CARDS)) {
        db.createObjectStore(STORE_CARDS, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORE_ASSETS)) {
        db.createObjectStore(STORE_ASSETS, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORE_DRAFTS)) {
        db.createObjectStore(STORE_DRAFTS, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => {
      const db = req.result;
      db.onversionchange = () => {
        db.close();
        cachedDbPromise = null;
      };
      db.onclose = () => {
        cachedDbPromise = null;
      };
      resolve(db);
    };
    req.onerror = () => {
      cachedDbPromise = null;
      reject(req.error ?? new Error('Failed to open IndexedDB'));
    };
  });
  return cachedDbPromise;
}

async function idbGetAll<T>(storeName: string): Promise<T[]> {
  const db = await openStudioDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readonly');
    const store = tx.objectStore(storeName);
    const req = store.getAll();
    req.onsuccess = () => resolve((req.result as T[]) ?? []);
    req.onerror = () => reject(req.error);
  });
}

async function idbPut<T>(storeName: string, record: T): Promise<void> {
  const db = await openStudioDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readwrite');
    tx.objectStore(storeName).put(record);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

async function idbDelete(storeName: string, id: string): Promise<void> {
  const db = await openStudioDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readwrite');
    tx.objectStore(storeName).delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function listSavedCards(): Promise<SavedCardRecord[]> {
  if (!hasIndexedDb()) {
    return filterSavedCards(Array.from(memoryCards.values()), '');
  }
  try {
    const rows = await idbGetAll<SavedCardRecord>(STORE_CARDS);
    return filterSavedCards(rows, '');
  } catch {
    return filterSavedCards(Array.from(memoryCards.values()), '');
  }
}

export async function saveCardRecord(record: SavedCardRecord): Promise<void> {
  memoryCards.set(record.id, record);
  if (!hasIndexedDb()) return;
  await idbPut(STORE_CARDS, record);
}

export async function deleteCardRecord(id: string): Promise<void> {
  memoryCards.delete(id);
  if (!hasIndexedDb()) return;
  await idbDelete(STORE_CARDS, id);
}

export async function listVaultAssets(): Promise<VaultAssetRecord[]> {
  if (!hasIndexedDb()) {
    return filterVaultAssets(Array.from(memoryAssets.values()), 'all', '');
  }
  try {
    const rows = await idbGetAll<VaultAssetRecord>(STORE_ASSETS);
    return filterVaultAssets(rows, 'all', '');
  } catch {
    return filterVaultAssets(Array.from(memoryAssets.values()), 'all', '');
  }
}

export async function saveVaultAsset(record: VaultAssetRecord): Promise<void> {
  memoryAssets.set(record.id, record);
  if (!hasIndexedDb()) return;
  await idbPut(STORE_ASSETS, record);
}

export async function deleteVaultAsset(id: string): Promise<void> {
  memoryAssets.delete(id);
  if (!hasIndexedDb()) return;
  await idbDelete(STORE_ASSETS, id);
}

interface DraftEnvelope {
  id: string;
  file: ParaPaneProjectFile;
}

export async function saveAutoDraftRecord(file: ParaPaneProjectFile): Promise<void> {
  memoryAutoDraft = file;
  if (!hasIndexedDb()) return;
  await idbPut<DraftEnvelope>(STORE_DRAFTS, { id: 'active', file });
}

export async function loadAutoDraftRecord(): Promise<ParaPaneProjectFile | null> {
  if (!hasIndexedDb()) {
    return memoryAutoDraft;
  }
  try {
    const db = await openStudioDb();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_DRAFTS, 'readonly');
      const req = tx.objectStore(STORE_DRAFTS).get('active');
      req.onsuccess = () => {
        const row = req.result as DraftEnvelope | undefined;
        resolve(row?.file ?? memoryAutoDraft);
      };
      req.onerror = () => reject(req.error);
    });
  } catch {
    return memoryAutoDraft;
  }
}
