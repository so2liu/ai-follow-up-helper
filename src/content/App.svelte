<script lang="ts">
  import { onMount, onDestroy } from 'svelte';
  import FloatingButton from './components/FloatingButton.svelte';
  import InlineCommentInput from './components/InlineCommentInput.svelte';
  import CommentsPanel from './components/CommentsPanel.svelte';
  import {
    getItems,
    addItem,
    deleteItem,
    clearAll,
    getItemCount,
    generateId,
  } from '../shared/store';
  import {
    isGetItemsMessage,
    isAddItemMessage,
    isDeleteItemMessage,
    isClearAllMessage,
    isTriggerAddFollowUpMessage,
    isGetItemCountMessage,
  } from '../shared/messages';
  import { t } from '../i18n/i18n';
  import type { FollowUpItem } from '../shared/types';

  const THEME_STORAGE_KEY = 'ai-follow-up-theme';

  let showButton = $state(false);
  let selectedText = $state('');
  let isInputOpen = $state(false);
  let selectionPosition = $state<{ x: number; y: number } | null>(null);
  let inputPosition = $state<{ x: number; y: number } | null>(null);
  let inputText = $state('');
  let toast = $state<string | null>(null);
  let items = $state<FollowUpItem[]>([]);
  let isDark = $state(false);

  function getInitialTheme(): boolean {
    try {
      const stored = localStorage.getItem(THEME_STORAGE_KEY);
      if (stored !== null) {
        return stored === 'dark';
      }
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    } catch {
      return false;
    }
  }

  function toggleTheme() {
    isDark = !isDark;
    try {
      localStorage.setItem(THEME_STORAGE_KEY, isDark ? 'dark' : 'light');
    } catch {
      // Ignore storage errors
    }
  }

  function refreshItems() {
    items = getItems();
  }

  function showToast(message: string) {
    toast = message;
    setTimeout(() => (toast = null), 2000);
  }

  function updateBadge() {
    const count = getItemCount();
    chrome.runtime.sendMessage({ type: 'UPDATE_BADGE', count });
  }

  function calculatePosition(range: Range): { x: number; y: number } {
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
  }

  function handleSelectionChange() {
    if (isInputOpen) return;

    const selection = window.getSelection();
    const text = selection?.toString().trim();

    if (text && text.length > 0 && selection && selection.rangeCount > 0) {
      const range = selection.getRangeAt(0);
      selectionPosition = calculatePosition(range);
      selectedText = text;
      showButton = true;
    } else {
      showButton = false;
      selectionPosition = null;
    }
  }

  function handleFloatingButtonClick() {
    inputPosition = selectionPosition ? { ...selectionPosition } : null;
    inputText = selectedText;
    showButton = false;
    isInputOpen = true;
  }

  function handleInputClose() {
    isInputOpen = false;
    inputPosition = null;
    inputText = '';
    handleSelectionChange();
  }

  function handleSave(comment: string) {
    const newItem: FollowUpItem = {
      id: generateId(),
      selectedText: inputText,
      comment,
      timestamp: Date.now(),
    };
    addItem(newItem);
    refreshItems();
    updateBadge();
    isInputOpen = false;
    inputPosition = null;
    inputText = '';
    showToast(t('copied'));
    setTimeout(() => {
      const selection = window.getSelection();
      const text = selection?.toString().trim();
      if (text && text.length > 0 && selection && selection.rangeCount > 0) {
        const range = selection.getRangeAt(0);
        selectionPosition = calculatePosition(range);
        selectedText = text;
        showButton = true;
      }
    }, 10);
  }

  function handleDeleteItem(id: string) {
    deleteItem(id);
    refreshItems();
    updateBadge();
  }

  function handleClearAll() {
    clearAll();
    refreshItems();
    updateBadge();
  }

  function handleCopied() {
    showToast(t('copied'));
  }

  function handleMessage(
    message: unknown,
    _sender: chrome.runtime.MessageSender,
    sendResponse: (response: unknown) => void
  ) {
    if (isTriggerAddFollowUpMessage(message)) {
      const selection = window.getSelection();
      const text = selection?.toString().trim();
      if (text && selection && selection.rangeCount > 0) {
        const range = selection.getRangeAt(0);
        const pos = calculatePosition(range);
        inputPosition = pos;
        inputText = text;
        showButton = false;
        isInputOpen = true;
      }
      return;
    }

    if (isGetItemsMessage(message)) {
      sendResponse({ type: 'ITEMS', items: getItems() });
      return true;
    }

    if (isAddItemMessage(message)) {
      addItem(message.item);
      refreshItems();
      updateBadge();
      sendResponse({ type: 'SUCCESS' });
      return true;
    }

    if (isDeleteItemMessage(message)) {
      deleteItem(message.id);
      refreshItems();
      updateBadge();
      sendResponse({ type: 'SUCCESS' });
      return true;
    }

    if (isClearAllMessage(message)) {
      clearAll();
      refreshItems();
      updateBadge();
      sendResponse({ type: 'SUCCESS' });
      return true;
    }

    if (isGetItemCountMessage(message)) {
      sendResponse({ type: 'ITEM_COUNT', count: getItemCount() });
      return true;
    }
  }

  function handleMouseUp() {
    setTimeout(handleSelectionChange, 10);
  }

  onMount(() => {
    isDark = getInitialTheme();
    chrome.runtime.onMessage.addListener(handleMessage);
    document.addEventListener('mouseup', handleMouseUp);
    refreshItems();
    updateBadge();
  });

  onDestroy(() => {
    chrome.runtime.onMessage.removeListener(handleMessage);
    document.removeEventListener('mouseup', handleMouseUp);
  });
</script>

{#if showButton && selectionPosition}
  <FloatingButton
    onclick={handleFloatingButtonClick}
    x={selectionPosition.x}
    y={selectionPosition.y}
    {isDark}
  />
{/if}

{#if isInputOpen && inputPosition}
  <InlineCommentInput
    selectedText={inputText}
    x={inputPosition.x}
    y={inputPosition.y + 35}
    onsave={handleSave}
    onclose={handleInputClose}
    {isDark}
  />
{/if}

{#if items.length > 0}
  <CommentsPanel
    {items}
    ondelete={handleDeleteItem}
    onclearall={handleClearAll}
    oncopied={handleCopied}
    {isDark}
    ontoggletheme={toggleTheme}
  />
{/if}

{#if toast}
  <div class="toast" class:dark={isDark}>{toast}</div>
{/if}
