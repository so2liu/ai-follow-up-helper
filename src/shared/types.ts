export interface FollowUpItem {
  id: string;
  selectedText: string;
  comment: string;
  timestamp: number;
}

export type ThemeMode = 'light' | 'dark' | 'system';
export type Locale = 'en' | 'zh_CN';

export interface TemplateSettings {
  followUpLabel: string; // Empty string means use i18n default
  continuePrompt: string; // Empty string means use i18n default
}

export interface SiteSettings {
  enableAllSites: boolean; // true: enable on all sites; false: only on enabledSites
  enabledSites: string[]; // Sites where extension is enabled (when enableAllSites=false)
  disabledSites: string[]; // Sites where extension is disabled (when enableAllSites=true)
}

// Preset AI website list
export const DEFAULT_AI_SITES: string[] = [
  'chat.openai.com',
  'chatgpt.com',
  'claude.ai',
  'gemini.google.com',
  'grok.x.ai',
  'grok.com',
  'x.com',
  'copilot.microsoft.com',
  'poe.com',
  'chat.mistral.ai',
  'huggingface.co',
  'www.perplexity.ai',
  'perplexity.ai',
];

export interface UserSettings {
  themeMode: ThemeMode;
  locale: Locale;
  template: TemplateSettings;
  sites: SiteSettings;
}

export interface StoredPageData {
  items: FollowUpItem[];
  lastUpdated: number;
}

export const DEFAULT_SETTINGS: UserSettings = {
  themeMode: 'system',
  locale: 'en',
  template: {
    followUpLabel: '',
    continuePrompt: '',
  },
  sites: {
    enableAllSites: false, // Default: only on preset AI sites
    enabledSites: [...DEFAULT_AI_SITES],
    disabledSites: [],
  },
};
