import React, { useState, useMemo } from 'react';
import { useAppStore } from '../state/store';
import {
  EntityType, Confidence, CandidateStatus, ReplaceScope,
  ENTITY_COLORS, ENTITY_LABELS, DetectionCandidate,
} from '../types';
import { confidenceScore } from '../detection/classifier';
import { truncate } from '../utils/helpers';
import { t } from '../i18n';

type SortField = 'value' | 'type' | 'confidence' | 'status' | 'occurrences';
type SortDir = 'asc' | 'desc';

export const SuggestionsPanel: React.FC = () => {
  const {
    candidates,
    approveCandidate,
    ignoreCandidate,
    setCandidateType,
    setCandidateScope,
    setCandidateToken,
    setHighlightedCandidate,
    highlightedCandidateId,
    addToAllowlist,
    settings,
  } = useAppStore();

  const [filterType, setFilterType] = useState<EntityType | 'ALL'>('ALL');
  const [filterStatus, setFilterStatus] = useState<CandidateStatus | 'ALL'>('ALL');
  const [filterConfidence, setFilterConfidence] = useState<Confidence | 'ALL'>('ALL');
  const [sortField, setSortField] = useState<SortField>('confidence');
  const [sortDir, setSortDir] = useState<SortDir>('desc');
  const [search, setSearch] = useState('');
  const [editingTokenId, setEditingTokenId] = useState<string | null>(null);
  const [tokenDraft, setTokenDraft] = useState('');

  const filtered = useMemo(() => {
    let result = [...candidates];

    if (filterType !== 'ALL') {
      result = result.filter(c => c.entityType === filterType);
    }
    if (filterStatus !== 'ALL') {
      result = result.filter(c => c.status === filterStatus);
    }
    if (filterConfidence !== 'ALL') {
      result = result.filter(c => c.confidence === filterConfidence);
    }
    if (search.trim()) {
      const s = search.toLowerCase();
      result = result.filter(c =>
        c.rawValue.toLowerCase().includes(s) ||
        c.replacementToken.toLowerCase().includes(s)
      );
    }

    result.sort((a, b) => {
      let cmp = 0;
      switch (sortField) {
        case 'value': cmp = a.rawValue.localeCompare(b.rawValue); break;
        case 'type': cmp = a.entityType.localeCompare(b.entityType); break;
        case 'confidence': cmp = confidenceScore(a.confidence) - confidenceScore(b.confidence); break;
        case 'status': cmp = a.status.localeCompare(b.status); break;
        case 'occurrences': cmp = a.occurrenceCount - b.occurrenceCount; break;
      }
      return sortDir === 'desc' ? -cmp : cmp;
    });

    return result;
  }, [candidates, filterType, filterStatus, filterConfidence, sortField, sortDir, search]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDir('desc');
    }
  };

  const startEditToken = (c: DetectionCandidate) => {
    setEditingTokenId(c.id);
    setTokenDraft(c.replacementToken);
  };

  const commitEditToken = (id: string) => {
    if (tokenDraft.trim()) {
      setCandidateToken(id, tokenDraft.trim());
    }
    setEditingTokenId(null);
  };

  const entityTypes = Object.values(EntityType).filter(t => t !== EntityType.KEEP);
  const statuses = Object.values(CandidateStatus);
  const confidences = Object.values(Confidence);

  return (
    <div className="suggestions-panel" id="suggestions-panel">
      <div className="suggestions-header">
        <span className="suggestions-title">🎯 {t('suggestions', settings.language)}</span>
        <span className="suggestions-count">{filtered.length} / {candidates.length}</span>
      </div>

      {candidates.some(c => c.status === CandidateStatus.SUGGESTED) && (
        <div className="suggestions-banner" style={{ padding: '8px 12px', background: 'var(--warning-subtle)', color: 'var(--warning)', fontSize: 'var(--text-xs)', borderBottom: '1px solid var(--border)', fontWeight: 500 }}>
          {t('pendingBanner1', settings.language)}{candidates.filter(c => c.status === CandidateStatus.SUGGESTED).length}{t('pendingBanner2', settings.language)}
        </div>
      )}

      {/* Filters */}
      <div className="suggestions-filters">
        <input
          className="filter-search"
          type="text"
          placeholder={t('searchCandidates', settings.language)}
          value={search}
          onChange={e => setSearch(e.target.value)}
          id="suggestion-search"
        />
        <select className="filter-select" value={filterType} onChange={e => setFilterType(e.target.value as any)} id="filter-type">
          <option value="ALL">{t('allTypes', settings.language)}</option>
          {entityTypes.map(t => <option key={t} value={t}>{ENTITY_LABELS[t]}</option>)}
        </select>
        <select className="filter-select" value={filterStatus} onChange={e => setFilterStatus(e.target.value as any)} id="filter-status">
          <option value="ALL">{t('allStatuses', settings.language)}</option>
          {statuses.map(s => <option key={s} value={s}>{s.charAt(0) + s.slice(1).toLowerCase()}</option>)}
        </select>
        <select className="filter-select" value={filterConfidence} onChange={e => setFilterConfidence(e.target.value as any)} id="filter-confidence">
          <option value="ALL">{t('allConfidences', settings.language)}</option>
          {confidences.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>

      {/* Table */}
      <div className="suggestions-table-wrapper">
        {candidates.length === 0 ? (
          <div className="suggestions-empty">{t('emptySuggestionsState', settings.language)}</div>
        ) : filtered.length === 0 ? (
          <div className="suggestions-empty">{t('emptyFiltersState', settings.language)}</div>
        ) : (
          <table className="suggestions-table" id="suggestions-table">
            <thead>
              <tr>
                <th className="sortable" onClick={() => handleSort('value')} style={{ minWidth: '150px' }}>
                  {t('tableValue', settings.language)} {sortField === 'value' ? (sortDir === 'asc' ? '↑' : '↓') : ''}
                </th>
                <th className="sortable" onClick={() => handleSort('type')}>
                  {t('tableType', settings.language)} {sortField === 'type' ? (sortDir === 'asc' ? '↑' : '↓') : ''}
                </th>
                <th className="sortable" onClick={() => handleSort('occurrences')}>
                  {t('tableOccurrences', settings.language)} {sortField === 'occurrences' ? (sortDir === 'asc' ? '↑' : '↓') : ''}
                </th>
                <th className="sortable" onClick={() => handleSort('confidence')}>
                  {t('tableConfidence', settings.language)} {sortField === 'confidence' ? (sortDir === 'asc' ? '↑' : '↓') : ''}
                </th>
                <th className="sortable" onClick={() => handleSort('status')} style={{ minWidth: '110px' }}>
                  {t('tableStatus', settings.language)} {sortField === 'status' ? (sortDir === 'asc' ? '↑' : '↓') : ''}
                </th>
                <th style={{ minWidth: '150px' }}>{t('tableReplacement', settings.language)}</th>
                <th style={{ minWidth: '100px' }}>{t('tableScope', settings.language)}</th>
                <th>{t('tableActions', settings.language)}</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(c => (
                <tr
                  key={c.id}
                  className={`suggestion-row ${c.id === highlightedCandidateId ? 'highlighted' : ''} status-${c.status.toLowerCase()}`}
                  onMouseEnter={() => setHighlightedCandidate(c.id)}
                  onMouseLeave={() => setHighlightedCandidate(null)}
                >
                  <td className="cell-value" title={c.rawValue}>
                    <code>{truncate(c.rawValue, 35)}</code>
                  </td>
                  <td>
                    <select
                      className="type-chip"
                      style={{ color: ENTITY_COLORS[c.entityType], borderColor: ENTITY_COLORS[c.entityType] }}
                      value={c.entityType}
                      onChange={e => setCandidateType(c.id, e.target.value as EntityType)}
                    >
                      {entityTypes.map(tOption => <option key={tOption} value={tOption}>{ENTITY_LABELS[tOption]}</option>)}
                    </select>
                  </td>
                  <td>
                    {editingTokenId === c.id ? (
                      <input
                        className="token-edit-input"
                        value={tokenDraft}
                        onChange={e => setTokenDraft(e.target.value)}
                        onBlur={() => commitEditToken(c.id)}
                        onKeyDown={e => { if (e.key === 'Enter') commitEditToken(c.id); if (e.key === 'Escape') setEditingTokenId(null); }}
                        autoFocus
                      />
                    ) : (
                      <code className="token-display" onClick={() => startEditToken(c)}>
                        {c.replacementToken}
                      </code>
                    )}
                  </td>
                  <td className="cell-count">{c.occurrenceCount}</td>
                  <td>
                    <span className={`confidence-badge conf-${c.confidence.toLowerCase()}`}>
                      {c.confidence}
                    </span>
                  </td>
                  <td>
                    <span className={`status-badge status-${c.status.toLowerCase()}`}>
                      {c.status === CandidateStatus.SUGGESTED ? '⏳' :
                       c.status === CandidateStatus.APPROVED ? '✅' :
                       c.status === CandidateStatus.IGNORED ? '🚫' : '✋'}
                      {' '}{c.status === CandidateStatus.SUGGESTED ? t('suggested', settings.language) :
                       c.status === CandidateStatus.APPROVED ? t('approved', settings.language) :
                       c.status === CandidateStatus.IGNORED ? t('ignored', settings.language) : t('manual', settings.language)}
                    </span>
                  </td>
                  <td>
                    <select
                      className="scope-select"
                      value={c.scope}
                      onChange={e => setCandidateScope(c.id, e.target.value as ReplaceScope)}
                    >
                      <option value={ReplaceScope.SINGLE}>{t('single', settings.language)}</option>
                      <option value={ReplaceScope.EXACT_ALL}>{t('exactAll', settings.language)}</option>
                      <option value={ReplaceScope.NORMALIZED_ALL}>{t('normalizedAll', settings.language)}</option>
                    </select>
                  </td>
                  <td className="cell-actions">
                    {c.status !== CandidateStatus.APPROVED && c.status !== CandidateStatus.MANUAL && (
                      <button className="action-btn approve" onClick={() => approveCandidate(c.id)} title={t('approveAction', settings.language)}>✓</button>
                    )}
                    {c.status !== CandidateStatus.IGNORED && (
                      <button className="action-btn ignore" onClick={() => ignoreCandidate(c.id)} title={t('ignoreAction', settings.language)}>✕</button>
                    )}
                    <button className="action-btn allowlist" onClick={() => addToAllowlist(c.rawValue)} title={t('allowlistAction', settings.language)}>🛡</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};
