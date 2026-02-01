import { useState, useRef, useEffect, useMemo } from 'react';
import { useT } from '../../i18n/i18n';

interface InlineCommentInputProps {
  selectedText: string;
  x: number;
  y: number;
  onSave: (comment: string) => void;
  onClose: () => void;
  isDark: boolean;
}

export function InlineCommentInput({
  selectedText,
  x,
  y,
  onSave,
  onClose,
  isDark,
}: InlineCommentInputProps) {
  const t = useT();
  const [comment, setComment] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    textareaRef.current?.focus();
  }, []);

  const handleSave = () => {
    if (comment.trim()) {
      onSave(comment.trim());
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
      e.preventDefault();
      handleSave();
    } else if (e.key === 'Escape') {
      onClose();
    }
  };

  const stopPropagation = (e: React.MouseEvent) => {
    e.stopPropagation();
  };

  const displayText = useMemo(
    () => (selectedText.length > 100 ? selectedText.slice(0, 100) + '...' : selectedText),
    [selectedText]
  );

  return (
    <div
      className={`inline-comment-input ${isDark ? 'dark' : ''}`}
      style={{ left: `${x}px`, top: `${y}px` }}
      onMouseDown={stopPropagation}
      onMouseUp={stopPropagation}
      onClick={stopPropagation}
    >
      <div className="selected-text-preview" title={selectedText}>
        {displayText}
      </div>
      <textarea
        ref={textareaRef}
        className="comment-textarea"
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={t('yourComment')}
        rows={2}
      />
      <div className="input-actions">
        <button className="btn btn-cancel" onClick={onClose}>
          {t('cancel')}
        </button>
        <button
          className="btn btn-save"
          onClick={handleSave}
          disabled={!comment.trim()}
        >
          {t('save')}
        </button>
      </div>
    </div>
  );
}
