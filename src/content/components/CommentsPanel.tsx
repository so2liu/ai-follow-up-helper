import { useState } from 'react';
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
