import { DetectionCandidate, CandidateStatus } from '../types';
import { findAllMatches } from './normalizer';
import { MappingEngine } from './mappingEngine';

interface ReplacementOp {
  start: number;
  end: number;
  replacement: string;
}

/**
 * Generate sanitized text by applying all approved replacements.
 * Uses descending offset order to prevent index corruption.
 * Never replaces inside already-replaced placeholder tokens.
 */
export function applySanitization(
  text: string,
  candidates: DetectionCandidate[],
  mappingEngine: MappingEngine
): string {
  // Collect only approved / manual candidates
  const approved = candidates.filter(
    c => c.status === CandidateStatus.APPROVED || c.status === CandidateStatus.MANUAL
  );

  if (approved.length === 0) return text;

  // Build all replacement operations
  const ops: ReplacementOp[] = [];

  for (const candidate of approved) {
    const token = candidate.replacementToken ||
      mappingEngine.getOrCreate(candidate.rawValue, candidate.entityType);

    const spans = findAllMatches(text, candidate.rawValue, candidate.scope);

    for (const span of spans) {
      ops.push({
        start: span.start,
        end: span.end,
        replacement: token,
      });
    }
  }

  // Remove overlapping ops: keep longest span on overlap
  const sortedOps = resolveOverlappingOps(ops);

  // Apply replacements in descending order to preserve indices
  let result = text;
  for (const op of sortedOps) {
    result = result.substring(0, op.start) + op.replacement + result.substring(op.end);
  }

  return result;
}

/**
 * Resolve overlapping replacement operations.
 * Sort by start ascending, then remove overlaps keeping longer spans.
 * Return in descending order for safe replacement.
 */
function resolveOverlappingOps(ops: ReplacementOp[]): ReplacementOp[] {
  if (ops.length === 0) return [];

  // Sort by start ascending, length descending
  const sorted = [...ops].sort((a, b) => {
    if (a.start !== b.start) return a.start - b.start;
    return (b.end - b.start) - (a.end - a.start);
  });

  // Remove overlaps
  const resolved: ReplacementOp[] = [sorted[0]];
  for (let i = 1; i < sorted.length; i++) {
    const last = resolved[resolved.length - 1];
    if (sorted[i].start >= last.end) {
      resolved.push(sorted[i]);
    }
    // Otherwise skip the overlapping op
  }

  // Return in descending order for right-to-left replacement
  return resolved.reverse();
}
