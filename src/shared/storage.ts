import type { FollowUpItem, StoredPageData } from './types';

const ITEMS_PREFIX = 'ai-follow-up-items-';
const MAX_PAGES = 50;
const MAX_AGE_MS = 30 * 24 * 60 * 60 * 1000; // 30 days

export function getPageKey(url?: string): string {
  try {
    const targetUrl = url || window.location.href;
    const parsed = new URL(targetUrl);
    return `${ITEMS_PREFIX}${parsed.origin}${parsed.pathname}`;
  } catch {
    return `${ITEMS_PREFIX}unknown`;
  }
}

export async function loadPageItems(url?: string): Promise<FollowUpItem[]> {
  try {
    const key = getPageKey(url);
    const result = await chrome.storage.local.get(key);
    const data = result[key] as StoredPageData | undefined;
    if (data && data.items) {
      return data.items;
    }
    return [];
  } catch {
    return [];
  }
}

export async function savePageItems(
  items: FollowUpItem[],
  url?: string
): Promise<void> {
  try {
    const key = getPageKey(url);
    const data: StoredPageData = {
      items,
      lastUpdated: Date.now(),
    };
    await chrome.storage.local.set({ [key]: data });
    await cleanupOldPages();
  } catch {
    // Ignore storage errors
  }
}

export async function clearPageItems(url?: string): Promise<void> {
  try {
    const key = getPageKey(url);
    await chrome.storage.local.remove(key);
  } catch {
    // Ignore storage errors
  }
}

async function cleanupOldPages(): Promise<void> {
  try {
    const all = await chrome.storage.local.get(null);
    const pageEntries: Array<{ key: string; lastUpdated: number }> = [];

    for (const [key, value] of Object.entries(all)) {
      if (key.startsWith(ITEMS_PREFIX)) {
        const data = value as StoredPageData;
        pageEntries.push({ key, lastUpdated: data.lastUpdated || 0 });
      }
    }

    const now = Date.now();
    const keysToRemove: string[] = [];

    // Remove pages older than MAX_AGE_MS
    for (const entry of pageEntries) {
      if (now - entry.lastUpdated > MAX_AGE_MS) {
        keysToRemove.push(entry.key);
      }
    }

    // If still over limit, remove oldest
    const remaining = pageEntries.filter((e) => !keysToRemove.includes(e.key));
    if (remaining.length > MAX_PAGES) {
      remaining.sort((a, b) => a.lastUpdated - b.lastUpdated);
      const excess = remaining.length - MAX_PAGES;
      for (let i = 0; i < excess; i++) {
        keysToRemove.push(remaining[i].key);
      }
    }

    if (keysToRemove.length > 0) {
      await chrome.storage.local.remove(keysToRemove);
    }
  } catch {
    // Ignore cleanup errors
  }
}

export function addStorageListener(
  url: string | undefined,
  onItemsChange: (items: FollowUpItem[]) => void
): () => void {
  const key = getPageKey(url);

  const listener = (
    changes: { [key: string]: chrome.storage.StorageChange },
    areaName: string
  ) => {
    if (areaName === 'local' && changes[key]) {
      const data = changes[key].newValue as StoredPageData | undefined;
      onItemsChange(data?.items || []);
    }
  };

  chrome.storage.onChanged.addListener(listener);

  return () => {
    chrome.storage.onChanged.removeListener(listener);
  };
}
