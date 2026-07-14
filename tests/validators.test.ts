// =============================================================================
// Tests: Validation & Sanitization Utility Unit Tests
// Tests input sanitization, validation logic, and formatting helpers.
// =============================================================================

import { describe, it, expect } from 'vitest';
import {
  sanitizeInput,
  validateSearchQuery,
  validateIncidentForm,
  formatRelativeTime,
  formatDeparture,
  toPercent,
  generateId,
} from '../src/utils/sanitize';

describe('sanitizeInput', () => {
  it('removes script tags', () => {
    const result = sanitizeInput('<script>alert("xss")</script>Hello');
    expect(result).not.toContain('<script>');
    expect(result).not.toContain('alert');
    expect(result).toContain('Hello');
  });

  it('removes javascript: protocol', () => {
    const result = sanitizeInput('javascript:alert(1)');
    expect(result).not.toContain('javascript:');
  });

  it('encodes angle brackets', () => {
    const result = sanitizeInput('<b>Bold</b>');
    expect(result).toContain('&lt;');
    expect(result).toContain('&gt;');
    expect(result).not.toContain('<b>');
    expect(result).toContain('Bold');
  });

  it('strips onclick event handlers', () => {
    const result = sanitizeInput('<div onclick="evil()">Click me</div>');
    expect(result).not.toContain('onclick');
  });

  it('trims whitespace', () => {
    const result = sanitizeInput('  hello world  ');
    expect(result).toBe('hello world');
  });

  it('limits input to 500 characters', () => {
    const long = 'a'.repeat(600);
    expect(sanitizeInput(long).length).toBeLessThanOrEqual(500);
  });

  it('returns empty string for non-string input', () => {
    // @ts-expect-error – testing runtime behavior
    expect(sanitizeInput(null)).toBe('');
    // @ts-expect-error
    expect(sanitizeInput(123)).toBe('');
  });

  it('passes safe text through unchanged', () => {
    const safe = 'Where is Gate A1? I need accessible transport.';
    expect(sanitizeInput(safe)).toBe(safe);
  });
});

describe('validateSearchQuery', () => {
  it('returns valid for a normal query', () => {
    const { valid } = validateSearchQuery('Where is Gate A1?');
    expect(valid).toBe(true);
  });

  it('returns invalid for empty string', () => {
    const { valid, error } = validateSearchQuery('');
    expect(valid).toBe(false);
    expect(error).toBeTruthy();
  });

  it('returns invalid for whitespace-only string', () => {
    const { valid } = validateSearchQuery('   ');
    expect(valid).toBe(false);
  });

  it('returns invalid for single character', () => {
    const { valid } = validateSearchQuery('a');
    expect(valid).toBe(false);
  });

  it('returns invalid for SQL injection attempt', () => {
    const { valid } = validateSearchQuery("SELECT * FROM incidents WHERE 1=1");
    expect(valid).toBe(false);
  });

  it('returns invalid for DROP TABLE attempt', () => {
    const { valid } = validateSearchQuery("'; DROP TABLE users; --");
    expect(valid).toBe(false);
  });

  it('returns invalid for script injection', () => {
    const { valid } = validateSearchQuery('<script>alert(1)</script>');
    expect(valid).toBe(false);
  });

  it('returns invalid for strings over 500 chars', () => {
    const { valid } = validateSearchQuery('a'.repeat(501));
    expect(valid).toBe(false);
  });
});

describe('validateIncidentForm', () => {
  const validForm = {
    location: 'Gate C1 South',
    description: 'Critical crowd density detected at the south entry gate.',
    type: 'crowd',
    severity: 'critical',
  };

  it('returns valid for a complete form', () => {
    const { valid } = validateIncidentForm(validForm);
    expect(valid).toBe(true);
  });

  it('returns error when location is missing', () => {
    const { valid, errors } = validateIncidentForm({ ...validForm, location: 'ab' });
    expect(valid).toBe(false);
    expect(errors.location).toBeTruthy();
  });

  it('returns error when description is too short', () => {
    const { valid, errors } = validateIncidentForm({ ...validForm, description: 'Short' });
    expect(valid).toBe(false);
    expect(errors.description).toBeTruthy();
  });

  it('returns error when type is missing', () => {
    const { valid, errors } = validateIncidentForm({ ...validForm, type: '' });
    expect(valid).toBe(false);
    expect(errors.type).toBeTruthy();
  });

  it('returns error when severity is missing', () => {
    const { valid, errors } = validateIncidentForm({ ...validForm, severity: '' });
    expect(valid).toBe(false);
    expect(errors.severity).toBeTruthy();
  });

  it('returns multiple errors simultaneously', () => {
    const { valid, errors } = validateIncidentForm({ location: '', description: '', type: '', severity: '' });
    expect(valid).toBe(false);
    expect(Object.keys(errors).length).toBeGreaterThan(1);
  });
});

describe('formatRelativeTime', () => {
  it('formats recent past time', () => {
    const past = new Date(Date.now() - 30000).toISOString();
    expect(formatRelativeTime(past)).toBe('30s ago');
  });

  it('formats minutes ago', () => {
    const past = new Date(Date.now() - 5 * 60000).toISOString();
    expect(formatRelativeTime(past)).toBe('5m ago');
  });

  it('formats future time', () => {
    const future = new Date(Date.now() + 3 * 60000).toISOString();
    expect(formatRelativeTime(future)).toBe('in 3m');
  });
});

describe('formatDeparture', () => {
  it('returns "Departing now" for past timestamps', () => {
    const past = new Date(Date.now() - 1000).toISOString();
    expect(formatDeparture(past)).toBe('Departing now');
  });

  it('formats future departures in minutes and seconds', () => {
    const future = new Date(Date.now() + 5 * 60000 + 30000).toISOString();
    const result = formatDeparture(future);
    expect(result).toContain('5m');
  });
});

describe('toPercent', () => {
  it('calculates percentage correctly', () => {
    expect(toPercent(50, 100)).toBe('50%');
  });

  it('caps at 100%', () => {
    expect(toPercent(150, 100)).toBe('100%');
  });

  it('returns 0% for zero total', () => {
    expect(toPercent(50, 0)).toBe('0%');
  });

  it('rounds to nearest integer', () => {
    expect(toPercent(1, 3)).toBe('33%');
  });
});

describe('generateId', () => {
  it('generates a string ID', () => {
    const id = generateId('test');
    expect(typeof id).toBe('string');
    expect(id.startsWith('test-')).toBe(true);
  });

  it('generates unique IDs', () => {
    const ids = new Set(Array.from({ length: 100 }, () => generateId('id')));
    expect(ids.size).toBe(100);
  });
});
