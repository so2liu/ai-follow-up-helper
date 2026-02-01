<script lang="ts">
  import { t } from '../../i18n/i18n';

  interface Props {
    selectedText: string;
    onsave: (comment: string) => void;
    onclose: () => void;
  }

  let { selectedText, onsave, onclose }: Props = $props();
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
      handleSave();
    } else if (e.key === 'Escape') {
      onclose();
    }
  }

  function handleOverlayClick() {
    onclose();
  }

  function stopPropagation(e: MouseEvent) {
    e.stopPropagation();
  }
</script>

<!-- svelte-ignore a11y_click_events_have_key_events a11y_no_static_element_interactions a11y_no_noninteractive_element_interactions -->
<div class="modal-overlay" onclick={handleOverlayClick} role="dialog" aria-modal="true">
  <div class="modal" onclick={stopPropagation}>
    <h2 class="modal-title">{t('addComment')}</h2>

    <div class="selected-text-label">{t('selectedText')}</div>
    <div class="selected-text">{selectedText}</div>

    <div class="comment-label">{t('yourComment')}</div>
    <textarea
      bind:this={textarea}
      class="comment-input"
      bind:value={comment}
      onkeydown={handleKeyDown}
      placeholder={t('yourComment')}
    ></textarea>

    <div class="modal-buttons">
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
</div>
