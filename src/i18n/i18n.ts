import { useCallback, useSyncExternalStore } from 'react';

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
  | 'copyManually'
  | 'settings'
  | 'themeMode'
  | 'themeLight'
  | 'themeDark'
  | 'themeSystem'
  | 'language'
  | 'templateSettings'
  | 'followUpLabel'
  | 'continuePromptLabel'
  | 'useDefaultHint'
  | 'preview'
  | 'siteSettings'
  | 'enableAllSites'
  | 'enableAllSitesDesc'
  | 'currentSite'
  | 'disableOnSite'
  | 'enableOnSite'
  | 'disabledSites'
  | 'enabledSites'
  | 'remove'
  | 'back'
  | 'sampleSelectedText'
  | 'sampleComment'
  | 'resetToDefault'
  | 'addSite'
  | 'addSitePlaceholder';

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
    continuePrompt: 'Please continue to answer/analyze/optimize based on the following:',
    delete: 'Delete',
    items: 'items',
    copyManually: 'Copy failed? Select and copy manually:',
    settings: 'Settings',
    themeMode: 'Theme Mode',
    themeLight: 'Light',
    themeDark: 'Dark',
    themeSystem: 'System',
    language: 'Language',
    templateSettings: 'Template Settings',
    followUpLabel: 'Follow-up Label',
    continuePromptLabel: 'Continue Prompt',
    useDefaultHint: '(Leave empty to use default)',
    preview: 'Preview',
    siteSettings: 'Site Settings',
    enableAllSites: 'Enable on all websites',
    enableAllSitesDesc: 'When off, only works on AI chat sites',
    currentSite: 'Current site',
    disableOnSite: 'Disable',
    enableOnSite: 'Enable',
    disabledSites: 'Disabled sites',
    enabledSites: 'Enabled sites',
    remove: 'Remove',
    back: 'Back',
    sampleSelectedText: 'Sample selected text',
    sampleComment: 'Your question here',
    resetToDefault: 'Reset to default',
    addSite: 'Add',
    addSitePlaceholder: 'Enter domain (e.g. example.com)',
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
    continuePrompt: '请根据以下内容继续回答/分析/优化：',
    delete: '删除',
    items: '条',
    copyManually: '复制失败？请手动选择复制：',
    settings: '设置',
    themeMode: '主题模式',
    themeLight: '浅色',
    themeDark: '深色',
    themeSystem: '跟随系统',
    language: '语言',
    templateSettings: '模板设置',
    followUpLabel: '追问标签',
    continuePromptLabel: '结尾提示',
    useDefaultHint: '(留空使用默认值)',
    preview: '预览',
    siteSettings: '网站设置',
    enableAllSites: '在所有网站启用',
    enableAllSitesDesc: '关闭时仅在 AI 聊天网站生效',
    currentSite: '当前网站',
    disableOnSite: '禁用',
    enableOnSite: '启用',
    disabledSites: '已禁用网站',
    enabledSites: '已启用网站',
    remove: '移除',
    back: '返回',
    sampleSelectedText: '示例选中文本',
    sampleComment: '您的问题在这里',
    resetToDefault: '恢复默认',
    addSite: '添加',
    addSitePlaceholder: '输入域名 (如 example.com)',
  },
};

const LOCALE_STORAGE_KEY = 'ai-follow-up-locale';

// Simple store for locale
let currentLocale = getInitialLocale();
const listeners = new Set<() => void>();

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

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getSnapshot(): string {
  return currentLocale;
}

export function setLocale(newLocale: string): void {
  if (newLocale !== currentLocale) {
    currentLocale = newLocale;
    try {
      localStorage.setItem(LOCALE_STORAGE_KEY, newLocale);
    } catch {
      // Ignore storage errors
    }
    listeners.forEach((listener) => listener());
  }
}

export function useLocale(): [string, (locale: string) => void] {
  const locale = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
  return [locale, setLocale];
}

export function useTranslations(): Translations {
  const [locale] = useLocale();
  return messages[locale] || messages.en;
}

export function useT(): (key: TranslationKey) => string {
  const translations = useTranslations();
  return useCallback(
    (key: TranslationKey) => translations[key] || key,
    [translations]
  );
}

// For non-React contexts
export function t(key: TranslationKey): string {
  const trans = messages[currentLocale] || messages.en;
  return trans[key] || key;
}

export function getCurrentLocale(): string {
  return currentLocale;
}

export function toggleLocale(): void {
  setLocale(currentLocale === 'en' ? 'zh_CN' : 'en');
}
