<script lang="ts">
  import { onMount } from 'svelte';
  import { t } from '../i18n/i18n';
  import { generateMarkdown } from '../shared/store';
  import type { FollowUpItem } from '../shared/types';

  let items = $state<FollowUpItem[]>([]);
  let loading = $state(true);
  let copied = $state(false);
  let error = $state<string | null>(null);

  async function loadItems() {
    try {
      const response = await chrome.runtime.sendMessage({ type: 'GET_ITEMS' });
      if (response?.type === 'ITEMS') {
        items = response.items;
      } else if (response?.type === 'ERROR') {
        error = response.error;
      }
    } catch {
      error = 'Failed to load items. Make sure you are on a supported AI chat page.';
    } finally {
      loading = false;
    }
  }

  async function handleDelete(id: string) {
    try {
      await chrome.runtime.sendMessage({ type: 'DELETE_ITEM', id });
      items = items.filter(item => item.id !== id);
    } catch {
      // Ignore errors
    }
  }

  async function handleClearAll() {
    try {
      await chrome.runtime.sendMessage({ type: 'CLEAR_ALL' });
      items = [];
    } catch {
      // Ignore errors
    }
  }

  async function handleGenerateCopy() {
    const markdown = generateMarkdown(items, t('myFollowUp'), t('continuePrompt'));
    try {
      await navigator.clipboard.writeText(markdown);
      copied = true;
      setTimeout(() => (copied = false), 2000);
    } catch {
      // Fallback for older browsers
      const textarea = document.createElement('textarea');
      textarea.value = markdown;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      copied = true;
      setTimeout(() => (copied = false), 2000);
    }
  }

  onMount(() => {
    loadItems();
  });
</script>

{#if loading}
  <div class="popup-container loading">Loading...</div>
{:else if error}
  <div class="popup-container">
    <div class="error-message">{error}</div>
  </div>
{:else}
  <div class="popup-container">
    <div class="header">
      <h1 class="title">AI Follow-up Helper</h1>
      <span class="item-count">{items.length} {t('items')}</span>
    </div>

    {#if items.length === 0}
      <div class="empty-state">{t('noItems')}</div>
    {:else}
      <div class="items-list">
        {#each items as item (item.id)}
          <div class="item">
            <div class="item-text">{item.selectedText}</div>
            <div class="item-comment">{item.comment}</div>
            <button
              class="item-delete"
              onclick={() => handleDelete(item.id)}
              title={t('delete')}
            >
              <svg viewBox="0 0 24 24" width="16" height="16">
                <path fill="currentColor" d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z" />
              </svg>
            </button>
          </div>
        {/each}
      </div>
    {/if}

    <div class="actions">
      <button
        class="btn btn-primary"
        onclick={handleGenerateCopy}
        disabled={items.length === 0}
      >
        {copied ? t('copied') : t('generateCopy')}
      </button>
      <button
        class="btn btn-secondary"
        onclick={handleClearAll}
        disabled={items.length === 0}
      >
        {t('clearAll')}
      </button>
    </div>
  </div>
{/if}

<style>
  :global(*) {
    box-sizing: border-box;
    margin: 0;
    padding: 0;
  }

  :global(body) {
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, sans-serif;
    font-size: 14px;
    color: #1a1a1a;
    background: #fff;
  }

  .popup-container {
    width: 360px;
    min-height: 200px;
    max-height: 500px;
    display: flex;
    flex-direction: column;
    padding: 16px;
  }

  .popup-container.loading {
    align-items: center;
    justify-content: center;
    color: #666;
  }

  .header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 16px;
    padding-bottom: 12px;
    border-bottom: 1px solid #eee;
  }

  .title {
    font-size: 16px;
    font-weight: 600;
    color: #1a1a1a;
  }

  .item-count {
    font-size: 12px;
    color: #666;
    background: #f0f0f0;
    padding: 2px 8px;
    border-radius: 12px;
  }

  .empty-state {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #888;
    text-align: center;
    padding: 32px 16px;
  }

  .error-message {
    color: #d32f2f;
    text-align: center;
    padding: 16px;
  }

  .items-list {
    flex: 1;
    overflow-y: auto;
    margin-bottom: 16px;
    display: flex;
    flex-direction: column;
    gap: 12px;
    max-height: 280px;
  }

  .item {
    position: relative;
    background: #f8f9fa;
    border-radius: 8px;
    padding: 12px;
    padding-right: 32px;
  }

  .item-text {
    font-size: 13px;
    color: #333;
    margin-bottom: 8px;
    max-height: 60px;
    overflow: hidden;
    text-overflow: ellipsis;
    display: -webkit-box;
    -webkit-line-clamp: 3;
    -webkit-box-orient: vertical;
    border-left: 3px solid #4A90D9;
    padding-left: 8px;
    background: #fff;
    border-radius: 4px;
    padding: 8px 8px 8px 12px;
  }

  .item-comment {
    font-size: 13px;
    color: #666;
    font-style: italic;
  }

  .item-delete {
    position: absolute;
    top: 8px;
    right: 8px;
    background: none;
    border: none;
    cursor: pointer;
    color: #999;
    padding: 4px;
    border-radius: 4px;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: color 0.15s, background 0.15s;
  }

  .item-delete:hover {
    color: #d32f2f;
    background: rgba(211, 47, 47, 0.1);
  }

  .actions {
    display: flex;
    gap: 8px;
    padding-top: 12px;
    border-top: 1px solid #eee;
  }

  .btn {
    flex: 1;
    padding: 10px 16px;
    border-radius: 6px;
    font-size: 14px;
    font-weight: 500;
    cursor: pointer;
    transition: background 0.15s;
    border: none;
  }

  .btn:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  .btn-primary {
    background: #4A90D9;
    color: white;
  }

  .btn-primary:hover:not(:disabled) {
    background: #357ABD;
  }

  .btn-secondary {
    background: #f0f0f0;
    color: #333;
  }

  .btn-secondary:hover:not(:disabled) {
    background: #e0e0e0;
  }
</style>
