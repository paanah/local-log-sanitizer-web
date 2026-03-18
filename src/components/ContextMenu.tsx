import React, { useEffect, useRef } from 'react';
import { useAppStore } from '../state/store';
import { EntityType, ReplaceScope, ENTITY_COLORS, ENTITY_LABELS } from '../types';
import { t } from '../i18n';

export const ContextMenu: React.FC = () => {
  const { contextMenu, setContextMenu, manualMark, settings } = useAppStore();
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setContextMenu(null);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setContextMenu(null);
    };
    document.addEventListener('mousedown', handleClick);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleClick);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [setContextMenu]);

  if (!contextMenu) return null;

  const entityTypes = Object.values(EntityType).filter(t => t !== EntityType.KEEP);

  const handleMark = (type: EntityType, scope: ReplaceScope) => {
    manualMark(contextMenu.selectedText, type, scope);
    setContextMenu(null);
  };

  // Position menu
  const style: React.CSSProperties = {
    position: 'fixed',
    left: contextMenu.x,
    top: contextMenu.y,
    zIndex: 10000,
  };

  // Adjust position to avoid going off-screen
  if (typeof window !== 'undefined') {
    if (contextMenu.x + 260 > window.innerWidth) {
      style.left = window.innerWidth - 270;
    }
    if (contextMenu.y + 500 > window.innerHeight) {
      style.top = window.innerHeight - 510;
    }
  }

  return (
    <div className="context-menu" ref={menuRef} style={style} id="context-menu">
      <div className="context-menu-header">
        <span>{t('markAs', settings.language)}</span>
        <code className="context-menu-value">{contextMenu.selectedText.length > 30 ? contextMenu.selectedText.substring(0, 30) + '...' : contextMenu.selectedText}</code>
      </div>

      <div className="context-menu-divider" />

      <div className="context-menu-section">
        <div className="context-menu-section-label">{t('entityTypeReplaceAll', settings.language)}</div>
        {entityTypes.map(type => (
          <button
            key={type}
            className="context-menu-item"
            onClick={() => handleMark(type, ReplaceScope.EXACT_ALL)}
          >
            <span className="context-menu-dot" style={{ background: ENTITY_COLORS[type] }} />
            <span>{ENTITY_LABELS[type]}</span>
            <span className="context-menu-shortcut">{type}</span>
          </button>
        ))}
      </div>

      <div className="context-menu-divider" />

      <div className="context-menu-section">
        <div className="context-menu-section-label">{t('scopeOptions', settings.language)}</div>
        <button className="context-menu-item" onClick={() => handleMark(EntityType.TOKEN, ReplaceScope.SINGLE)}>
          <span className="context-menu-dot" style={{ background: '#94a3b8' }} />
          {t('replaceThisOnly', settings.language)}
        </button>
        <button className="context-menu-item" onClick={() => handleMark(EntityType.TOKEN, ReplaceScope.EXACT_ALL)}>
          <span className="context-menu-dot" style={{ background: '#94a3b8' }} />
          {t('replaceAllExact', settings.language)}
        </button>
        <button className="context-menu-item" onClick={() => handleMark(EntityType.TOKEN, ReplaceScope.NORMALIZED_ALL)}>
          <span className="context-menu-dot" style={{ background: '#94a3b8' }} />
          {t('replaceAllNormalized', settings.language)}
        </button>
      </div>

      <div className="context-menu-divider" />

      <button className="context-menu-item context-menu-ignore" onClick={() => { useAppStore.getState().addToAllowlist(contextMenu.selectedText); setContextMenu(null); }}>
        <span className="context-menu-dot" style={{ background: '#6b7280' }} />
        {t('addToAllowlistIgnore', settings.language)}
      </button>
    </div>
  );
};
