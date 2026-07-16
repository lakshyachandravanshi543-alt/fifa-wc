import { describe, it, expect, vi } from 'vitest';
import { getAllowedIntents, buildQueryContext, getSuggestedPrompts, routeQuery } from '../src/engine/contextRouter';

// We need to mock GoogleGenAI to test routeQuery since it calls processRAGQuery
const mockGenerateContent = vi.fn();
vi.mock('@google/genai', () => {
  return {
    GoogleGenAI: class { models = { generateContent: mockGenerateContent }; },
    Type: { OBJECT: 'OBJECT', STRING: 'STRING', ARRAY: 'ARRAY', NUMBER: 'NUMBER', BOOLEAN: 'BOOLEAN' }
  };
});

describe('contextRouter', () => {
  it('getAllowedIntents returns correct intents for fan', () => {
    const intents = getAllowedIntents('fan');
    expect(intents).toContain('navigation');
    expect(intents).not.toContain('crowd_prediction');
  });
  
  it('getAllowedIntents returns correct intents for staff', () => {
    const intents = getAllowedIntents('staff');
    expect(intents).toContain('crowd_prediction');
  });

  it('buildQueryContext returns correct preamble', () => {
    const ctx = buildQueryContext('fan', 'en', 'stadium-1');
    expect(ctx.preamble).toContain('fan assistant');
  });

  it('getSuggestedPrompts returns suggestions', () => {
    expect(getSuggestedPrompts('fan').length).toBeGreaterThan(0);
    expect(getSuggestedPrompts('staff').length).toBeGreaterThan(0);
  });

  it('routeQuery falls back to general if intent is not allowed', async () => {
    // A fan trying to ask for crowd_prediction
    mockGenerateContent.mockResolvedValueOnce({
      text: JSON.stringify({
        intent: 'crowd_prediction',
        markdown: 'Predicted crowd is high',
        alerts: [], stateChanges: {}, confidence: 0.9
      })
    });
    const res = await routeQuery('crowd prediction', 'fan', 'en', 'stadium-1');
    expect(res.intent).toBe('general'); // overriden!
    expect(res.contextPreamble).toContain('fan assistant');
  });

  it('routeQuery keeps intent if allowed', async () => {
    mockGenerateContent.mockResolvedValueOnce({
      text: JSON.stringify({
        intent: 'navigation',
        markdown: 'Go left',
        alerts: [], stateChanges: {}, confidence: 0.9
      })
    });
    const res = await routeQuery('where is gate', 'fan', 'en', 'stadium-1');
    expect(res.intent).toBe('navigation'); // allowed
  });
});
