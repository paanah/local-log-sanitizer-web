import type { ProtectedSpan } from '../types';

/**
 * Identifies key portions in key=value, key: value, JSON keys, and HTTP header patterns.
 * Returns spans that should never be replaced (they are structural keys, not values).
 */
export function extractProtectedKeySpans(text: string): ProtectedSpan[] {
  const spans: ProtectedSpan[] = [];

  // key=value pairs (log format): protect the "key=" part
  const kvEquals = /\b([A-Za-z_][A-Za-z0-9_.\-[\]]*)\s*=/g;
  let m: RegExpExecArray | null;
  while ((m = kvEquals.exec(text)) !== null) {
    spans.push({ start: m.index, end: m.index + m[0].length, type: 'key' });
  }

  // key: value pairs (YAML, HTTP headers): protect the "key:" part
  const kvColon = /^[ \t]*([A-Za-z_][A-Za-z0-9_\-]*)\s*:/gm;
  while ((m = kvColon.exec(text)) !== null) {
    const keyStart = m.index + (m[0].length - m[0].trimStart().length);
    spans.push({ start: keyStart, end: m.index + m[0].length, type: 'key' });
  }

  // JSON keys: "key":
  const jsonKey = /"([^"]+)"\s*:/g;
  while ((m = jsonKey.exec(text)) !== null) {
    spans.push({ start: m.index, end: m.index + m[0].indexOf(':'), type: 'key' });
  }

  // HTTP headers: Header-Name:
  const httpHeader = /^([A-Za-z][A-Za-z0-9\-]*)\s*:/gm;
  while ((m = httpHeader.exec(text)) !== null) {
    spans.push({ start: m.index, end: m.index + m[0].length, type: 'key' });
  }

  // XDM fields (Cortex XSOAR): xdm.*
  const xdmField = /\b(xdm\.[A-Za-z0-9_.]+)\s*[=:]/g;
  while ((m = xdmField.exec(text)) !== null) {
    spans.push({ start: m.index, end: m.index + m[0].length, type: 'key' });
  }

  return spans;
}

/**
 * Check whether a candidate span overlaps with any protected key span.
 */
export function isProtectedKey(
  candidateStart: number,
  candidateEnd: number,
  protectedSpans: ProtectedSpan[]
): boolean {
  for (const ps of protectedSpans) {
    // candidate is fully inside the protected key span
    if (candidateStart >= ps.start && candidateEnd <= ps.end) {
      return true;
    }
    // significant overlap (more than 50% of candidate is inside key)
    const overlapStart = Math.max(candidateStart, ps.start);
    const overlapEnd = Math.min(candidateEnd, ps.end);
    if (overlapEnd > overlapStart) {
      const overlapLen = overlapEnd - overlapStart;
      const candidateLen = candidateEnd - candidateStart;
      if (overlapLen / candidateLen > 0.5) return true;
    }
  }
  return false;
}
