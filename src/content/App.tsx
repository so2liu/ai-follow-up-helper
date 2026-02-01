import { useState, useEffect, useCallback } from 'react';
import { FloatingButton } from './components/FloatingButton';
import { InlineCommentInput } from './components/InlineCommentInput';
import { CommentsPanel } from './components/CommentsPanel';
import {
  initStore,
  getItems,
  addItem,
  deleteItem,
  clearAll,
  getItemCount,
  generateId,
} from '../shared/store';
import {
  loadSettings,
  isSiteEnabled,
  getCurrentHostname,
  getEffectiveTheme,
  addListeners,
} from '../shared/settings';
import {
  isGetItemsMessage,
  isAddItemMessage,
  isDeleteItemMessage,
  isClearAllMessage,
  isTriggerAddFollowUpMessage,
  isGetItemCountMessage,
} from '../shared/messages';
import { useT, setLocale } from '../i18n/i18n';
import type { FollowUpItem, ThemeMode } from '../shared/types';

export function App() {
  const t = useT();

  const [extensionEnabled, setExtensionEnabled] = useState(true);
  const [showButton, setShowButton] = useState(false);
  const [selectedText, setSelectedText] = useState('');
  const [isInputOpen, setIsInputOpen] = useState(false);
  const [selectionPosition, setSelectionPosition] = useState<{ x: number; y: number } | null>(null);
  const [inputPosition, setInputPosition] = useState<{ x: number; y: number } | null>(null);
  const [inputText, setInputText] = useState('');
  const [toast, setToast] = useState<string | null>(null);
  const [items, setItems] = useState<FollowUpItem[]>([]);
  const [isDark, setIsDark] = useState(false);
  const [themeMode, setThemeMode] = useState<ThemeMode>('system');
  const [followUpLabel, setFollowUpLabel] = useState('');
  const [continuePrompt, setContinuePrompt] = useState('');

  const showToast = useCallback((message: string) => {
    setToast(message);
    setTimeout(() => setToast(null), 2000);
  }, []);

  const updateBadge = useCallback(() => {
    const count = getItemCount();
    chrome.runtime.sendMessage({ type: 'UPDATE_BADGE', count });
  }, []);

  const refreshItems = useCallback(() => {
    setItems(getItems());
  }, []);

  const calculatePosition = useCallback((range: Range): { x: number; y: number } => {
    const rect = range.getBoundingClientRect();
    const scrollX = window.scrollX;
    const scrollY = window.scrollY;

    let x = rect.right + scrollX + 5;
    let y = rect.bottom + scrollY + 5;

    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;
    const buttonSize = 32;

    if (x + buttonSize > scrollX + viewportWidth) {
      x = rect.left + scrollX - buttonSize - 5;
    }

    if (y + buttonSize > scrollY + viewportHeight) {
      y = rect.top + scrollY - buttonSize - 5;
    }

    return { x, y };
  }, []);

  const handleSelectionChange = useCallback(() => {
    if (isInputOpen) return;

    const selection = window.getSelection();
    const text = selection?.toString().trim();

    if (text && text.length > 0 && selection && selection.rangeCount > 0) {
      const range = selection.getRangeAt(0);
      setSelectionPosition(calculatePosition(range));
      setSelectedText(text);
      setShowButton(true);
    } else {
      setShowButton(false);
      setSelectionPosition(null);
    }
  }, [isInputOpen, calculatePosition]);

  const handleFloatingButtonClick = useCallback(() => {
    setInputPosition(selectionPosition ? { ...selectionPosition } : null);
    setInputText(selectedText);
    setShowButton(false);
    setIsInputOpen(true);
  }, [selectionPosition, selectedText]);

  const handleInputClose = useCallback(() => {
    setIsInputOpen(false);
    setInputPosition(null);
    setInputText('');
    setTimeout(handleSelectionChange, 10);
  }, [handleSelectionChange]);

  const handleSave = useCallback(
    async (comment: string) => {
      const newItem: FollowUpItem = {
        id: generateId(),
        selectedText: inputText,
        comment,
        timestamp: Date.now(),
      };
      await addItem(newItem);
      refreshItems();
      updateBadge();
      setIsInputOpen(false);
      setInputPosition(null);
      setInputText('');
      showToast(t('copied'));

      setTimeout(() => {
        const selection = window.getSelection();
        const text = selection?.toString().trim();
        if (text && text.length > 0 && selection && selection.rangeCount > 0) {
          const range = selection.getRangeAt(0);
          setSelectionPosition(calculatePosition(range));
          setSelectedText(text);
          setShowButton(true);
        }
      }, 10);
    },
    [inputText, refreshItems, updateBadge, showToast, t, calculatePosition]
  );

  const handleDeleteItem = useCallback(
    async (id: string) => {
      await deleteItem(id);
      refreshItems();
      updateBadge();
    },
    [refreshItems, updateBadge]
  );

  const handleClearAll = useCallback(async () => {
    await clearAll();
    refreshItems();
    updateBadge();
  }, [refreshItems, updateBadge]);

  const handleCopied = useCallback(() => {
    showToast(t('copied'));
  }, [showToast, t]);

  // Initialize - runs once on mount
  useEffect(() => {
    let settingsUnsubscribe: (() => void) | null = null;

    const init = async () => {
      // Setup system theme detection
      const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
      const systemPrefersDark = mediaQuery.matches;

      const handleSystemThemeChange = (e: MediaQueryListEvent) => {
        setIsDark(getEffectiveTheme(themeMode, e.matches));
      };
      mediaQuery.addEventListener('change', handleSystemThemeChange);

      // Load settings
      const settings = await loadSettings();
      setThemeMode(settings.themeMode);
      setIsDark(getEffectiveTheme(settings.themeMode, systemPrefersDark));
      setLocale(settings.locale);
      setFollowUpLabel(settings.template.followUpLabel || t('myFollowUp'));
      setContinuePrompt(settings.template.continuePrompt || t('continuePrompt'));

      const hostname = getCurrentHostname();
      const enabled = isSiteEnabled(
        hostname,
        settings.sites.enableAllSites,
        settings.sites.enabledSites,
        settings.sites.disabledSites
      );
      setExtensionEnabled(enabled);

      // Listen for settings changes
      settingsUnsubscribe = addListeners((newSettings) => {
        setThemeMode(newSettings.themeMode);
        setIsDark(getEffectiveTheme(newSettings.themeMode, mediaQuery.matches));
        setLocale(newSettings.locale);
        setFollowUpLabel(newSettings.template.followUpLabel || t('myFollowUp'));
        setContinuePrompt(newSettings.template.continuePrompt || t('continuePrompt'));

        const newEnabled = isSiteEnabled(
          hostname,
          newSettings.sites.enableAllSites,
          newSettings.sites.enabledSites,
          newSettings.sites.disabledSites
        );
        setExtensionEnabled(newEnabled);
      });

      if (enabled) {
        await initStore();
        refreshItems();
        updateBadge();
      }

      return () => {
        mediaQuery.removeEventListener('change', handleSystemThemeChange);
        if (settingsUnsubscribe) settingsUnsubscribe();
      };
    };

    init();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Message handler
  useEffect(() => {
    if (!extensionEnabled) return;

    const handleMessage = (
      message: unknown,
      _sender: chrome.runtime.MessageSender,
      sendResponse: (response: unknown) => void
    ) => {
      if (isTriggerAddFollowUpMessage(message)) {
        const selection = window.getSelection();
        const text = selection?.toString().trim();
        if (text && selection && selection.rangeCount > 0) {
          const range = selection.getRangeAt(0);
          const pos = calculatePosition(range);
          setInputPosition(pos);
          setInputText(text);
          setShowButton(false);
          setIsInputOpen(true);
        }
        return;
      }

      if (isGetItemsMessage(message)) {
        sendResponse({ type: 'ITEMS', items: getItems() });
        return true;
      }

      if (isAddItemMessage(message)) {
        addItem(message.item).then(() => {
          refreshItems();
          updateBadge();
          sendResponse({ type: 'SUCCESS' });
        });
        return true;
      }

      if (isDeleteItemMessage(message)) {
        deleteItem(message.id).then(() => {
          refreshItems();
          updateBadge();
          sendResponse({ type: 'SUCCESS' });
        });
        return true;
      }

      if (isClearAllMessage(message)) {
        clearAll().then(() => {
          refreshItems();
          updateBadge();
          sendResponse({ type: 'SUCCESS' });
        });
        return true;
      }

      if (isGetItemCountMessage(message)) {
        sendResponse({ type: 'ITEM_COUNT', count: getItemCount() });
        return true;
      }
    };

    chrome.runtime.onMessage.addListener(handleMessage);
    return () => {
      chrome.runtime.onMessage.removeListener(handleMessage);
    };
  }, [extensionEnabled, calculatePosition, refreshItems, updateBadge]);

  // Mouse up handler
  useEffect(() => {
    if (!extensionEnabled) return;

    const handleMouseUp = () => {
      setTimeout(handleSelectionChange, 10);
    };

    document.addEventListener('mouseup', handleMouseUp);
    return () => {
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [extensionEnabled, handleSelectionChange]);

  if (!extensionEnabled) {
    return null;
  }

  return (
    <>
      {showButton && selectionPosition && (
        <FloatingButton
          onClick={handleFloatingButtonClick}
          x={selectionPosition.x}
          y={selectionPosition.y}
          isDark={isDark}
        />
      )}

      {isInputOpen && inputPosition && (
        <InlineCommentInput
          selectedText={inputText}
          x={inputPosition.x}
          y={inputPosition.y + 35}
          onSave={handleSave}
          onClose={handleInputClose}
          isDark={isDark}
        />
      )}

      {items.length > 0 && (
        <CommentsPanel
          items={items}
          onDelete={handleDeleteItem}
          onClearAll={handleClearAll}
          onCopied={handleCopied}
          isDark={isDark}
          followUpLabel={followUpLabel}
          continuePrompt={continuePrompt}
        />
      )}

      {toast && <div className={`toast ${isDark ? 'dark' : ''}`}>{toast}</div>}
    </>
  );
}
