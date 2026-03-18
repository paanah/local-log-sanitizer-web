import { describe, it, expect, beforeEach } from 'vitest';
import { MappingEngine } from '../replacement/mappingEngine';
import { applySanitization } from '../replacement/replacer';
import type { DetectionCandidate } from '../types';
import { EntityType, Confidence, CandidateStatus, ReplaceScope } from '../types';

describe('Mapping Engine', () => {
  let mapping: MappingEngine;

  beforeEach(() => {
    mapping = new MappingEngine();
  });

  it('assigns deterministic tokens per entity type', () => {
    expect(mapping.getOrCreate('alice', EntityType.USER)).toBe('USER_01');
    expect(mapping.getOrCreate('bob', EntityType.USER)).toBe('USER_02');
    expect(mapping.getOrCreate('1.1.1.1', EntityType.IP)).toBe('IP_01');
    
    // Exact same returns same token
    expect(mapping.getOrCreate('alice', EntityType.USER)).toBe('USER_01');
  });

  it('resets correctly', () => {
    mapping.getOrCreate('alice', EntityType.USER);
    expect(mapping.getAll().length).toBe(1);
    
    mapping.reset();
    expect(mapping.getAll().length).toBe(0);
    expect(mapping.getOrCreate('alice', EntityType.USER)).toBe('USER_01'); // Starts fresh
  });
});

describe('Replacer Engine', () => {
  let mapping: MappingEngine;

  beforeEach(() => {
    mapping = new MappingEngine();
  });

  it('safely replaces text without corrupting indices', () => {
    const text = 'User alice logged from 10.0.0.1 and alice did x.';
    
    const candidates: DetectionCandidate[] = [
      {
        id: '1', start: 5, end: 10, rawValue: 'alice', entityType: EntityType.USER,
        confidence: Confidence.HIGH, status: CandidateStatus.APPROVED, scope: ReplaceScope.NORMALIZED_ALL,
        replacementToken: 'USER_01', source: 'auto', occurrenceCount: 2
      },
      {
        id: '2', start: 23, end: 31, rawValue: '10.0.0.1', entityType: EntityType.IP,
        confidence: Confidence.HIGH, status: CandidateStatus.APPROVED, scope: ReplaceScope.EXACT_ALL,
        replacementToken: 'IP_01', source: 'auto', occurrenceCount: 1
      }
    ];

    const result = applySanitization(text, candidates, mapping);
    expect(result).toBe('User USER_01 logged from IP_01 and USER_01 did x.');
  });

  it('ignores non-approved candidates', () => {
    const text = 'User alice logged from 10.0.0.1.';
    
    const candidates: DetectionCandidate[] = [
      {
        id: '1', start: 5, end: 10, rawValue: 'alice', entityType: EntityType.USER,
        confidence: Confidence.HIGH, status: CandidateStatus.SUGGESTED, scope: ReplaceScope.NORMALIZED_ALL,
        replacementToken: 'USER_01', source: 'auto', occurrenceCount: 1
      }
    ];

    const result = applySanitization(text, candidates, mapping);
    // Because status is SUGGESTED (not APPROVED), it should not replace
    expect(result).toBe(text);
  });
});
