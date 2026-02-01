import { useT } from '../../i18n/i18n';
import { AppIcon } from '../../shared/icons';

interface FloatingButtonProps {
  onClick: () => void;
  x: number;
  y: number;
  isDark: boolean;
}

export function FloatingButton({ onClick, x, y, isDark }: FloatingButtonProps) {
  const t = useT();

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onClick();
  };

  const stopPropagation = (e: React.MouseEvent) => {
    e.stopPropagation();
  };

  return (
    <button
      className={`selection-button ${isDark ? 'dark' : ''}`}
      style={{ left: `${x}px`, top: `${y}px` }}
      onClick={handleClick}
      onMouseDown={stopPropagation}
      onMouseUp={stopPropagation}
    >
      <AppIcon size={20} />
      <span>{t('addComment')}</span>
    </button>
  );
}
