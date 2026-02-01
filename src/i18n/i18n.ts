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
  | 'items';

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
  },
  zh_CN: {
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
  },
};

function getLocale(): string {
  try {
    const lang = chrome.i18n.getUILanguage();
    if (lang.startsWith('zh')) {
      return 'zh_CN';
    }
    return 'en';
  } catch {
    // Fallback for non-extension context (testing)
    return 'en';
  }
}

let currentLocale = getLocale();

export function t(key: TranslationKey): string {
  const translations = messages[currentLocale] || messages.en;
  return translations[key] || key;
}

export function setLocale(locale: string): void {
  currentLocale = locale;
}

export function getCurrentLocale(): string {
  return currentLocale;
}
