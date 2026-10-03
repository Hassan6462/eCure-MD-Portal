// src/lib/workstationSecurity.ts
// Handles office workstation hardware token generation, IndexedDB + localStorage storage,
// SHA-256 hash calculation, and mobile device detection.

const TOKEN_STORAGE_KEY = 'ecure_workstation_secret_token';
const DB_NAME = 'eCureSecurityDB';
const DB_STORE = 'workstation_credentials';

// IndexedDB Helper
function openIndexedDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = (e: any) => {
      const db = e.target.result;
      if (!db.objectStoreNames.contains(DB_STORE)) {
        db.createObjectStore(DB_STORE);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function storeWorkstationToken(token: string): Promise<void> {
  // 1. LocalStorage
  try {
    localStorage.setItem(TOKEN_STORAGE_KEY, token);
  } catch (e) {
    console.warn('LocalStorage save failed:', e);
  }

  // 2. IndexedDB (redundant secure browser storage)
  try {
    const db = await openIndexedDB();
    const tx = db.transaction(DB_STORE, 'readwrite');
    tx.objectStore(DB_STORE).put(token, 'active_token');
  } catch (e) {
    console.warn('IndexedDB save failed:', e);
  }
}

export async function getWorkstationToken(): Promise<string | null> {
  // Check localStorage first
  let token: string | null = null;
  try {
    token = localStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {}

  if (token) return token;

  // Fallback to IndexedDB
  try {
    const db = await openIndexedDB();
    return new Promise((resolve) => {
      const tx = db.transaction(DB_STORE, 'readonly');
      const req = tx.objectStore(DB_STORE).get('active_token');
      req.onsuccess = () => {
        const val = req.result;
        if (val) {
          // Restore to localStorage
          try { localStorage.setItem(TOKEN_STORAGE_KEY, val); } catch {}
          resolve(val);
        } else {
          resolve(null);
        }
      };
      req.onerror = () => resolve(null);
    });
  } catch {
    return null;
  }
}

export async function clearWorkstationToken(): Promise<void> {
  try { localStorage.removeItem(TOKEN_STORAGE_KEY); } catch {}
  try {
    const db = await openIndexedDB();
    const tx = db.transaction(DB_STORE, 'readwrite');
    tx.objectStore(DB_STORE).delete('active_token');
  } catch {}
}

export async function computeSha256(text: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(text);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
}

export function isMobileOrTouchOnly(): { isMobile: boolean; reason?: string } {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') {
    return { isMobile: false };
  }

  const ua = navigator.userAgent || '';
  const mobileRegex = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i;

  if (mobileRegex.test(ua)) {
    return {
      isMobile: true,
      reason: 'Mobile or handheld operating system detected. Attendance can only be recorded from an office desktop workstation.'
    };
  }

  // Detect touch-only tablet screens with no precise mouse pointer
  const isTouchScreen = 'ontouchstart' in window || navigator.maxTouchPoints > 1;
  const isFinePointer = window.matchMedia && window.matchMedia('(pointer: fine)').matches;

  if (isTouchScreen && !isFinePointer) {
    return {
      isMobile: true,
      reason: 'Touchscreen tablet device detected without hardware desktop pointer.'
    };
  }

  return { isMobile: false };
}
