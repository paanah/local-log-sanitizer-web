import { ReplaceScope } from '../types';

export interface MatchSpan {
  start: number;
  end: number;
}

/**
 * Find all occurrences of a value in the text.
 */
export function findAllMatches(
  text: string,
  value: string,
  mode: ReplaceScope
): MatchSpan[] {
  if (!value) return [];

  const spans: MatchSpan[] = [];

  if (mode === ReplaceScope.SINGLE) {
    // Only find the first occurrence
    const idx = text.indexOf(value);
    if (idx !== -1) {
      spans.push({ start: idx, end: idx + value.length });
    }
    return spans;
  }

  if (mode === ReplaceScope.EXACT_ALL) {
    let pos = 0;
    while ((pos = text.indexOf(value, pos)) !== -1) {
      spans.push({ start: pos, end: pos + value.length });
      pos += value.length;
    }
    return spans;
  }

  if (mode === ReplaceScope.NORMALIZED_ALL) {
    // Case-insensitive matching
    const lowerText = text.toLowerCase();
    const lowerValue = value.toLowerCase();
    let pos = 0;
    while ((pos = lowerText.indexOf(lowerValue, pos)) !== -1) {
      spans.push({ start: pos, end: pos + value.length });
      pos += lowerValue.length;
    }
    return spans;
  }

  return spans;
}

/**
 * Check if a value is a normalized match (case-insensitive equal).
 */
export function isNormalizedMatch(a: string, b: string): boolean {
  return a.toLowerCase() === b.toLowerCase();
}
