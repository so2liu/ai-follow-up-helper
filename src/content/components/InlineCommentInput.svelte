<script lang="ts">
  import { t } from '../../i18n/i18n';

  interface Props {
    selectedText: string;
    x: number;
    y: number;
    onsave: (comment: string) => void;
    onclose: () => void;
    isDark: boolean;
  }

  let { selectedText, x, y, onsave, onclose, isDark }: Props = $props();
  let comment = $state('');
  let textarea: HTMLTextAreaElement;

  $effect(() => {
    textarea?.focus();
  });

  function handleSave() {
    if (comment.trim()) {
      onsave(comment.trim());
    }
  }

  function handleKeyDown(e: KeyboardEvent) {
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
      e.preventDefault();
      handleSave();
    } else if (e.key === 'Escape') {
      onclose();
    }
  }

  function stopPropagation(e: MouseEvent) {
    e.stopPropagation();
  }

  const displayText = $derived(
    selectedText.length > 100 ? selectedText.slice(0, 100) + '...' : selectedText
  );
</script>

<!-- svelte-ignore a11y_no_static_element_interactions -->
<div
  class="inline-comment-input"
  class:dark={isDark}
  style="left: {x}px; top: {y}px;"
  onmousedown={stopPropagation}
  onmouseup={stopPropagation}
  onclick={stopPropagation}
>
  <div class="selected-text-preview" title={selectedText}>
    {displayText}
  </div>
  <textarea
    bind:this={textarea}
    class="comment-textarea"
    bind:value={comment}
    onkeydown={handleKeyDown}
    placeholder={t('yourComment')}
    rows="2"
  ></textarea>
  <div class="input-actions">
    <button class="btn btn-cancel" onclick={onclose}>
      {t('cancel')}
    </button>
    <button
      class="btn btn-save"
      onclick={handleSave}
      disabled={!comment.trim()}
    >
      {t('save')}
    </button>
  </div>
</div>
