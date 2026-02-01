<script lang="ts">
  import { locale, toggleLocale, t } from '../../i18n/i18n';
  import { generateMarkdown } from '../../shared/store';
  import type { FollowUpItem } from '../../shared/types';

  interface Props {
    items: FollowUpItem[];
    ondelete: (id: string) => void;
    onclearall: () => void;
    oncopied: () => void;
    isDark: boolean;
    ontoggletheme: () => void;
  }

  let { items, ondelete, onclearall, oncopied, isDark, ontoggletheme }: Props = $props();
  let currentLocale = $state('en');
  let generatedText = $state('');

  $effect(() => {
    const unsubscribe = locale.subscribe(value => {
      currentLocale = value;
    });
    return unsubscribe;
  });

  // Clear generated text when items change
  $effect(() => {
    if (items.length === 0) {
      generatedText = '';
    }
  });

  async function handleGenerateCopy() {
    const markdown = generateMarkdown(items, t('myFollowUp'), t('continuePrompt'));
    if (markdown) {
      generatedText = markdown;
      try {
        await navigator.clipboard.writeText(markdown);
        oncopied();
      } catch {
        // Clipboard failed, user can copy manually
      }
    }
  }

  function truncateText(text: string, maxLength: number = 80): string {
    if (text.length <= maxLength) return text;
    return text.slice(0, maxLength) + '...';
  }

  function stopPropagation(e: MouseEvent) {
    e.stopPropagation();
  }

  function handleToggleLocale() {
    toggleLocale();
    // Force re-render of generated text if present
    if (generatedText) {
      generatedText = generateMarkdown(items, t('myFollowUp'), t('continuePrompt'));
    }
  }
</script>

<!-- svelte-ignore a11y_no_static_element_interactions -->
<div
  class="comments-panel"
  class:dark={isDark}
  onmousedown={stopPropagation}
  onmouseup={stopPropagation}
  onclick={stopPropagation}
>
  <div class="panel-header">
    <span class="panel-title">
      {t('myFollowUp')} ({items.length} {t('items')})
    </span>
    <div class="header-actions">
      <button
        class="toggle-btn"
        onclick={ontoggletheme}
        title="Toggle theme"
      >
        {#if isDark}
          <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path d="M12 7c-2.76 0-5 2.24-5 5s2.24 5 5 5 5-2.24 5-5-2.24-5-5-5zM2 13h2c.55 0 1-.45 1-1s-.45-1-1-1H2c-.55 0-1 .45-1 1s.45 1 1 1zm18 0h2c.55 0 1-.45 1-1s-.45-1-1-1h-2c-.55 0-1 .45-1 1s.45 1 1 1zM11 2v2c0 .55.45 1 1 1s1-.45 1-1V2c0-.55-.45-1-1-1s-1 .45-1 1zm0 18v2c0 .55.45 1 1 1s1-.45 1-1v-2c0-.55-.45-1-1-1s-1 .45-1 1zM5.99 4.58c-.39-.39-1.03-.39-1.41 0-.39.39-.39 1.03 0 1.41l1.06 1.06c.39.39 1.03.39 1.41 0s.39-1.03 0-1.41L5.99 4.58zm12.37 12.37c-.39-.39-1.03-.39-1.41 0-.39.39-.39 1.03 0 1.41l1.06 1.06c.39.39 1.03.39 1.41 0 .39-.39.39-1.03 0-1.41l-1.06-1.06zm1.06-10.96c.39-.39.39-1.03 0-1.41-.39-.39-1.03-.39-1.41 0l-1.06 1.06c-.39.39-.39 1.03 0 1.41s1.03.39 1.41 0l1.06-1.06zM7.05 18.36c.39-.39.39-1.03 0-1.41-.39-.39-1.03-.39-1.41 0l-1.06 1.06c-.39.39-.39 1.03 0 1.41s1.03.39 1.41 0l1.06-1.06z"/>
          </svg>
        {:else}
          <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path d="M12 3c-4.97 0-9 4.03-9 9s4.03 9 9 9 9-4.03 9-9c0-.46-.04-.92-.1-1.36-.98 1.37-2.58 2.26-4.4 2.26-2.98 0-5.4-2.42-5.4-5.4 0-1.81.89-3.42 2.26-4.4-.44-.06-.9-.1-1.36-.1z"/>
          </svg>
        {/if}
      </button>
      <button
        class="lang-toggle"
        onclick={handleToggleLocale}
        title="Toggle language"
      >
        {currentLocale === 'en' ? 'EN' : 'ZH'}
      </button>
    </div>
  </div>

  <div class="panel-content">
    {#if items.length === 0}
      <div class="empty-state">{t('noItems')}</div>
    {:else}
      <div class="items-list">
        {#each items as item (item.id)}
          <div class="item">
            <div class="item-quote">{truncateText(item.selectedText)}</div>
            <div class="item-comment">{item.comment}</div>
            <button
              class="item-delete"
              onclick={() => ondelete(item.id)}
              title={t('delete')}
            >
              <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z" />
              </svg>
            </button>
          </div>
        {/each}
      </div>
    {/if}
  </div>

  {#if items.length > 0}
    <div class="panel-footer">
      <button class="btn btn-clear" onclick={onclearall}>
        {t('clearAll')}
      </button>
      <button class="btn btn-generate" onclick={handleGenerateCopy}>
        {t('generateCopy')}
      </button>
    </div>
  {/if}

  {#if generatedText}
    <div class="generated-section">
      <div class="generated-label">{t('copyManually')}</div>
      <textarea class="generated-text" readonly>{generatedText}</textarea>
    </div>
  {/if}
</div>
