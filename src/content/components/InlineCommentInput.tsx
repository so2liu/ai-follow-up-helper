import { useState, useRef, useEffect, useMemo } from 'react';
import Draggable from 'react-draggable';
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
  const nodeRef = useRef<HTMLDivElement>(null);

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
    <Draggable handle=".drag-handle" nodeRef={nodeRef}>
      <div
        ref={nodeRef}
        className={`inline-comment-input ${isDark ? 'dark' : ''}`}
        style={{ left: `${x}px`, top: `${y}px` }}
        onMouseDown={stopPropagation}
        onMouseUp={stopPropagation}
        onClick={stopPropagation}
      >
        <div className="drag-handle" title="Drag to move">
          <svg viewBox="0 0 24 24" width="16" height="16">
            <path
              fill="currentColor"
              d="M11 18c0 1.1-.9 2-2 2s-2-.9-2-2 .9-2 2-2 2 .9 2 2zm-2-8c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0-6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm6 4c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z"
            />
          </svg>
        </div>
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
    </Draggable>
  );
}
