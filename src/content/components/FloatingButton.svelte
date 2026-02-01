<script lang="ts">
  import { t } from '../../i18n/i18n';

  interface Props {
    onclick: () => void;
    x: number;
    y: number;
    isDark: boolean;
  }

  let { onclick, x, y, isDark }: Props = $props();

  function handleClick(e: MouseEvent) {
    e.stopPropagation();
    onclick();
  }

  function stopPropagation(e: MouseEvent) {
    e.stopPropagation();
  }
</script>

<button
  class="selection-button"
  class:dark={isDark}
  style="left: {x}px; top: {y}px;"
  onclick={handleClick}
  onmousedown={stopPropagation}
  onmouseup={stopPropagation}
>
  <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
    <path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm0 14H6l-2 2V4h16v12z"/>
    <path d="M11 5h2v6h-2zm0 8h2v2h-2z"/>
  </svg>
  <span>{t('addComment')}</span>
</button>
