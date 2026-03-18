import { DetectionCandidate, EntityType, Confidence, CandidateStatus, ReplaceScope, AppSettings } from '../types';
import { PATTERNS } from './patterns';
import { isAllowlisted } from './allowlist';
import { extractProtectedKeySpans, isProtectedKey } from './keyValueParser';

let candidateCounter = 0;

function genId(): string {
  return `c_${++candidateCounter}_${Date.now()}`;
}

interface RawMatch {
  start: number;
  end: number;
  rawValue: string;
  entityType: EntityType;
  confidence: Confidence;
  patternName: string;
}

/**
 * Run all patterns against the text and collect raw matches.
 */
function extractRawMatches(text: string): RawMatch[] {
  const matches: RawMatch[] = [];

  for (const pattern of PATTERNS) {
    const regex = new RegExp(pattern.regex.source, pattern.regex.flags);
    let m: RegExpExecArray | null;

    while ((m = regex.exec(text)) !== null) {
      // For valueOnly patterns with capture groups, use group 1
      if (pattern.valueOnly && m[1]) {
        const valStart = m.index + m[0].indexOf(m[1]);
        matches.push({
          start: valStart,
          end: valStart + m[1].length,
          rawValue: m[1],
          entityType: pattern.entityType,
          confidence: pattern.confidence,
          patternName: pattern.name,
        });
      } else if (pattern.name === 'bearer' || pattern.name === 'basic_auth') {
        // For bearer/basic auth, capture the token part
        if (m[1]) {
          const tokenStart = m.index + m[0].indexOf(m[1]);
          matches.push({
            start: tokenStart,
            end: tokenStart + m[1].length,
            rawValue: m[1],
            entityType: pattern.entityType,
            confidence: pattern.confidence,
            patternName: pattern.name,
          });
        }
      } else if (pattern.name === 'url') {
        const urlStr = m[0];
        const urlStart = m.index;
        try {
          const parsed = new URL(urlStr);
          if (parsed.hostname) {
            const hostIdx = urlStr.indexOf(parsed.hostname);
            matches.push({
              start: urlStart + hostIdx,
              end: urlStart + hostIdx + parsed.hostname.length,
              rawValue: parsed.hostname,
              entityType: EntityType.DOMAIN,
              confidence: Confidence.HIGH,
              patternName: 'url_host',
            });
          }
          parsed.searchParams.forEach((val) => {
            if (val.length > 0) {
              const valIdx = urlStr.indexOf(val, urlStr.indexOf('?'));
              if (valIdx !== -1) {
                matches.push({
                  start: urlStart + valIdx,
                  end: urlStart + valIdx + val.length,
                  rawValue: val,
                  entityType: EntityType.TOKEN,
                  confidence: Confidence.MEDIUM,
                  patternName: 'url_query',
                });
              }
            }
          });
          const parts = parsed.pathname.split('/').filter(Boolean);
          for (const part of parts) {
            if (part.includes('.') && part.length > 3) {
              const partIdx = urlStr.indexOf(part, urlStr.indexOf(parsed.hostname));
              if (partIdx !== -1) {
                matches.push({
                  start: urlStart + partIdx,
                  end: urlStart + partIdx + part.length,
                  rawValue: part,
                  entityType: EntityType.USER,
                  confidence: Confidence.MEDIUM,
                  patternName: 'url_path_user',
                });
              }
            }
          }
        } catch (e) {
          // Skip invalid URLs
        }
      } else {
        matches.push({
          start: m.index,
          end: m.index + m[0].length,
          rawValue: m[0],
          entityType: pattern.entityType,
          confidence: pattern.confidence,
          patternName: pattern.name,
        });
      }

      // Prevent infinite loops on zero-length matches
      if (m[0].length === 0) regex.lastIndex++;
    }
  }

  return matches;
}

/**
 * Resolve overlapping matches: longest span wins. On tie, higher confidence wins.
 */
function resolveOverlaps(matches: RawMatch[]): RawMatch[] {
  // Sort by start, then by length descending
  const sorted = [...matches].sort((a, b) => {
    if (a.start !== b.start) return a.start - b.start;
    return (b.end - b.start) - (a.end - a.start);
  });

  const resolved: RawMatch[] = [];
  let lastEnd = -1;

  for (const match of sorted) {
    if (match.start >= lastEnd) {
      resolved.push(match);
      lastEnd = match.end;
    } else if (match.end > lastEnd) {
      // Partially overlapping — skip unless it's much longer
      const existing = resolved[resolved.length - 1];
      const existingLen = existing.end - existing.start;
      const newLen = match.end - match.start;
      if (newLen > existingLen * 1.5) {
        resolved[resolved.length - 1] = match;
        lastEnd = match.end;
      }
    }
  }

  return resolved;
}

/**
 * Count occurrences of a raw value in the text.
 */
function countOccurrences(text: string, value: string): number {
  if (!value) return 0;
  let count = 0;
  let pos = 0;
  const lowerText = text.toLowerCase();
  const lowerValue = value.toLowerCase();
  while ((pos = lowerText.indexOf(lowerValue, pos)) !== -1) {
    count++;
    pos += lowerValue.length;
  }
  return count;
}

/**
 * Filter out matches that fall within protected key spans.
 */
function filterProtectedKeys(matches: RawMatch[], text: string): RawMatch[] {
  const protectedSpans = extractProtectedKeySpans(text);
  return matches.filter(m => !isProtectedKey(m.start, m.end, protectedSpans));
}

/**
 * Filter high-entropy token matches to avoid over-detection.
 */
function filterHighEntropy(matches: RawMatch[]): RawMatch[] {
  return matches.filter(m => {
    if (m.patternName !== 'high_entropy') return true;
    // Require minimum entropy: at least 3 character classes
    const val = m.rawValue;
    let classes = 0;
    if (/[a-z]/.test(val)) classes++;
    if (/[A-Z]/.test(val)) classes++;
    if (/[0-9]/.test(val)) classes++;
    if (/[^A-Za-z0-9]/.test(val)) classes++;
    return classes >= 3 && val.length >= 32;
  });
}

/**
 * Main detection entry point.
 */
export function runDetection(text: string, settings: AppSettings): DetectionCandidate[] {
  if (!text.trim()) return [];

  // Phase 1: Extract raw matches
  let rawMatches = extractRawMatches(text);

  // Phase 2: Filter high-entropy false positives
  rawMatches = filterHighEntropy(rawMatches);

  // Phase 3: Filter protected keys
  rawMatches = filterProtectedKeys(rawMatches, text);

  // Phase 4: Filter allowlisted values
  rawMatches = rawMatches.filter(m => !isAllowlisted(m.rawValue, settings.allowlist));

  // Phase 5: Resolve overlaps
  rawMatches = resolveOverlaps(rawMatches);

  // Phase 6: Deduplicate by raw value (keep first occurrence info, count all)
  const seenValues = new Map<string, DetectionCandidate>();
  const candidates: DetectionCandidate[] = [];

  for (const match of rawMatches) {
    const normalizedKey = `${match.entityType}:${match.rawValue.toLowerCase()}`;

    if (seenValues.has(normalizedKey)) {
      // Update occurrence count on existing
      const existing = seenValues.get(normalizedKey)!;
      existing.occurrenceCount = countOccurrences(text, match.rawValue);
      continue;
    }

    const candidate: DetectionCandidate = {
      id: genId(),
      start: match.start,
      end: match.end,
      rawValue: match.rawValue,
      entityType: match.entityType,
      confidence: match.confidence,
      status: CandidateStatus.SUGGESTED,
      replacementToken: '', // Will be set by mapping engine
      scope: settings.normalizedMatchingByType[match.entityType]
        ? ReplaceScope.NORMALIZED_ALL
        : ReplaceScope.EXACT_ALL,
      source: 'auto',
      occurrenceCount: countOccurrences(text, match.rawValue),
    };

    seenValues.set(normalizedKey, candidate);
    candidates.push(candidate);
  }

  return candidates;
}
