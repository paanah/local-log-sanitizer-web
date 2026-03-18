import React, { useState } from 'react';
import { useAppStore } from '../state/store';
import { Confidence, DEFAULT_SETTINGS } from '../types';
import { t } from '../i18n';

export const SettingsPanel: React.FC = () => {
  const { settings, updateSettings, showSettings, setShowSettings } = useAppStore();
  const [allowlistInput, setAllowlistInput] = useState('');

  if (!showSettings) return null;

  const handleAddAllowlist = () => {
    const val = allowlistInput.trim();
    if (val && !settings.allowlist.includes(val)) {
      updateSettings({ allowlist: [...settings.allowlist, val] });
      setAllowlistInput('');
    }
  };

  const handleRemoveAllowlist = (val: string) => {
    updateSettings({ allowlist: settings.allowlist.filter(v => v !== val) });
  };

  return (
    <div className="settings-overlay" onClick={() => setShowSettings(false)}>
      <div className="settings-panel" onClick={e => e.stopPropagation()} id="settings-panel">
        <div className="settings-header">
          <h2>⚙️ {t('settings', settings.language)}</h2>
          <button className="settings-close" onClick={() => setShowSettings(false)}>✕</button>
        </div>

        <div className="settings-body">
          {/* General */}
          <section className="settings-section">
            <h3>{t('general', settings.language)}</h3>
            <label className="settings-toggle">
              <input type="checkbox" checked={settings.autoDetectOnPaste} onChange={e => updateSettings({ autoDetectOnPaste: e.target.checked })} />
              <span>{t('autoDetectOnPaste', settings.language)}</span>
            </label>
            <label className="settings-toggle">
              <input type="checkbox" checked={settings.autoPreviewUpdate} onChange={e => updateSettings({ autoPreviewUpdate: e.target.checked })} />
              <span>{t('autoUpdatePreview', settings.language)}</span>
            </label>
            <label className="settings-toggle">
              <input type="checkbox" checked={settings.darkMode} onChange={e => updateSettings({ darkMode: e.target.checked })} />
              <span>{t('darkMode', settings.language)}</span>
            </label>
            <label className="settings-toggle">
              <select className="settings-select" value={settings.language} onChange={e => updateSettings({ language: e.target.value as any })}>
                <option value="en">English</option>
                <option value="az">Azərbaycan</option>
              </select>
              <span>{t('language', settings.language)}</span>
            </label>
          </section>

          {/* Detection */}
          <section className="settings-section">
            <h3>{t('detection', settings.language)}</h3>
            <label className="settings-toggle">
              <span>{t('confidenceThreshold', settings.language)}</span>
              <select className="settings-select" value={settings.confidenceThreshold} onChange={e => updateSettings({ confidenceThreshold: e.target.value as Confidence })}>
                <option value={Confidence.HIGH}>{t('highOnly', settings.language)}</option>
                <option value={Confidence.MEDIUM}>{t('mediumAndHigh', settings.language)}</option>
                <option value={Confidence.LOW}>{t('allIncludingLow', settings.language)}</option>
              </select>
            </label>
          </section>

          {/* Paths */}
          <section className="settings-section">
            <h3>{t('pathHandling', settings.language)}</h3>
            <label className="settings-toggle">
              <span>{t('pathHandlingMode', settings.language)}</span>
              <select className="settings-select" value={settings.pathHandlingMode} onChange={e => updateSettings({ pathHandlingMode: e.target.value as 'whole' | 'segments' })}>
                <option value="whole">{t('replaceWholePath', settings.language)}</option>
                <option value="segments">{t('redactSensitiveSegments', settings.language)}</option>
              </select>
            </label>
            <label className="settings-toggle">
              <input type="checkbox" checked={settings.preserveDomainPrefix} onChange={e => updateSettings({ preserveDomainPrefix: e.target.checked })} />
              <span>{t('preserveDomainPrefix', settings.language)}</span>
            </label>
          </section>

          {/* Allowlist */}
          <section className="settings-section">
            <h3>{t('allowlist', settings.language)}</h3>
            <p className="settings-hint">{t('allowlistHint', settings.language)}</p>
            <div className="allowlist-input-row">
              <input
                className="allowlist-input"
                value={allowlistInput}
                onChange={e => setAllowlistInput(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter') handleAddAllowlist(); }}
                placeholder={t('addValue', settings.language)}
              />
              <button className="allowlist-add-btn" onClick={handleAddAllowlist}>{t('add', settings.language)}</button>
            </div>
            <div className="allowlist-tags">
              {settings.allowlist.map(v => (
                <span key={v} className="allowlist-tag">
                  {v}
                  <button className="allowlist-tag-remove" onClick={() => handleRemoveAllowlist(v)}>✕</button>
                </span>
              ))}
            </div>
          </section>

          {/* Reset */}
          <section className="settings-section">
            <button className="settings-reset-btn" onClick={() => updateSettings(DEFAULT_SETTINGS)}>
              {t('resetToDefaults', settings.language)}
            </button>
          </section>
        </div>
      </div>
    </div>
  );
};
