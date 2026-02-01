import { useState, useCallback } from 'react';
import { useT } from '../../i18n/i18n';
import { generateMarkdown } from '../../shared/store';
import type { FollowUpItem } from '../../shared/types';

interface CommentsPanelProps {
  items: FollowUpItem[];
  onDelete: (id: string) => void;
  onClearAll: () => void;
  onCopied: () => void;
  isDark: boolean;
  followUpLabel: string;
  continuePrompt: string;
}

export function CommentsPanel({
  items,
  onDelete,
  onClearAll,
  onCopied,
  isDark,
  followUpLabel,
  continuePrompt,
}: CommentsPanelProps) {
  const t = useT();
  const [generatedText, setGeneratedText] = useState('');

  const handleGenerateCopy = async () => {
    const markdown = generateMarkdown(items, followUpLabel, continuePrompt);
    if (markdown) {
      setGeneratedText(markdown);
      try {
        await navigator.clipboard.writeText(markdown);
        onCopied();
      } catch {
        // Clipboard failed, user can copy manually
      }
    }
  };

  const truncateText = (text: string, maxLength = 80): string => {
    if (text.length <= maxLength) return text;
    return text.slice(0, maxLength) + '...';
  };

  const stopPropagation = (e: React.MouseEvent) => {
    e.stopPropagation();
  };

  const handleOpenSettings = useCallback(() => {
    chrome.runtime.sendMessage({ type: 'OPEN_POPUP' });
  }, []);

  // Clear generated text when items become empty
  if (items.length === 0 && generatedText) {
    setGeneratedText('');
  }

  return (
    <div
      className={`comments-panel ${isDark ? 'dark' : ''}`}
      onMouseDown={stopPropagation}
      onMouseUp={stopPropagation}
      onClick={stopPropagation}
    >
      <div className="panel-header">
        <span className="panel-title">
          {followUpLabel} ({items.length} {t('items')})
        </span>
        <button className="panel-settings-btn" onClick={handleOpenSettings} title={t('settings')}>
          <svg viewBox="0 0 24 24" width="16" height="16">
            <path
              fill="currentColor"
              d="M19.14 12.94c.04-.31.06-.63.06-.94 0-.31-.02-.63-.06-.94l2.03-1.58c.18-.14.23-.41.12-.61l-1.92-3.32c-.12-.22-.37-.29-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54c-.04-.24-.24-.41-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96c-.22-.08-.47 0-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.04.31-.06.63-.06.94s.02.63.06.94l-2.03 1.58c-.18.14-.23.41-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58zM12 15.6c-1.98 0-3.6-1.62-3.6-3.6s1.62-3.6 3.6-3.6 3.6 1.62 3.6 3.6-1.62 3.6-3.6 3.6z"
            />
          </svg>
        </button>
      </div>

      <div className="panel-content">
        {items.length === 0 ? (
          <div className="empty-state">{t('noItems')}</div>
        ) : (
          <div className="items-list">
            {items.map((item) => (
              <div key={item.id} className="item">
                <div className="item-quote">{truncateText(item.selectedText)}</div>
                <div className="item-comment">{item.comment}</div>
                <button
                  className="item-delete"
                  onClick={() => onDelete(item.id)}
                  title={t('delete')}
                >
                  <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z" />
                  </svg>
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {items.length > 0 && (
        <div className="panel-footer">
          <button className="btn btn-clear" onClick={onClearAll}>
            {t('clearAll')}
          </button>
          <button className="btn btn-generate" onClick={handleGenerateCopy}>
            {t('generateCopy')}
          </button>
        </div>
      )}

      {generatedText && (
        <div className="generated-section">
          <div className="generated-label">{t('copyManually')}</div>
          <textarea className="generated-text" readOnly value={generatedText} />
        </div>
      )}
    </div>
  );
}
