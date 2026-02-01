import { describe, it, expect, beforeEach } from 'vitest';
import {
  getItems,
  addItem,
  deleteItem,
  clearAll,
  getItemCount,
  generateId,
  generateMarkdown,
  _resetStore,
} from '../../src/shared/store';
import type { FollowUpItem } from '../../src/shared/types';

describe('store', () => {
  beforeEach(() => {
    _resetStore();
  });

  describe('getItems', () => {
    it('returns empty array initially', () => {
      expect(getItems()).toEqual([]);
    });

    it('returns copy of items array', () => {
      const item: FollowUpItem = {
        id: '1',
        selectedText: 'test',
        comment: 'comment',
        timestamp: Date.now(),
      };
      addItem(item);
      const items = getItems();
      items.push({ id: '2', selectedText: 'a', comment: 'b', timestamp: 0 });
      expect(getItems()).toHaveLength(1);
    });
  });

  describe('addItem', () => {
    it('adds item to store', () => {
      const item: FollowUpItem = {
        id: '1',
        selectedText: 'test',
        comment: 'comment',
        timestamp: Date.now(),
      };
      addItem(item);
      expect(getItems()).toEqual([item]);
    });

    it('adds multiple items', () => {
      const item1: FollowUpItem = { id: '1', selectedText: 'a', comment: 'b', timestamp: 0 };
      const item2: FollowUpItem = { id: '2', selectedText: 'c', comment: 'd', timestamp: 1 };
      addItem(item1);
      addItem(item2);
      expect(getItems()).toEqual([item1, item2]);
    });
  });

  describe('deleteItem', () => {
    it('deletes item by id', () => {
      const item1: FollowUpItem = { id: '1', selectedText: 'a', comment: 'b', timestamp: 0 };
      const item2: FollowUpItem = { id: '2', selectedText: 'c', comment: 'd', timestamp: 1 };
      addItem(item1);
      addItem(item2);
      deleteItem('1');
      expect(getItems()).toEqual([item2]);
    });

    it('does nothing if id not found', () => {
      const item: FollowUpItem = { id: '1', selectedText: 'a', comment: 'b', timestamp: 0 };
      addItem(item);
      deleteItem('nonexistent');
      expect(getItems()).toEqual([item]);
    });
  });

  describe('clearAll', () => {
    it('clears all items', () => {
      addItem({ id: '1', selectedText: 'a', comment: 'b', timestamp: 0 });
      addItem({ id: '2', selectedText: 'c', comment: 'd', timestamp: 1 });
      clearAll();
      expect(getItems()).toEqual([]);
    });
  });

  describe('getItemCount', () => {
    it('returns 0 for empty store', () => {
      expect(getItemCount()).toBe(0);
    });

    it('returns correct count', () => {
      addItem({ id: '1', selectedText: 'a', comment: 'b', timestamp: 0 });
      addItem({ id: '2', selectedText: 'c', comment: 'd', timestamp: 1 });
      expect(getItemCount()).toBe(2);
    });
  });

  describe('generateId', () => {
    it('generates unique ids', () => {
      const id1 = generateId();
      const id2 = generateId();
      expect(id1).not.toBe(id2);
    });

    it('generates string ids', () => {
      const id = generateId();
      expect(typeof id).toBe('string');
    });
  });
});

describe('generateMarkdown', () => {
  it('returns empty string for empty array', () => {
    const result = generateMarkdown([], 'My follow-up', 'Continue:');
    expect(result).toBe('');
  });

  it('generates correct markdown for single item', () => {
    const items: FollowUpItem[] = [
      { id: '1', selectedText: 'AI said this', comment: 'Why?', timestamp: 0 },
    ];
    const result = generateMarkdown(items, 'My follow-up', 'Please continue:');
    expect(result).toBe(
      '> AI said this\n\nMy follow-up: Why?\n\n---\n\nPlease continue:'
    );
  });

  it('generates correct markdown for multiple items', () => {
    const items: FollowUpItem[] = [
      { id: '1', selectedText: 'First text', comment: 'Comment 1', timestamp: 0 },
      { id: '2', selectedText: 'Second text', comment: 'Comment 2', timestamp: 1 },
    ];
    const result = generateMarkdown(items, 'My follow-up', 'Continue:');
    expect(result).toBe(
      '> First text\n\nMy follow-up: Comment 1\n\n---\n\n> Second text\n\nMy follow-up: Comment 2\n\n---\n\nContinue:'
    );
  });

  it('handles multiline selected text', () => {
    const items: FollowUpItem[] = [
      { id: '1', selectedText: 'Line 1\nLine 2\nLine 3', comment: 'Comment', timestamp: 0 },
    ];
    const result = generateMarkdown(items, 'My follow-up', 'Continue:');
    expect(result).toBe(
      '> Line 1\n> Line 2\n> Line 3\n\nMy follow-up: Comment\n\n---\n\nContinue:'
    );
  });
});
