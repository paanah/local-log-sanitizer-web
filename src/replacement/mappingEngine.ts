import { EntityType, ReplacementMapping } from '../types';

/**
 * Deterministic mapping engine: assigns stable counter-based tokens per entity type.
 * Same raw value always gets the same token within a session.
 */
export class MappingEngine {
  private counters: Map<EntityType, number> = new Map();
  private mappings: Map<string, string> = new Map(); // "TYPE:rawValue" -> token

  /**
   * Get existing token or create a new one for the given raw value and type.
   */
  getOrCreate(rawValue: string, entityType: EntityType): string {
    const key = `${entityType}:${rawValue}`;
    const existing = this.mappings.get(key);
    if (existing) return existing;

    const count = (this.counters.get(entityType) || 0) + 1;
    this.counters.set(entityType, count);
    const token = `${entityType}_${String(count).padStart(2, '0')}`;
    this.mappings.set(key, token);
    return token;
  }

  /**
   * Get token for a raw value if it exists.
   */
  get(rawValue: string, entityType: EntityType): string | undefined {
    return this.mappings.get(`${entityType}:${rawValue}`);
  }

  /**
   * Update or set a specific mapping.
   */
  set(rawValue: string, entityType: EntityType, token: string): void {
    this.mappings.set(`${entityType}:${rawValue}`, token);
  }

  /**
   * Get all mappings as an array.
   */
  getAll(): ReplacementMapping[] {
    const result: ReplacementMapping[] = [];
    for (const [key, token] of this.mappings) {
      const colonIdx = key.indexOf(':');
      const entityType = key.substring(0, colonIdx) as EntityType;
      const rawValue = key.substring(colonIdx + 1);
      result.push({
        entityType,
        rawValue,
        replacementToken: token,
        matchMode: 'EXACT_ALL' as any,
        source: 'auto',
      });
    }
    return result;
  }

  /**
   * Reset all counters and mappings.
   */
  reset(): void {
    this.counters.clear();
    this.mappings.clear();
  }

  /**
   * Export as JSON string.
   */
  exportJSON(): string {
    return JSON.stringify(this.getAll(), null, 2);
  }
}
