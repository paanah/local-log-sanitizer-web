import React from 'react';
import { useAppStore } from '../state/store';
import { EntityType, CandidateStatus, ENTITY_COLORS, ENTITY_LABELS } from '../types';
import { t } from '../i18n';

export const StatusBar: React.FC = () => {
  const { candidates, mappings, inputText, sanitizedText, settings } = useAppStore();

  const approved = candidates.filter(c => c.status === CandidateStatus.APPROVED || c.status === CandidateStatus.MANUAL).length;
  const suggested = candidates.filter(c => c.status === CandidateStatus.SUGGESTED).length;
  const ignored = candidates.filter(c => c.status === CandidateStatus.IGNORED).length;

  // Counts by entity type
  const typeCounts = new Map<EntityType, number>();
  for (const c of candidates) {
    if (c.status === CandidateStatus.IGNORED) continue;
    typeCounts.set(c.entityType, (typeCounts.get(c.entityType) || 0) + 1);
  }

  return (
    <div className="status-bar" id="status-bar">
      <div className="status-group">
        <span className="status-badge privacy-badge">🔒 {t('localProcessing', settings.language)}</span>
      </div>

      <div className="status-group">
        {Array.from(typeCounts.entries()).map(([type, count]) => (
          <span
            key={type}
            className="status-chip"
            style={{ color: ENTITY_COLORS[type], borderColor: `${ENTITY_COLORS[type]}60` }}
          >
            {ENTITY_LABELS[type]}: {count}
          </span>
        ))}
      </div>

      <div className="status-group">
        <span className="status-info">
          ✅ {approved} {t('statusApproved', settings.language)}
        </span>
        <span className="status-info">
          ⏳ {suggested} {t('statusPending', settings.language)}
        </span>
        <span className="status-info">
          🚫 {ignored} {t('statusIgnored', settings.language)}
        </span>
        <span className="status-info">
          🗂️ {mappings.length} {t('statusMappings', settings.language)}
        </span>
      </div>

      <div className="status-group">
        <span className="status-info chars">
          In: {inputText.length} → Out: {sanitizedText.length}
        </span>
      </div>
    </div>
  );
};
