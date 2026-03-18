import React from 'react';
import { useAppStore } from '../state/store';
import { ENTITY_COLORS, ENTITY_LABELS } from '../types';
import { t } from '../i18n';

export const MappingInspector: React.FC = () => {
  const { mappings, showMappingInspector, setShowMappingInspector, settings } = useAppStore();

  if (!showMappingInspector) return null;

  return (
    <div className="mapping-inspector" id="mapping-inspector">
      <div className="mapping-header">
        <span className="mapping-title">🗂️ {t('mappingInspector', settings.language)}</span>
        <span className="mapping-count">{mappings.length} {t('statusMappings', settings.language)}</span>
        <button className="mapping-close" onClick={() => setShowMappingInspector(false)}>✕</button>
      </div>

      {mappings.length === 0 ? (
        <div className="mapping-empty">{t('emptyMappings', settings.language)}</div>
      ) : (
        <div className="mapping-table-wrapper">
          <table className="mapping-table">
            <thead>
              <tr>
                <th>{t('tableType', settings.language)}</th>
                <th>{t('mapOriginalValue', settings.language)}</th>
                <th>{t('tableReplacement', settings.language)}</th>
                <th>{t('mapSource', settings.language)}</th>
              </tr>
            </thead>
            <tbody>
              {mappings.map((m, i) => (
                <tr key={i}>
                  <td>
                    <span className="type-chip-small" style={{ color: ENTITY_COLORS[m.entityType], borderColor: ENTITY_COLORS[m.entityType] }}>
                      {ENTITY_LABELS[m.entityType]}
                    </span>
                  </td>
                  <td><code className="mapping-value">{m.rawValue}</code></td>
                  <td><code className="mapping-token">{m.replacementToken}</code></td>
                  <td><span className="mapping-source">{m.source}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="mapping-footer">
        <span className="privacy-note">{t('mapPrivacyNote', settings.language)}</span>
      </div>
    </div>
  );
};
