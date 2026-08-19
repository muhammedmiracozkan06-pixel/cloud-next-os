import { FSItem, SystemSettings, StickyNote } from '../types';

const DB_NAME = 'CloudNextOS_DB';
const DB_VERSION = 1;

const STORES = {
  FILES: 'vfs_files',
  SETTINGS: 'system_settings',
  STICKY_NOTES: 'sticky_notes',
};

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !window.indexedDB) {
      reject(new Error('IndexedDB is not supported in this environment'));
      return;
    }

    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;

      // Virtual File System Store
      if (!db.objectStoreNames.contains(STORES.FILES)) {
        db.createObjectStore(STORES.FILES, { keyPath: 'id' });
      }

      // Settings Store
      if (!db.objectStoreNames.contains(STORES.SETTINGS)) {
        db.createObjectStore(STORES.SETTINGS, { keyPath: 'key' });
      }

      // Sticky Notes Store
      if (!db.objectStoreNames.contains(STORES.STICKY_NOTES)) {
        db.createObjectStore(STORES.STICKY_NOTES, { keyPath: 'id' });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

/**
 * Save all Virtual File System items to IndexedDB
 */
export async function saveFileSystemToIDB(items: FSItem[]): Promise<void> {
  try {
    const db = await openDatabase();
    const tx = db.transaction(STORES.FILES, 'readwrite');
    const store = tx.objectStore(STORES.FILES);

    // Clear and re-populate
    await new Promise<void>((resolve, reject) => {
      const clearReq = store.clear();
      clearReq.onsuccess = () => resolve();
      clearReq.onerror = () => reject(clearReq.error);
    });

    for (const item of items) {
      store.put(item);
    }

    await new Promise<void>((resolve, reject) => {
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch (err) {
    console.warn('IndexedDB VFS Save error, falling back to localStorage:', err);
    try {
      localStorage.setItem('cloud_next_os_vfs_v39', JSON.stringify(items));
    } catch {}
  }
}

/**
 * Load all Virtual File System items from IndexedDB
 */
export async function loadFileSystemFromIDB(): Promise<FSItem[] | null> {
  try {
    const db = await openDatabase();
    const tx = db.transaction(STORES.FILES, 'readonly');
    const store = tx.objectStore(STORES.FILES);

    return new Promise((resolve) => {
      const request = store.getAll();
      request.onsuccess = () => {
        const results = request.result;
        if (Array.isArray(results) && results.length > 0) {
          resolve(results as FSItem[]);
        } else {
          resolve(null);
        }
      };
      request.onerror = () => resolve(null);
    });
  } catch (err) {
    console.warn('IndexedDB VFS Load error:', err);
    return null;
  }
}

/**
 * Save System Settings to IndexedDB
 */
export async function saveSettingsToIDB(settings: SystemSettings): Promise<void> {
  try {
    const db = await openDatabase();
    const tx = db.transaction(STORES.SETTINGS, 'readwrite');
    const store = tx.objectStore(STORES.SETTINGS);
    store.put({ key: 'main_settings', value: settings });
    await new Promise<void>((resolve, reject) => {
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch (err) {
    console.warn('IndexedDB Settings Save error:', err);
  }
}

/**
 * Load System Settings from IndexedDB
 */
export async function loadSettingsFromIDB(): Promise<SystemSettings | null> {
  try {
    const db = await openDatabase();
    const tx = db.transaction(STORES.SETTINGS, 'readonly');
    const store = tx.objectStore(STORES.SETTINGS);

    return new Promise((resolve) => {
      const request = store.get('main_settings');
      request.onsuccess = () => {
        if (request.result && request.result.value) {
          resolve(request.result.value as SystemSettings);
        } else {
          resolve(null);
        }
      };
      request.onerror = () => resolve(null);
    });
  } catch (err) {
    console.warn('IndexedDB Settings Load error:', err);
    return null;
  }
}

/**
 * Save Sticky Notes to IndexedDB
 */
export async function saveStickyNotesToIDB(notes: StickyNote[]): Promise<void> {
  try {
    const db = await openDatabase();
    const tx = db.transaction(STORES.STICKY_NOTES, 'readwrite');
    const store = tx.objectStore(STORES.STICKY_NOTES);

    store.clear();
    for (const note of notes) {
      store.put(note);
    }
  } catch (err) {
    console.warn('IndexedDB Sticky Notes Save error:', err);
  }
}

/**
 * Load Sticky Notes from IndexedDB
 */
export async function loadStickyNotesFromIDB(): Promise<StickyNote[] | null> {
  try {
    const db = await openDatabase();
    const tx = db.transaction(STORES.STICKY_NOTES, 'readonly');
    const store = tx.objectStore(STORES.STICKY_NOTES);

    return new Promise((resolve) => {
      const request = store.getAll();
      request.onsuccess = () => {
        if (Array.isArray(request.result) && request.result.length > 0) {
          resolve(request.result as StickyNote[]);
        } else {
          resolve(null);
        }
      };
      request.onerror = () => resolve(null);
    });
  } catch (err) {
    return null;
  }
}

/**
 * Completely wipe all IndexedDB stores and LocalStorage for fresh reset
 */
export async function resetAllIndexedDB(): Promise<void> {
  try {
    const db = await openDatabase();
    const tx = db.transaction([STORES.FILES, STORES.SETTINGS, STORES.STICKY_NOTES], 'readwrite');
    tx.objectStore(STORES.FILES).clear();
    tx.objectStore(STORES.SETTINGS).clear();
    tx.objectStore(STORES.STICKY_NOTES).clear();

    await new Promise<void>((resolve) => {
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  } catch (e) {
    console.warn('Error clearing IDB during reset:', e);
  }

  try {
    localStorage.removeItem('cloud_next_os_vfs_v39');
    localStorage.removeItem('cloud_next_os_settings_v39');
    localStorage.removeItem('cloud_next_os_sticky_v39');
  } catch {}
}

