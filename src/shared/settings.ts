import type { UserSettings, Locale, ThemeMode } from './types';
import { DEFAULT_SETTINGS, DEFAULT_AI_SITES } from './types';

const SETTINGS_KEY = 'ai-follow-up-settings';

export async function loadSettings(): Promise<UserSettings> {
  try {
    const result = await chrome.storage.sync.get(SETTINGS_KEY);
    const stored = result[SETTINGS_KEY];
    if (stored) {
      const storedSites = stored.sites || {};

      // Migration: handle old field names
      let enableAllSites = storedSites.enableAllSites;
      if (typeof enableAllSites !== 'boolean') {
        // Try old field name
        enableAllSites =
          typeof storedSites.enabledByDefault === 'boolean'
            ? storedSites.enabledByDefault
            : DEFAULT_SETTINGS.sites.enableAllSites;
      }

      let enabledSites = storedSites.enabledSites;
      if (!Array.isArray(enabledSites)) {
        // Try old field name or use default
        enabledSites = Array.isArray(storedSites.whitelist)
          ? storedSites.whitelist
          : [...DEFAULT_AI_SITES];
      }

      let disabledSites = storedSites.disabledSites;
      if (!Array.isArray(disabledSites)) {
        // Try old field name or use default
        disabledSites = Array.isArray(storedSites.blacklist)
          ? storedSites.blacklist
          : [];
      }

      const merged: UserSettings = {
        ...DEFAULT_SETTINGS,
        ...stored,
        template: {
          ...DEFAULT_SETTINGS.template,
          ...(stored.template || {}),
        },
        sites: {
          enableAllSites,
          enabledSites,
          disabledSites,
        },
      };
      return merged;
    }
    return { ...DEFAULT_SETTINGS };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export async function saveSettings(settings: UserSettings): Promise<void> {
  try {
    await chrome.storage.sync.set({ [SETTINGS_KEY]: settings });
  } catch {
    // Ignore storage errors
  }
}

export async function updateSettings(
  partial: Partial<UserSettings>
): Promise<UserSettings> {
  const current = await loadSettings();
  const updated = {
    ...current,
    ...partial,
    template: {
      ...current.template,
      ...(partial.template || {}),
    },
    sites: {
      ...current.sites,
      ...(partial.sites || {}),
    },
  };
  await saveSettings(updated);
  return updated;
}

export function getInitialLocale(): Locale {
  try {
    const lang = chrome.i18n.getUILanguage();
    if (lang.startsWith('zh')) {
      return 'zh_CN';
    }
    return 'en';
  } catch {
    return 'en';
  }
}

export function isSiteEnabled(
  hostname: string,
  enableAllSites: boolean,
  enabledSites: string[],
  disabledSites: string[]
): boolean {
  if (enableAllSites) {
    // Enable on all sites except those in disabledSites
    return !Array.isArray(disabledSites) || !disabledSites.includes(hostname);
  } else {
    // Only enable on sites in enabledSites
    return Array.isArray(enabledSites) && enabledSites.includes(hostname);
  }
}

export function getCurrentHostname(): string {
  try {
    return window.location.hostname;
  } catch {
    return '';
  }
}

export function getEffectiveTheme(
  themeMode: ThemeMode,
  systemPrefersDark: boolean
): boolean {
  if (themeMode === 'system') {
    return systemPrefersDark;
  }
  return themeMode === 'dark';
}

export function addListeners(
  onSettingsChange: (settings: UserSettings) => void
): () => void {
  const listener = (
    changes: { [key: string]: chrome.storage.StorageChange },
    areaName: string
  ) => {
    if (areaName === 'sync' && changes[SETTINGS_KEY]) {
      const newSettings = {
        ...DEFAULT_SETTINGS,
        ...changes[SETTINGS_KEY].newValue,
      };
      onSettingsChange(newSettings);
    }
  };

  chrome.storage.onChanged.addListener(listener);

  return () => {
    chrome.storage.onChanged.removeListener(listener);
  };
}
