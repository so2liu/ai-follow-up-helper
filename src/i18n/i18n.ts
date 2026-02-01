import { writable, derived, get } from 'svelte/store';

type TranslationKey =
  | 'addComment'
  | 'selectedText'
  | 'yourComment'
  | 'save'
  | 'cancel'
  | 'generateCopy'
  | 'clearAll'
  | 'copied'
  | 'noItems'
  | 'myFollowUp'
  | 'continuePrompt'
  | 'delete'
  | 'items'
  | 'copyManually';

type Translations = Record<TranslationKey, string>;

const messages: Record<string, Translations> = {
  en: {
    addComment: 'Add follow-up',
    selectedText: 'Selected text',
    yourComment: 'Your follow-up question...',
    save: 'Save',
    cancel: 'Cancel',
    generateCopy: 'Generate & Copy',
    clearAll: 'Clear All',
    copied: 'Copied!',
    noItems: 'No items yet. Select text on page to add.',
    myFollowUp: 'My follow-up',
    continuePrompt: 'Please continue to answer/analyze/optimize based on the above:',
    delete: 'Delete',
    items: 'items',
    copyManually: 'Copy failed? Select and copy manually:',
  },
  zh_CN: {
    addComment: '添加追问',
    selectedText: '选中文本',
    yourComment: '输入你的追问...',
    save: '保存',
    cancel: '取消',
    generateCopy: '生成并复制',
    clearAll: '清空全部',
    copied: '已复制!',
    noItems: '暂无内容。选中页面文本以添加。',
    myFollowUp: '我的追问',
    continuePrompt: '请根据以上内容继续回答/分析/优化：',
    delete: '删除',
    items: '条',
    copyManually: '复制失败？请手动选择复制：',
  },
};

const LOCALE_STORAGE_KEY = 'ai-follow-up-locale';

function getInitialLocale(): string {
  try {
    const stored = localStorage.getItem(LOCALE_STORAGE_KEY);
    if (stored && (stored === 'en' || stored === 'zh_CN')) {
      return stored;
    }
    const lang = chrome.i18n.getUILanguage();
    if (lang.startsWith('zh')) {
      return 'zh_CN';
    }
    return 'en';
  } catch {
    return 'en';
  }
}

export const locale = writable<string>(getInitialLocale());

locale.subscribe(value => {
  try {
    localStorage.setItem(LOCALE_STORAGE_KEY, value);
  } catch {
    // Ignore storage errors
  }
});

export const translations = derived(locale, $locale => {
  return messages[$locale] || messages.en;
});

export function t(key: TranslationKey): string {
  const $locale = get(locale);
  const trans = messages[$locale] || messages.en;
  return trans[key] || key;
}

export function setLocale(newLocale: string): void {
  locale.set(newLocale);
}

export function getCurrentLocale(): string {
  return get(locale);
}

export function toggleLocale(): void {
  const current = get(locale);
  locale.set(current === 'en' ? 'zh_CN' : 'en');
}
