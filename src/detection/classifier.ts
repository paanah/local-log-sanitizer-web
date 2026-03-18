import { Confidence } from '../types';

/**
 * Classify confidence for a detected entity based on type and context.
 */
export function classifyConfidence(
  _rawValue: string,
  patternName: string
): Confidence {
  // High confidence patterns
  const highPatterns = new Set([
    'email', 'ipv4', 'ipv6', 'uuid',
    'bearer', 'basic_auth', 'jwt', 'cookie_session',
  ]);

  if (highPatterns.has(patternName)) return Confidence.HIGH;

  // Medium confidence patterns
  const mediumPatterns = new Set([
    'domain_user', 'upn', 'fqdn', 'hostname_kv',
    'win_path', 'posix_path', 'url',
  ]);

  if (mediumPatterns.has(patternName)) return Confidence.MEDIUM;

  // Everything else is low
  return Confidence.LOW;
}

/**
 * Returns a numeric confidence score for sorting purposes.
 */
export function confidenceScore(confidence: Confidence): number {
  switch (confidence) {
    case Confidence.HIGH: return 3;
    case Confidence.MEDIUM: return 2;
    case Confidence.LOW: return 1;
    default: return 0;
  }
}
