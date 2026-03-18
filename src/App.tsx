import React, { useEffect, useCallback, useState, useRef } from 'react';
import { useAppStore } from './state/store';
import { t } from './i18n';
import { Toolbar } from './components/Toolbar';
import { InputEditor } from './components/InputEditor';
import { PreviewEditor } from './components/PreviewEditor';
import { SuggestionsPanel } from './components/SuggestionsPanel';
import { MappingInspector } from './components/MappingInspector';
import { ContextMenu } from './components/ContextMenu';
import { SettingsPanel } from './components/SettingsPanel';
import { StatusBar } from './components/StatusBar';
import './App.css';

const App: React.FC = () => {
  const { settings, toastMessage, detect, approveHighConfidence, applySanitization, setShowSettings } = useAppStore();

  // Split Pane Resizing (Vertical)
  const [leftWidth, setLeftWidth] = useState(50);
  const isDraggingV = useRef(false);

  // Split Pane Resizing (Horizontal)
  const [topHeight, setTopHeight] = useState(55);
  const isDraggingH = useRef(false);

  // Vertical (Column) Handlers
  const handleMouseDownV = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    isDraggingV.current = true;
    document.body.style.userSelect = 'none';
    document.body.style.cursor = 'col-resize';
  }, []);

  const handleDoubleClickV = useCallback(() => {
    setLeftWidth(50);
  }, []);

  // Horizontal (Row) Handlers
  const handleMouseDownH = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    isDraggingH.current = true;
    document.body.style.userSelect = 'none';
    document.body.style.cursor = 'row-resize';
  }, []);

  const handleDoubleClickH = useCallback(() => {
    setTopHeight(55);
  }, []);

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (isDraggingV.current) {
      const container = document.getElementById('editors-container');
      if (container) {
        const rect = container.getBoundingClientRect();
        let newWidth = ((e.clientX - rect.left) / rect.width) * 100;
        if (newWidth < 20) newWidth = 20;
        if (newWidth > 80) newWidth = 80;
        setLeftWidth(newWidth);
      }
    } else if (isDraggingH.current) {
      const container = document.getElementById('main-area');
      if (container) {
        const rect = container.getBoundingClientRect();
        let newHeight = ((e.clientY - rect.top) / rect.height) * 100;
        if (newHeight < 20) newHeight = 20;
        if (newHeight > 85) newHeight = 85;
        setTopHeight(newHeight);
      }
    }
  }, []);

  const handleMouseUp = useCallback(() => {
    if (isDraggingV.current || isDraggingH.current) {
      isDraggingV.current = false;
      isDraggingH.current = false;
      document.body.style.userSelect = '';
      document.body.style.cursor = '';
    }
  }, []);

  useEffect(() => {
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [handleMouseMove, handleMouseUp]);

  // Keyboard shortcuts
  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    // Ctrl/Cmd + D: Detect
    if ((e.ctrlKey || e.metaKey) && e.key === 'd') {
      e.preventDefault();
      detect();
    }
    // Ctrl/Cmd + Enter: Apply
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      applySanitization();
    }
    // Ctrl/Cmd + Shift + H: Approve High Confidence
    if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key === 'H') {
      e.preventDefault();
      approveHighConfidence();
    }
    // Ctrl/Cmd + ,: Settings
    if ((e.ctrlKey || e.metaKey) && e.key === ',') {
      e.preventDefault();
      setShowSettings(true);
    }
    // Ctrl/Cmd + Shift + C: Copy sanitized
    if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key === 'C') {
      e.preventDefault();
      const sanitized = useAppStore.getState().sanitizedText;
      if (sanitized) {
        navigator.clipboard.writeText(sanitized);
        useAppStore.getState().showToast(t('copiedSanitized', settings.language));
      }
    }
  }, [detect, approveHighConfidence, applySanitization, setShowSettings, settings.language]);

  useEffect(() => {
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  // Apply theme
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', settings.darkMode ? 'dark' : 'light');
  }, [settings.darkMode]);

  return (
    <div className="app" id="app-root">
      <Toolbar />

      <div className="main-area" id="main-area">
        <div className="editors-container" id="editors-container" style={{ flex: `0 0 ${topHeight}%`, paddingBottom: 'var(--gap-sm)' }}>
          <InputEditor style={{ width: `calc(${leftWidth}% - 3px)`, flex: 'none' }} />
          <div className="editor-divider" onMouseDown={handleMouseDownV} onDoubleClick={handleDoubleClickV} />
          <PreviewEditor style={{ width: `calc(${100 - leftWidth}% - 3px)`, flex: 'none' }} />
        </div>

        <div className="horizontal-divider" onMouseDown={handleMouseDownH} onDoubleClick={handleDoubleClickH} />

        <div className="bottom-area" style={{ flex: `0 0 calc(${100 - topHeight}% - 6px)`, paddingTop: 'var(--gap-sm)' }}>
          <SuggestionsPanel />
          <MappingInspector />
        </div>
      </div>

      <StatusBar />
      <ContextMenu />
      <SettingsPanel />

      {/* Toast notification */}
      {toastMessage && (
        <div className="toast" id="toast-notification">
          {toastMessage}
        </div>
      )}
    </div>
  );
};

export default App;
