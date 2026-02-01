import { describe, it, expect } from 'vitest';
import {
  isGetItemsMessage,
  isAddItemMessage,
  isDeleteItemMessage,
  isClearAllMessage,
  isTriggerAddFollowUpMessage,
  isGetItemCountMessage,
} from '../../src/shared/messages';

describe('message type guards', () => {
  describe('isGetItemsMessage', () => {
    it('returns true for valid GET_ITEMS message', () => {
      expect(isGetItemsMessage({ type: 'GET_ITEMS' })).toBe(true);
    });

    it('returns false for other types', () => {
      expect(isGetItemsMessage({ type: 'ADD_ITEM' })).toBe(false);
      expect(isGetItemsMessage(null)).toBe(false);
      expect(isGetItemsMessage(undefined)).toBe(false);
      expect(isGetItemsMessage('string')).toBe(false);
    });
  });

  describe('isAddItemMessage', () => {
    it('returns true for valid ADD_ITEM message', () => {
      expect(isAddItemMessage({
        type: 'ADD_ITEM',
        item: { id: '1', selectedText: 'a', comment: 'b', timestamp: 0 },
      })).toBe(true);
    });

    it('returns false for other types', () => {
      expect(isAddItemMessage({ type: 'GET_ITEMS' })).toBe(false);
    });
  });

  describe('isDeleteItemMessage', () => {
    it('returns true for valid DELETE_ITEM message', () => {
      expect(isDeleteItemMessage({ type: 'DELETE_ITEM', id: '1' })).toBe(true);
    });

    it('returns false for other types', () => {
      expect(isDeleteItemMessage({ type: 'GET_ITEMS' })).toBe(false);
    });
  });

  describe('isClearAllMessage', () => {
    it('returns true for valid CLEAR_ALL message', () => {
      expect(isClearAllMessage({ type: 'CLEAR_ALL' })).toBe(true);
    });

    it('returns false for other types', () => {
      expect(isClearAllMessage({ type: 'GET_ITEMS' })).toBe(false);
    });
  });

  describe('isTriggerAddFollowUpMessage', () => {
    it('returns true for valid TRIGGER_ADD_FOLLOW_UP message', () => {
      expect(isTriggerAddFollowUpMessage({ type: 'TRIGGER_ADD_FOLLOW_UP' })).toBe(true);
    });

    it('returns false for other types', () => {
      expect(isTriggerAddFollowUpMessage({ type: 'GET_ITEMS' })).toBe(false);
    });
  });

  describe('isGetItemCountMessage', () => {
    it('returns true for valid GET_ITEM_COUNT message', () => {
      expect(isGetItemCountMessage({ type: 'GET_ITEM_COUNT' })).toBe(true);
    });

    it('returns false for other types', () => {
      expect(isGetItemCountMessage({ type: 'GET_ITEMS' })).toBe(false);
    });
  });
});
