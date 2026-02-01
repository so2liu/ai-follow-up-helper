import { useState, useEffect } from 'react';
import { useT, setLocale } from '../i18n/i18n';
import { generateMarkdown } from '../shared/store';
import { loadSettings, getEffectiveTheme } from '../shared/settings';
import type { FollowUpItem } from '../shared/types';
import { SettingsPanel } from './SettingsPanel';
import './popup.css';

export function App() {
  const t = useT();

  const [items, setItems] = useState<FollowUpItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showSettings, setShowSettings] = useState(false);
  const [currentHostname, setCurrentHostname] = useState('');
  const [followUpLabel, setFollowUpLabel] = useState('');
  const [continuePrompt, setContinuePrompt] = useState('');
  const [isDark, setIsDark] = useState(false);

  const loadItems = async () => {
    try {
      const response = await chrome.runtime.sendMessage({ type: 'GET_ITEMS' });
      if (response?.type === 'ITEMS') {
        setItems(response.items);
      } else if (response?.type === 'ERROR') {
        setError(response.error);
      }
    } catch {
      setError('Failed to load items. Make sure you are on a supported AI chat page.');
    } finally {
      setLoading(false);
    }
  };

  const loadAllSettings = async () => {
    const settings = await loadSettings();
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    setIsDark(getEffectiveTheme(settings.themeMode, mediaQuery.matches));
    setLocale(settings.locale);
    setFollowUpLabel(settings.template.followUpLabel || t('myFollowUp'));
    setContinuePrompt(settings.template.continuePrompt || t('continuePrompt'));
  };

  const getCurrentTab = async () => {
    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      if (tab?.url) {
        const url = new URL(tab.url);
        setCurrentHostname(url.hostname);
      }
    } catch {
      // Ignore errors
    }
  };

  useEffect(() => {
    loadItems();
    loadAllSettings();
    getCurrentTab();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleDelete = async (id: string) => {
    try {
      await chrome.runtime.sendMessage({ type: 'DELETE_ITEM', id });
      setItems(items.filter((item) => item.id !== id));
    } catch {
      // Ignore errors
    }
  };

  const handleClearAll = async () => {
    try {
      await chrome.runtime.sendMessage({ type: 'CLEAR_ALL' });
      setItems([]);
    } catch {
      // Ignore errors
    }
  };

  const handleGenerateCopy = async () => {
    const markdown = generateMarkdown(items, followUpLabel, continuePrompt);
    try {
      await navigator.clipboard.writeText(markdown);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = markdown;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleBackFromSettings = () => {
    setShowSettings(false);
    loadAllSettings();
  };

  if (showSettings) {
    return <SettingsPanel onBack={handleBackFromSettings} currentHostname={currentHostname} />;
  }

  if (loading) {
    return <div className={`popup-container loading ${isDark ? 'dark' : ''}`}>Loading...</div>;
  }

  if (error) {
    return (
      <div className={`popup-container ${isDark ? 'dark' : ''}`}>
        <div className="error-message">{error}</div>
      </div>
    );
  }

  return (
    <div className={`popup-container ${isDark ? 'dark' : ''}`}>
      <div className="header">
        <h1 className="title">AI Follow-up Helper</h1>
        <div className="header-actions">
          <span className="item-count">
            {items.length} {t('items')}
          </span>
          <button
            className="settings-btn"
            onClick={() => setShowSettings(true)}
            title={t('settings')}
          >
            <svg viewBox="0 0 24 24" width="18" height="18">
              <path
                fill="currentColor"
                d="M19.14 12.94c.04-.31.06-.63.06-.94 0-.31-.02-.63-.06-.94l2.03-1.58c.18-.14.23-.41.12-.61l-1.92-3.32c-.12-.22-.37-.29-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54c-.04-.24-.24-.41-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96c-.22-.08-.47 0-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.04.31-.06.63-.06.94s.02.63.06.94l-2.03 1.58c-.18.14-.23.41-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58zM12 15.6c-1.98 0-3.6-1.62-3.6-3.6s1.62-3.6 3.6-3.6 3.6 1.62 3.6 3.6-1.62 3.6-3.6 3.6z"
              />
            </svg>
          </button>
        </div>
      </div>

      {items.length === 0 ? (
        <div className="empty-state">{t('noItems')}</div>
      ) : (
        <div className="items-list">
          {items.map((item) => (
            <div key={item.id} className="item">
              <div className="item-text">{item.selectedText}</div>
              <div className="item-comment">{item.comment}</div>
              <button
                className="item-delete"
                onClick={() => handleDelete(item.id)}
                title={t('delete')}
              >
                <svg viewBox="0 0 24 24" width="16" height="16">
                  <path
                    fill="currentColor"
                    d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"
                  />
                </svg>
              </button>
            </div>
          ))}
        </div>
      )}

      <div className="actions">
        <button
          className="btn btn-primary"
          onClick={handleGenerateCopy}
          disabled={items.length === 0}
        >
          {copied ? t('copied') : t('generateCopy')}
        </button>
        <button
          className="btn btn-secondary"
          onClick={handleClearAll}
          disabled={items.length === 0}
        >
          {t('clearAll')}
        </button>
      </div>
    </div>
  );
}
