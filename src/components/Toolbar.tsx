import React from 'react';
import { useAppStore } from '../state/store';
import { copyToClipboard, downloadTextFile } from '../utils/helpers';
import { t } from '../i18n';

export const Toolbar: React.FC = () => {
  const {
    inputText,
    sanitizedText,
    candidates,
    detect,
    approveHighConfidence,
    approveAll,
    applySanitization,
    clearAll,
    resetMapping,
    setShowSettings,
    setShowMappingInspector,
    showMappingInspector,
    showToast,
    settings,
  } = useAppStore();

  const hasCandidates = candidates.length > 0;
  const hasInput = inputText.trim().length > 0;
  const hasOutput = sanitizedText.trim().length > 0;

  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        useAppStore.getState().setInputText(text);
        showToast('Text pasted from clipboard');
      }
    } catch {
      showToast('Could not read clipboard');
    }
  };

  const handleCopy = async () => {
    if (sanitizedText) {
      const success = await copyToClipboard(sanitizedText);
      showToast(success ? 'Sanitized output copied!' : 'Copy failed');
    }
  };

  const handleExport = () => {
    if (sanitizedText) {
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-').substring(0, 19);
      downloadTextFile(sanitizedText, `sanitized_${timestamp}.txt`);
      showToast('Exported sanitized text');
    }
  };

  return (
    <div className="toolbar" id="main-toolbar">
      <div className="toolbar-group">
        <button className="toolbar-btn" onClick={handlePaste} title={t('pasteTooltip', settings.language)}>
          <span className="toolbar-icon">📋</span>
          <span>{t('paste', settings.language)}</span>
        </button>
        <button className="toolbar-btn primary" onClick={detect} disabled={!hasInput} title={t('detectTooltip', settings.language)}>
          <span className="toolbar-icon">🔍</span>
          <span>{t('detect', settings.language)}</span>
        </button>
      </div>

      <div className="toolbar-separator" />

      <div className="toolbar-group">
        <button className="toolbar-btn" onClick={approveHighConfidence} disabled={!hasCandidates} title={t('approveHighTooltip', settings.language)}>
          <span className="toolbar-icon">✅</span>
          <span>{t('approveHigh', settings.language)}</span>
        </button>
        <button className="toolbar-btn" onClick={approveAll} disabled={!hasCandidates} title={t('approveAllTooltip', settings.language)}>
          <span className="toolbar-icon">☑️</span>
          <span>{t('approveAll', settings.language)}</span>
        </button>
        <button className="toolbar-btn accent" onClick={() => applySanitization()} disabled={!hasCandidates} title={t('applyTooltip', settings.language)}>
          <span className="toolbar-icon">⚡</span>
          <span>{t('apply', settings.language)}</span>
        </button>
      </div>

      <div className="toolbar-separator" />

      <div className="toolbar-group">
        <button className="toolbar-btn" onClick={handleCopy} disabled={!hasOutput} title={t('copyOutputTooltip', settings.language)}>
          <span className="toolbar-icon">📄</span>
          <span>{t('copyOutput', settings.language)}</span>
        </button>
        <button className="toolbar-btn" onClick={handleExport} disabled={!hasOutput} title={t('exportTooltip', settings.language)}>
          <span className="toolbar-icon">💾</span>
          <span>{t('export', settings.language)}</span>
        </button>
      </div>

      <div className="toolbar-separator" />

      <div className="toolbar-group">
        <button className="toolbar-btn" onClick={() => setShowMappingInspector(!showMappingInspector)} title={t('mappingsTooltip', settings.language)}>
          <span className="toolbar-icon">🗂️</span>
          <span>{t('mappings', settings.language)}</span>
        </button>
        <button className="toolbar-btn" onClick={() => setShowSettings(true)} title={t('settingsTooltip', settings.language)}>
          <span className="toolbar-icon">⚙️</span>
          <span>{t('settings', settings.language)}</span>
        </button>
      </div>

      <div className="toolbar-flex-spacer" />

      <div className="toolbar-group">
        <button className="toolbar-btn danger" onClick={resetMapping} title={t('resetTooltip', settings.language)}>
          <span className="toolbar-icon">🔄</span>
          <span>{t('reset', settings.language)}</span>
        </button>
        <button className="toolbar-btn danger" onClick={clearAll} title={t('clearAllTooltip', settings.language)}>
          <span className="toolbar-icon">🗑️</span>
          <span>{t('clearAll', settings.language)}</span>
        </button>
      </div>
    </div>
  );
};
