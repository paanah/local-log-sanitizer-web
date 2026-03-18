import { describe, it, expect } from 'vitest';
import { runDetection } from '../detection/detector';
import { extractProtectedKeySpans, isProtectedKey } from '../detection/keyValueParser';
import { EntityType, DEFAULT_SETTINGS } from '../types';

describe('Detector Engine', () => {
  it('detects IPv4, IPv6, and Email', () => {
    const text = 'Contact test@acmecorp.com from 192.168.1.100 or 2001:db8:85a3:8d3:1319:8a2e:370:7348';
    const c = runDetection(text, DEFAULT_SETTINGS);

    expect(c.find(x => x.rawValue === 'test@acmecorp.com')?.entityType).toBe(EntityType.EMAIL);
    expect(c.find(x => x.rawValue === '192.168.1.100')?.entityType).toBe(EntityType.IP);
    expect(c.find(x => x.rawValue === '2001:db8:85a3:8d3:1319:8a2e:370:7348')?.entityType).toBe(EntityType.IP);
  });

  it('detects UUIDs and Tokens', () => {
    const text = 'Session f8a3b7c2-1234-5678-9abc-def012345678 Auth Bearer abc123xyz789token';
    const c = runDetection(text, DEFAULT_SETTINGS);

    expect(c.find(x => x.rawValue === 'f8a3b7c2-1234-5678-9abc-def012345678')?.entityType).toBe(EntityType.UUID);
    expect(c.find(x => x.rawValue === 'abc123xyz789token')?.entityType).toBe(EntityType.TOKEN);
  });

  it('detects Windows and POSIX paths', () => {
    const text = 'Opened C:\\Users\\jsmith\\AppData\\Local\\Temp\\update.exe and /home/alice/scripts/deploy.sh';
    const c = runDetection(text, DEFAULT_SETTINGS);

    expect(c.find(x => x.rawValue.includes('C:\\Users\\jsmith'))?.entityType).toBe(EntityType.PATH);
    expect(c.find(x => x.rawValue.includes('/home/alice/'))?.entityType).toBe(EntityType.PATH);
  });

  it('deduplicates and counts occurrences', () => {
    const text = '10.0.0.1 did x, then 10.0.0.1 did y, and finally 10.0.0.1 did z.';
    const c = runDetection(text, DEFAULT_SETTINGS);

    const ips = c.filter(x => x.rawValue === '10.0.0.1');
    expect(ips.length).toBe(1); // deduplicated
    expect(ips[0].occurrenceCount).toBe(3); // counted 3 times
  });

  it('respects allowlist', () => {
    const text = 'Process cmd.exe connected to 127.0.0.1 running as SYSTEM';
    const c = runDetection(text, DEFAULT_SETTINGS);
    
    // Default allowlist omits cmd.exe, 127.0.0.1, and SYSTEM
    expect(c.length).toBe(0);
  });
});

describe('Protected Key Parser', () => {
  it('protects keys in key=value format', () => {
    const text = 'EventID=4688 UserName=jsmith';
    const keys = extractProtectedKeySpans(text);
    
    // "EventID=" and "UserName=" are protected
    expect(keys.length).toBe(2);
    expect(text.substring(keys[0].start, keys[0].end)).toMatch(/EventID\s*=/);
    expect(text.substring(keys[1].start, keys[1].end)).toMatch(/UserName\s*=/);
    
    // jsmith should NOT be protected
    const jsmithStart = text.indexOf('jsmith');
    expect(isProtectedKey(jsmithStart, jsmithStart + 6, keys)).toBe(false);
  });

  it('protects JSON keys', () => {
    const text = '{"user_email": "alice@acmecorp.com"}';
    const keys = extractProtectedKeySpans(text);
    
    expect(keys.length).toBe(1);
    expect(text.substring(keys[0].start, keys[0].end)).toBe('"user_email"');
    
    const emailStart = text.indexOf('alice@acmecorp.com');
    expect(isProtectedKey(emailStart, emailStart + 18, keys)).toBe(false);
  });
});
