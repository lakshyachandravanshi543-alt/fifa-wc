import { describe, it, expect, vi, afterEach, beforeEach } from 'vitest';
import { sanitizeInput, validateSearchQuery, validateIncidentForm, formatRelativeTime, formatDeparture, toPercent, generateId } from '../src/utils/sanitize';

describe('sanitize utils', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-06-11T12:00:00Z'));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('sanitizeInput handles scripts', () => {
    expect(sanitizeInput('<script>alert(1)</script>hello')).toBe('hello');
  });

  it('validateSearchQuery works', () => {
    expect(validateSearchQuery('').valid).toBe(false);
    expect(validateSearchQuery(' ').valid).toBe(false);
    expect(validateSearchQuery('a').valid).toBe(false);
    expect(validateSearchQuery('a'.repeat(501)).valid).toBe(false);
    expect(validateSearchQuery('abc').valid).toBe(true);
    expect(validateSearchQuery('SELECT * FROM').valid).toBe(false);
    expect(validateSearchQuery('DROP TABLE').valid).toBe(false);
    expect(validateSearchQuery('UNION SELECT').valid).toBe(false);
    expect(validateSearchQuery('javascript:').valid).toBe(false);
  });

  it('validateIncidentForm works', () => {
    expect(validateIncidentForm({ location: 'A', description: 'short', type: 't', severity: 's' }).valid).toBe(false);
    expect(validateIncidentForm({ location: '', description: '', type: '', severity: '' }).valid).toBe(false);
    expect(validateIncidentForm({ location: 'Gate A', description: 'Long description', type: 'medical', severity: 'high' }).valid).toBe(true);
  });

  it('formatRelativeTime works', () => {
    const now = Date.now();
    expect(formatRelativeTime(new Date(now - 10000).toISOString())).toBe('10s ago');
    expect(formatRelativeTime(new Date(now + 10000).toISOString())).toBe('in 10s');
    expect(formatRelativeTime(new Date(now + 3600000).toISOString())).toBe('in 1h');
    expect(formatRelativeTime(new Date(now + 120000).toISOString())).toBe('in 2m');
    
    // Cover the past branches
    expect(formatRelativeTime(new Date(now - 120000).toISOString())).toBe('2m ago');
    expect(formatRelativeTime(new Date(now - 7200000).toISOString())).toBe('2h ago');
    expect(formatRelativeTime(new Date(now - 172800000).toISOString())).toBe('2d ago');
  });

  it('formatDeparture works', () => {
    const now = Date.now();
    expect(formatDeparture(new Date(now - 10000).toISOString())).toBe('Departing now');
    expect(formatDeparture(new Date(now + 65000).toISOString())).toBe('1m 5s');
    expect(formatDeparture(new Date(now + 3605000).toISOString())).toBe('1h 0m');
    expect(formatDeparture(new Date(now + 45000).toISOString())).toBe('45s');
  });

  it('toPercent works', () => {
    expect(toPercent(5, 10)).toBe('50%');
    expect(toPercent(5, 0)).toBe('0%');
  });

  it('generateId works', () => {
    expect(generateId('test').startsWith('test-')).toBe(true);
    
    // Test fallback by deleting crypto.randomUUID
    const originalCrypto = global.crypto;
    // @ts-ignore
    delete global.crypto;
    expect(generateId('test').startsWith('test-')).toBe(true);
    global.crypto = originalCrypto;
  });
});
