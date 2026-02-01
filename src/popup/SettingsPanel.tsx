import { useState, useEffect } from 'react';
import { useT, useLocale } from '../i18n/i18n';
import { loadSettings, saveSettings, getEffectiveTheme } from '../shared/settings';
import { generateMarkdown } from '../shared/store';
import type { UserSettings, ThemeMode, Locale } from '../shared/types';
import { DEFAULT_SETTINGS, DEFAULT_AI_SITES } from '../shared/types';

interface SettingsPanelProps {
  onBack: () => void;
  currentHostname: string;
}

export function SettingsPanel({ onBack, currentHostname }: SettingsPanelProps) {
  const t = useT();
  const [locale, setLocale] = useLocale();

  const [settings, setSettings] = useState<UserSettings>({ ...DEFAULT_SETTINGS });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [newSite, setNewSite] = useState('');
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');

    loadSettings()
      .then((s) => {
        setSettings(s);
        setIsDark(getEffectiveTheme(s.themeMode, mediaQuery.matches));
        setLoading(false);
      })
      .catch((e) => {
        setError('Failed to load settings: ' + String(e));
        setLoading(false);
      });

    const handleChange = (e: MediaQueryListEvent) => {
      // This will be updated by the next useEffect when settings.themeMode changes
      setIsDark(getEffectiveTheme(settings.themeMode, e.matches));
    };
    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Update isDark when themeMode changes
  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    setIsDark(getEffectiveTheme(settings.themeMode, mediaQuery.matches));
  }, [settings.themeMode]);

  const getPreviewMarkdown = (): string => {
    const label = settings.template.followUpLabel || t('myFollowUp');
    const prompt = settings.template.continuePrompt || t('continuePrompt');
    return generateMarkdown(
      [
        {
          id: 'preview',
          selectedText: t('sampleSelectedText'),
          comment: t('sampleComment'),
          timestamp: Date.now(),
        },
      ],
      label,
      prompt
    );
  };

  const isSiteInList = (site: string, list: string[]): boolean => {
    return Array.isArray(list) && list.includes(site);
  };

  const isSiteEnabled = (): boolean => {
    if (settings.sites.enableAllSites) {
      return !isSiteInList(currentHostname, settings.sites.disabledSites);
    } else {
      return isSiteInList(currentHostname, settings.sites.enabledSites);
    }
  };

  const handleThemeChange = async (mode: ThemeMode) => {
    const newSettings = { ...settings, themeMode: mode };
    setSettings(newSettings);
    await saveSettings(newSettings);
  };

  const handleLocaleChange = async (newLocale: Locale) => {
    const newSettings = { ...settings, locale: newLocale };
    setSettings(newSettings);
    setLocale(newLocale);
    await saveSettings(newSettings);
  };

  const handleTemplateChange = async (
    field: 'followUpLabel' | 'continuePrompt',
    value: string
  ) => {
    const newSettings = {
      ...settings,
      template: { ...settings.template, [field]: value },
    };
    setSettings(newSettings);
    await saveSettings(newSettings);
  };

  const handleEnableAllSitesChange = async (enabled: boolean) => {
    const newSettings = {
      ...settings,
      sites: { ...settings.sites, enableAllSites: enabled },
    };
    setSettings(newSettings);
    await saveSettings(newSettings);
  };

  const handleToggleCurrentSite = async () => {
    let newSettings: UserSettings;
    if (settings.sites.enableAllSites) {
      // Toggle in disabledSites
      if (isSiteInList(currentHostname, settings.sites.disabledSites)) {
        newSettings = {
          ...settings,
          sites: {
            ...settings.sites,
            disabledSites: settings.sites.disabledSites.filter((s) => s !== currentHostname),
          },
        };
      } else {
        newSettings = {
          ...settings,
          sites: {
            ...settings.sites,
            disabledSites: [...settings.sites.disabledSites, currentHostname],
          },
        };
      }
    } else {
      // Toggle in enabledSites
      if (isSiteInList(currentHostname, settings.sites.enabledSites)) {
        newSettings = {
          ...settings,
          sites: {
            ...settings.sites,
            enabledSites: settings.sites.enabledSites.filter((s) => s !== currentHostname),
          },
        };
      } else {
        newSettings = {
          ...settings,
          sites: {
            ...settings.sites,
            enabledSites: [...settings.sites.enabledSites, currentHostname],
          },
        };
      }
    }
    setSettings(newSettings);
    await saveSettings(newSettings);
  };

  const handleRemoveSite = async (site: string, listType: 'enabledSites' | 'disabledSites') => {
    const newSettings = {
      ...settings,
      sites: {
        ...settings.sites,
        [listType]: settings.sites[listType].filter((s) => s !== site),
      },
    };
    setSettings(newSettings);
    await saveSettings(newSettings);
  };

  const handleAddSite = async (listType: 'enabledSites' | 'disabledSites') => {
    const site = newSite.trim().toLowerCase();
    if (!site) return;
    if (isSiteInList(site, settings.sites[listType])) {
      setNewSite('');
      return;
    }
    const newSettings = {
      ...settings,
      sites: {
        ...settings.sites,
        [listType]: [...settings.sites[listType], site],
      },
    };
    setSettings(newSettings);
    await saveSettings(newSettings);
    setNewSite('');
  };

  const handleResetToDefault = async () => {
    const newSettings = {
      ...settings,
      sites: {
        ...settings.sites,
        enabledSites: [...DEFAULT_AI_SITES],
      },
    };
    setSettings(newSettings);
    await saveSettings(newSettings);
  };

  if (loading) {
    return <div className={`settings-container loading ${isDark ? 'dark' : ''}`}>Loading...</div>;
  }

  if (error) {
    return (
      <div className={`settings-container error ${isDark ? 'dark' : ''}`}>
        <p>{error}</p>
        <button onClick={onBack}>Back</button>
      </div>
    );
  }

  return (
    <div className={`settings-container ${isDark ? 'dark' : ''}`}>
      <div className="settings-header">
        <button className="back-btn" onClick={onBack} title={t('back')}>
          <svg viewBox="0 0 24 24" width="20" height="20">
            <path
              fill="currentColor"
              d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z"
            />
          </svg>
        </button>
        <h2 className="settings-title">{t('settings')}</h2>
      </div>

      <div className="settings-content">
        {/* Theme Mode */}
        <div className="settings-section">
          <div className="section-title">{t('themeMode')}</div>
          <div className="radio-group">
            <label className="radio-label">
              <input
                type="radio"
                name="theme"
                checked={settings.themeMode === 'light'}
                onChange={() => handleThemeChange('light')}
              />
              <span>{t('themeLight')}</span>
            </label>
            <label className="radio-label">
              <input
                type="radio"
                name="theme"
                checked={settings.themeMode === 'dark'}
                onChange={() => handleThemeChange('dark')}
              />
              <span>{t('themeDark')}</span>
            </label>
            <label className="radio-label">
              <input
                type="radio"
                name="theme"
                checked={settings.themeMode === 'system'}
                onChange={() => handleThemeChange('system')}
              />
              <span>{t('themeSystem')}</span>
            </label>
          </div>
        </div>

        {/* Language */}
        <div className="settings-section">
          <div className="section-title">{t('language')}</div>
          <div className="radio-group">
            <label className="radio-label">
              <input
                type="radio"
                name="locale"
                checked={locale === 'en'}
                onChange={() => handleLocaleChange('en')}
              />
              <span>English</span>
            </label>
            <label className="radio-label">
              <input
                type="radio"
                name="locale"
                checked={locale === 'zh_CN'}
                onChange={() => handleLocaleChange('zh_CN')}
              />
              <span>中文</span>
            </label>
          </div>
        </div>

        {/* Template Settings */}
        <div className="settings-section">
          <div className="section-title">{t('templateSettings')}</div>
          <div className="input-group">
            <label className="input-label">
              {t('followUpLabel')}:
              <input
                type="text"
                className="text-input"
                value={settings.template.followUpLabel}
                placeholder={t('myFollowUp')}
                onChange={(e) => handleTemplateChange('followUpLabel', e.target.value)}
              />
              <span className="hint">{t('useDefaultHint')}</span>
            </label>
          </div>
          <div className="input-group">
            <label className="input-label">
              {t('continuePromptLabel')}:
              <input
                type="text"
                className="text-input"
                value={settings.template.continuePrompt}
                placeholder={t('continuePrompt')}
                onChange={(e) => handleTemplateChange('continuePrompt', e.target.value)}
              />
              <span className="hint">{t('useDefaultHint')}</span>
            </label>
          </div>
          <div className="preview-section">
            <div className="preview-title">{t('preview')}:</div>
            <pre className="preview-content">{getPreviewMarkdown()}</pre>
          </div>
        </div>

        {/* Site Settings */}
        <div className="settings-section">
          <div className="section-title">{t('siteSettings')}</div>

          <label className="checkbox-label">
            <input
              type="checkbox"
              checked={settings.sites.enableAllSites}
              onChange={(e) => handleEnableAllSitesChange(e.target.checked)}
            />
            <div>
              <span>{t('enableAllSites')}</span>
              <span className="checkbox-desc">{t('enableAllSitesDesc')}</span>
            </div>
          </label>

          {currentHostname && (
            <div className="current-site">
              <span className="site-label">
                {t('currentSite')}: <strong>{currentHostname}</strong>
              </span>
              <button
                className={`site-toggle-btn ${isSiteEnabled() ? 'enabled' : 'disabled'}`}
                onClick={handleToggleCurrentSite}
              >
                {isSiteEnabled() ? t('disableOnSite') : t('enableOnSite')}
              </button>
            </div>
          )}

          {settings.sites.enableAllSites ? (
            // Show disabled sites list when enableAllSites is true
            <>
              {settings.sites.disabledSites.length > 0 && (
                <div className="site-list">
                  <div className="site-list-title">{t('disabledSites')}:</div>
                  {settings.sites.disabledSites.map((site) => (
                    <div key={site} className="site-item">
                      <span>{site}</span>
                      <button
                        className="remove-btn"
                        onClick={() => handleRemoveSite(site, 'disabledSites')}
                      >
                        {t('remove')}
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </>
          ) : (
            // Show enabled sites list when enableAllSites is false
            <>
              <div className="site-list">
                <div className="site-list-header">
                  <div className="site-list-title">{t('enabledSites')}:</div>
                  <button className="reset-btn" onClick={handleResetToDefault}>
                    {t('resetToDefault')}
                  </button>
                </div>
                {settings.sites.enabledSites.map((site) => (
                  <div key={site} className="site-item">
                    <span>{site}</span>
                    <button
                      className="remove-btn"
                      onClick={() => handleRemoveSite(site, 'enabledSites')}
                    >
                      {t('remove')}
                    </button>
                  </div>
                ))}
                <div className="add-site-row">
                  <input
                    type="text"
                    className="add-site-input"
                    value={newSite}
                    onChange={(e) => setNewSite(e.target.value)}
                    placeholder={t('addSitePlaceholder')}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        handleAddSite('enabledSites');
                      }
                    }}
                  />
                  <button
                    className="add-site-btn"
                    onClick={() => handleAddSite('enabledSites')}
                    disabled={!newSite.trim()}
                  >
                    {t('addSite')}
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
