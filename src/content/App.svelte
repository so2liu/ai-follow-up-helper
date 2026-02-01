<script lang="ts">
  import { onMount, onDestroy } from 'svelte';
  import FloatingButton from './components/FloatingButton.svelte';
  import CommentModal from './components/CommentModal.svelte';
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
  import type { FollowUpItem } from '../shared/types';

  let showButton = $state(false);
  let selectedText = $state('');
  let isModalOpen = $state(false);
  let toast = $state<string | null>(null);

  function showToast(message: string) {
    toast = message;
    setTimeout(() => (toast = null), 2000);
  }

  function updateBadge() {
    const count = getItemCount();
    chrome.runtime.sendMessage({ type: 'UPDATE_BADGE', count });
  }

  function handleSelectionChange() {
    const selection = window.getSelection();
    const text = selection?.toString().trim();

    if (text && text.length > 0) {
      selectedText = text;
      showButton = true;
    } else {
      showButton = false;
    }
  }

  function handleFloatingButtonClick() {
    showButton = false;
    isModalOpen = true;
  }

  function handleModalClose() {
    isModalOpen = false;
    selectedText = '';
  }

  function handleSave(comment: string) {
    const newItem: FollowUpItem = {
      id: generateId(),
      selectedText,
      comment,
      timestamp: Date.now(),
    };
    addItem(newItem);
    updateBadge();
    isModalOpen = false;
    selectedText = '';
    showToast('Saved!');
  }

  function handleMessage(
    message: unknown,
    _sender: chrome.runtime.MessageSender,
    sendResponse: (response: unknown) => void
  ) {
    if (isTriggerAddFollowUpMessage(message)) {
      const selection = window.getSelection();
      const text = selection?.toString().trim();
      if (text) {
        selectedText = text;
        showButton = false;
        isModalOpen = true;
      }
      return;
    }

    if (isGetItemsMessage(message)) {
      sendResponse({ type: 'ITEMS', items: getItems() });
      return true;
    }

    if (isAddItemMessage(message)) {
      addItem(message.item);
      updateBadge();
      sendResponse({ type: 'SUCCESS' });
      return true;
    }

    if (isDeleteItemMessage(message)) {
      deleteItem(message.id);
      updateBadge();
      sendResponse({ type: 'SUCCESS' });
      return true;
    }

    if (isClearAllMessage(message)) {
      clearAll();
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
    chrome.runtime.onMessage.addListener(handleMessage);
    document.addEventListener('mouseup', handleMouseUp);
    updateBadge();
  });

  onDestroy(() => {
    chrome.runtime.onMessage.removeListener(handleMessage);
    document.removeEventListener('mouseup', handleMouseUp);
  });
</script>

{#if showButton}
  <FloatingButton onclick={handleFloatingButtonClick} />
{/if}

{#if isModalOpen}
  <CommentModal
    {selectedText}
    onsave={handleSave}
    onclose={handleModalClose}
  />
{/if}

{#if toast}
  <div class="toast">{toast}</div>
{/if}
