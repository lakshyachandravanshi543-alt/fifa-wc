// =============================================================================
// Tests: Context Router Unit Tests
// Tests persona routing, intent filtering, and prompt generation.
// =============================================================================

import { describe, it, expect } from 'vitest';
import {
  getAllowedIntents,
  buildQueryContext,
  routeQuery,
  getSuggestedPrompts,
} from '../src/engine/contextRouter';

describe('getAllowedIntents', () => {
  it('returns fan-appropriate intents for fan persona', () => {
    const intents = getAllowedIntents('fan');
    expect(intents).toContain('navigation');
    expect(intents).toContain('transport');
    expect(intents).toContain('emergency');
    expect(intents).toContain('accessibility');
    expect(intents).not.toContain('shift');
    expect(intents).not.toContain('crowd_prediction');
    expect(intents).not.toContain('incident');
  });

  it('returns staff-appropriate intents for staff persona', () => {
    const intents = getAllowedIntents('staff');
    expect(intents).toContain('shift');
    expect(intents).toContain('crowd_prediction');
    expect(intents).toContain('incident');
    expect(intents).toContain('congestion');
    expect(intents).toContain('emergency');
  });

  it('staff intents are a superset of fan intents', () => {
    const fanIntents = getAllowedIntents('fan');
    const staffIntents = getAllowedIntents('staff');
    // All fan intents should also be available to staff
    fanIntents.forEach((intent) => {
      expect(staffIntents).toContain(intent);
    });
  });
});

describe('buildQueryContext', () => {
  it('returns fan preamble for fan persona', () => {
    const ctx = buildQueryContext('fan', 'en', 'sofi');
    expect(ctx.preamble).toContain('fan assistant');
    expect(ctx.persona).toBe('fan');
    expect(ctx.locale).toBe('en');
    expect(ctx.stadiumId).toBe('sofi');
  });

  it('returns staff preamble for staff persona', () => {
    const ctx = buildQueryContext('staff', 'en', 'sofi');
    expect(ctx.preamble).toContain('operational intelligence');
    expect(ctx.persona).toBe('staff');
  });

  it('context includes locale and stadiumId', () => {
    const ctx = buildQueryContext('fan', 'es', 'metlife');
    expect(ctx.locale).toBe('es');
    expect(ctx.stadiumId).toBe('metlife');
  });
});

describe('routeQuery', () => {
  it('returns response with contextPreamble', async () => {
    const result = await routeQuery('Where is the exit?', 'fan', 'en', 'sofi');
    expect(result).toHaveProperty('contextPreamble');
    expect(typeof result.contextPreamble).toBe('string');
  });

  it('fan persona does not get shift intent', async () => {
    // Even if query contains "shift", fan should get a fallback
    const result = await routeQuery('volunteer shift roster assignment schedule', 'fan', 'en', 'sofi');
    expect(getAllowedIntents('fan')).not.toContain('shift');
    expect(getAllowedIntents('fan')).toContain(result.intent);
  });

  it('staff persona can get crowd_prediction intent', async () => {
    const result = await routeQuery('What is the predicted crowd peak influx time?', 'staff', 'en', 'sofi');
    expect(['crowd_prediction', 'general', 'congestion']).toContain(result.intent);
  });

  it('returns valid markdown and alerts', async () => {
    const result = await routeQuery('Emergency evacuation', 'fan', 'en', 'sofi');
    expect(result.markdown).toBeTruthy();
    expect(Array.isArray(result.alerts)).toBe(true);
  });

  it('handles different locales without errors', async () => {
    const locales = ['en', 'es', 'fr', 'ar', 'pt', 'de'] as const;
    for (const locale of locales) {
      const result = await routeQuery('Where is the gate?', 'fan', locale, 'sofi');
      expect(result.requestId).toBeTruthy();
    }
  });
});

describe('getSuggestedPrompts', () => {
  it('returns an array of strings for fan persona', () => {
    const prompts = getSuggestedPrompts('fan');
    expect(Array.isArray(prompts)).toBe(true);
    expect(prompts.length).toBeGreaterThan(0);
    prompts.forEach((p) => expect(typeof p).toBe('string'));
  });

  it('returns an array of strings for staff persona', () => {
    const prompts = getSuggestedPrompts('staff');
    expect(Array.isArray(prompts)).toBe(true);
    expect(prompts.length).toBeGreaterThan(0);
  });

  it('fan prompts focus on navigation/transport topics', () => {
    const prompts = getSuggestedPrompts('fan');
    const combined = prompts.join(' ').toLowerCase();
    const hasRelevantTopics = ['section', 'metro', 'accessible', 'emergency', 'food'].some((t) =>
      combined.includes(t)
    );
    expect(hasRelevantTopics).toBe(true);
  });

  it('staff prompts focus on operational topics', () => {
    const prompts = getSuggestedPrompts('staff');
    const combined = prompts.join(' ').toLowerCase();
    const hasRelevantTopics = ['crowd', 'shift', 'incident', 'forecast', 'congestion'].some((t) =>
      combined.includes(t)
    );
    expect(hasRelevantTopics).toBe(true);
  });
});
