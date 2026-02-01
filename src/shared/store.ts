import type { FollowUpItem } from './types';

let items: FollowUpItem[] = [];

export function getItems(): FollowUpItem[] {
  return [...items];
}

export function addItem(item: FollowUpItem): void {
  items.push(item);
}

export function deleteItem(id: string): void {
  items = items.filter(item => item.id !== id);
}

export function clearAll(): void {
  items = [];
}

export function getItemCount(): number {
  return items.length;
}

export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
}

export function generateMarkdown(itemList: FollowUpItem[], myFollowUpLabel: string, continuePrompt: string): string {
  if (itemList.length === 0) {
    return '';
  }

  const sections = itemList.map(item => {
    const quotedText = item.selectedText
      .split('\n')
      .map(line => `> ${line}`)
      .join('\n');
    return `${quotedText}\n\n${myFollowUpLabel}: ${item.comment}`;
  });

  return sections.join('\n\n---\n\n') + '\n\n---\n\n' + continuePrompt;
}

// For testing purposes
export function _resetStore(): void {
  items = [];
}
