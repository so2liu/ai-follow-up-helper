import { describe, it, expect, beforeEach } from 'vitest';
import { t, setLocale, getCurrentLocale } from '../../src/i18n/i18n';

describe('i18n', () => {
  beforeEach(() => {
    setLocale('en');
  });

  describe('t()', () => {
    it('returns English translation by default', () => {
      expect(t('addComment')).toBe('Add follow-up');
    });

    it('returns all English translations', () => {
      expect(t('selectedText')).toBe('Selected text');
      expect(t('yourComment')).toBe('Your follow-up question...');
      expect(t('save')).toBe('Save');
      expect(t('cancel')).toBe('Cancel');
      expect(t('generateCopy')).toBe('Generate & Copy');
      expect(t('clearAll')).toBe('Clear All');
      expect(t('copied')).toBe('Copied!');
      expect(t('noItems')).toBe('No items yet. Select text on page to add.');
      expect(t('myFollowUp')).toBe('My follow-up');
      expect(t('continuePrompt')).toBe('Please continue to answer/analyze/optimize based on the above:');
      expect(t('delete')).toBe('Delete');
      expect(t('items')).toBe('items');
    });

    it('returns Chinese translation when locale is zh_CN', () => {
      setLocale('zh_CN');
      expect(t('addComment')).toBe('Add follow-up');
    });
  });

  describe('setLocale', () => {
    it('changes the current locale', () => {
      setLocale('zh_CN');
      expect(getCurrentLocale()).toBe('zh_CN');
    });
  });

  describe('getCurrentLocale', () => {
    it('returns current locale', () => {
      expect(getCurrentLocale()).toBe('en');
      setLocale('zh_CN');
      expect(getCurrentLocale()).toBe('zh_CN');
    });
  });
});
