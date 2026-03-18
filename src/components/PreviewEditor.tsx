import React, { useMemo } from 'react';
import { useAppStore } from '../state/store';
import { ENTITY_COLORS, EntityType } from '../types';
import { t } from '../i18n';

export const PreviewEditor: React.FC<{ style?: React.CSSProperties }> = ({ style }) => {
  const { sanitizedText, mappings, settings } = useAppStore();

  // Build highlighted preview: color the replacement tokens
  const highlightedPreview = useMemo(() => {
    if (!sanitizedText || mappings.length === 0) return null;

    // Collect all tokens and their colors
    const tokenColors: Array<{ token: string; color: string }> = [];
    for (const m of mappings) {
      const color = ENTITY_COLORS[m.entityType] || ENTITY_COLORS[EntityType.KEEP];
      tokenColors.push({ token: m.replacementToken, color });
    }

    // Sort by token length descending to match longest first
    tokenColors.sort((a, b) => b.token.length - a.token.length);

    // Find all token positions
    const spans: Array<{ start: number; end: number; color: string }> = [];
    for (const { token, color } of tokenColors) {
      let pos = 0;
      while ((pos = sanitizedText.indexOf(token, pos)) !== -1) {
        spans.push({ start: pos, end: pos + token.length, color });
        pos += token.length;
      }
    }

    if (spans.length === 0) return null;

    // Sort and resolve overlaps
    spans.sort((a, b) => a.start - b.start);
    const resolved: typeof spans = [];
    let lastEnd = 0;
    for (const span of spans) {
      if (span.start >= lastEnd) {
        resolved.push(span);
        lastEnd = span.end;
      }
    }

    // Build HTML
    const parts: string[] = [];
    let cursor = 0;
    for (const span of resolved) {
      if (span.start > cursor) {
        parts.push(escapeHtml(sanitizedText.substring(cursor, span.start)));
      }
      parts.push(
        `<span class="token-highlight" style="background:${span.color}30;color:${span.color};font-weight:600;border-radius:3px;padding:0 2px">${escapeHtml(sanitizedText.substring(span.start, span.end))}</span>`
      );
      cursor = span.end;
    }
    if (cursor < sanitizedText.length) {
      parts.push(escapeHtml(sanitizedText.substring(cursor)));
    }

    return parts.join('');
  }, [sanitizedText, mappings]);

  return (
    <div className="editor-panel preview-panel" id="preview-editor-panel" style={style}>
      <div className="editor-header">
        <span className="editor-title">🛡️ {t('sanitizedOutput', settings.language)}</span>
        <span className="editor-badge">{sanitizedText.length} chars</span>
      </div>
      <div className="editor-container">
        {highlightedPreview ? (
          <pre
            className="editor-preview"
            dangerouslySetInnerHTML={{ __html: highlightedPreview }}
            id="preview-content"
          />
        ) : (
          <pre className="editor-preview placeholder" id="preview-content">
            {sanitizedText || t('previewPlaceholder', settings.language)}
          </pre>
        )}
      </div>
    </div>
  );
};

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
