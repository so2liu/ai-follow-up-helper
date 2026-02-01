import type { FollowUpItem } from './types';
import { loadPageItems, savePageItems, clearPageItems } from './storage';

let items: FollowUpItem[] = [];
let initialized = false;

export async function initStore(url?: string): Promise<FollowUpItem[]> {
  items = await loadPageItems(url);
  initialized = true;
  return items;
}

export function getItems(): FollowUpItem[] {
  return [...items];
}

export async function addItem(item: FollowUpItem): Promise<void> {
  items.push(item);
  await savePageItems(items);
}

export async function deleteItem(id: string): Promise<void> {
  items = items.filter((item) => item.id !== id);
  await savePageItems(items);
}

export async function clearAll(): Promise<void> {
  items = [];
  await clearPageItems();
}

export function getItemCount(): number {
  return items.length;
}

export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
}

export function generateMarkdown(
  itemList: FollowUpItem[],
  myFollowUpLabel: string,
  continuePrompt: string
): string {
  if (itemList.length === 0) {
    return '';
  }

  const sections = itemList.map((item) => {
    const quotedText = item.selectedText
      .split('\n')
      .map((line) => `> ${line}`)
      .join('\n');
    return `${quotedText}\n\n${myFollowUpLabel}: ${item.comment}`;
  });

  return continuePrompt + '\n\n---\n\n' + sections.join('\n\n---\n\n');
}

export function isInitialized(): boolean {
  return initialized;
}

// For testing purposes
export function _resetStore(): void {
  items = [];
  initialized = false;
}
