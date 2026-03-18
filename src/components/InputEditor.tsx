import React, { useRef, useCallback, useMemo } from 'react';
import { useAppStore } from '../state/store';
import { ENTITY_COLORS, CandidateStatus } from '../types';
import { t } from '../i18n';

export const InputEditor: React.FC<{ style?: React.CSSProperties }> = ({ style }) => {
  const {
    inputText,
    setInputText,
    candidates,
    highlightedCandidateId,
    setContextMenu,
    settings,
  } = useAppStore();

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInputText(e.target.value);
  };

  const handleContextMenu = useCallback((e: React.MouseEvent) => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const selStart = textarea.selectionStart;
    const selEnd = textarea.selectionEnd;
    const selectedText = inputText.substring(selStart, selEnd);

    if (selectedText.trim()) {
      e.preventDefault();
      setContextMenu({
        x: e.clientX,
        y: e.clientY,
        selectedText: selectedText.trim(),
        selStart,
        selEnd,
      });
    }
  }, [inputText, setContextMenu]);

  const handleScroll = useCallback(() => {
    if (textareaRef.current && overlayRef.current) {
      overlayRef.current.scrollTop = textareaRef.current.scrollTop;
      overlayRef.current.scrollLeft = textareaRef.current.scrollLeft;
    }
  }, []);

  // Build highlight segments
  const highlightedHTML = useMemo(() => {
    if (!inputText || candidates.length === 0) return null;

    // Get approved/manual/highlighted candidates with their positions in text
    const activeSpans: Array<{
      start: number;
      end: number;
      color: string;
      isHighlighted: boolean;
    }> = [];

    for (const c of candidates) {
      if (c.status === CandidateStatus.IGNORED) continue;

      const color = ENTITY_COLORS[c.entityType];
      const isHighlighted = c.id === highlightedCandidateId;

      // Find all occurrences in text
      let pos = 0;
      const search = c.rawValue;
      while ((pos = inputText.indexOf(search, pos)) !== -1) {
        activeSpans.push({ start: pos, end: pos + search.length, color, isHighlighted });
        pos += search.length;
      }
    }

    if (activeSpans.length === 0) return null;

    // Sort by start, resolve overlaps (keep first)
    activeSpans.sort((a, b) => a.start - b.start);
    const resolved: typeof activeSpans = [];
    let lastEnd = 0;
    for (const span of activeSpans) {
      if (span.start >= lastEnd) {
        resolved.push(span);
        lastEnd = span.end;
      }
    }

    // Build HTML segments
    const parts: string[] = [];
    let cursor = 0;
    for (const span of resolved) {
      if (span.start > cursor) {
        parts.push(escapeHtml(inputText.substring(cursor, span.start)));
      }
      const classes = span.isHighlighted ? 'highlight highlight-active' : 'highlight';
      parts.push(
        `<mark class="${classes}" style="background:${span.color}25;border-bottom:2px solid ${span.color};color:transparent">${escapeHtml(inputText.substring(span.start, span.end))}</mark>`
      );
      cursor = span.end;
    }
    if (cursor < inputText.length) {
      parts.push(escapeHtml(inputText.substring(cursor)));
    }

    return parts.join('');
  }, [inputText, candidates, highlightedCandidateId]);

  return (
    <div className="editor-panel input-panel" id="input-editor-panel" style={style}>
      <div className="editor-header">
        <span className="editor-title">📝 {t('rawInput', settings.language)}</span>
        <span className="editor-badge">{inputText.length} {t('chars', settings.language)}</span>
      </div>
      <div className="editor-container">
        {highlightedHTML && (
          <div
            ref={overlayRef}
            className="editor-highlight-overlay"
            dangerouslySetInnerHTML={{ __html: highlightedHTML }}
          />
        )}
        <textarea
          ref={textareaRef}
          className="editor-textarea"
          value={inputText}
          onChange={handleChange}
          onContextMenu={handleContextMenu}
          onScroll={handleScroll}
          placeholder={t('inputPlaceholder', settings.language)}
          spellCheck={false}
          id="input-textarea"
        />
      </div>
    </div>
  );
};

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/\n/g, '\n');
}
