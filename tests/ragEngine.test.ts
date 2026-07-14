// =============================================================================
// Tests: RAG Engine Unit Tests
// Tests intent classification, tokenization, and response building.
// =============================================================================

import { describe, it, expect } from 'vitest';
import {
  classifyIntent,
  tokenizeQuery,
  processRAGQuery,
} from '../src/engine/ragEngine';

describe('tokenizeQuery', () => {
  it('splits query into lowercase tokens', () => {
    const tokens = tokenizeQuery('Where is Gate A1?');
    expect(tokens).toContain('where');
    expect(tokens).toContain('gate');
  });

  it('filters tokens shorter than 4 chars', () => {
    const tokens = tokenizeQuery('Is the bus here now?');
    expect(tokens).not.toContain('is');
    expect(tokens).not.toContain('the');
    expect(tokens).not.toContain('bus');
    expect(tokens).toContain('here');
  });

  it('strips punctuation', () => {
    const tokens = tokenizeQuery('Help! Emergency!');
    expect(tokens).toContain('help');
    expect(tokens).toContain('emergency');
    expect(tokens.every((t) => !/[!?,.]/.test(t))).toBe(true);
  });

  it('returns empty array for empty string', () => {
    const tokens = tokenizeQuery('');
    expect(tokens).toHaveLength(0);
  });
});

describe('classifyIntent', () => {
  it('classifies navigation queries correctly', () => {
    const { intent } = classifyIntent('Where is Gate A1 and how do I find my seat?');
    expect(intent).toBe('navigation');
  });

  it('classifies transport queries correctly', () => {
    const { intent } = classifyIntent('What is the next metro train departure from the platform?');
    expect(intent).toBe('transport');
  });

  it('classifies emergency queries correctly', () => {
    const { intent } = classifyIntent('Emergency evacuation – where is the assembly point?');
    expect(intent).toBe('emergency');
  });

  it('classifies accessibility queries correctly', () => {
    const { intent } = classifyIntent('I need wheelchair access and accessible route');
    expect(intent).toBe('accessibility');
  });

  it('classifies congestion queries correctly', () => {
    const { intent } = classifyIntent('Gate C1 has critical crowd density and congestion');
    expect(intent).toBe('congestion');
  });

  it('classifies incident queries for staff correctly', () => {
    const { intent } = classifyIntent('Log a security incident at the south stand');
    expect(intent).toBe('incident');
  });

  it('classifies shift queries for staff correctly', () => {
    const { intent } = classifyIntent('Show volunteer shift schedule and roster assignment');
    expect(intent).toBe('shift');
  });

  it('classifies crowd prediction queries correctly', () => {
    const { intent } = classifyIntent('What is the predicted crowd influx peak arrival time?');
    expect(intent).toBe('crowd_prediction');
  });

  it('falls back to general for unrecognized queries', () => {
    const { intent } = classifyIntent('xyzabc completely unknown query foobar');
    expect(intent).toBe('general');
  });

  it('returns higher score for clear intent matches', () => {
    const nav = classifyIntent('find gate navigate directions');
    const transport = classifyIntent('bus metro shuttle departure');
    expect(nav.score).toBeGreaterThan(0);
    expect(transport.score).toBeGreaterThan(0);
  });
});

describe('processRAGQuery', () => {
  it('returns a valid AIResponse structure', async () => {
    const response = await processRAGQuery('Where is Gate A1?', 'fan', 'en', 'sofi');
    expect(response).toHaveProperty('requestId');
    expect(response).toHaveProperty('intent');
    expect(response).toHaveProperty('markdown');
    expect(response).toHaveProperty('alerts');
    expect(response).toHaveProperty('confidence');
    expect(response).toHaveProperty('sources');
    expect(response).toHaveProperty('processingMs');
  });

  it('confidence is between 0 and 1', async () => {
    const response = await processRAGQuery('How do I get to my seat?', 'fan', 'en', 'sofi');
    expect(response.confidence).toBeGreaterThanOrEqual(0);
    expect(response.confidence).toBeLessThanOrEqual(1);
  });

  it('returns markdown string', async () => {
    const response = await processRAGQuery('Show transport routes', 'fan', 'en', 'sofi');
    expect(typeof response.markdown).toBe('string');
    expect(response.markdown.length).toBeGreaterThan(0);
  });

  it('returns alerts as an array', async () => {
    const response = await processRAGQuery('Emergency evacuation procedure', 'fan', 'en', 'sofi');
    expect(Array.isArray(response.alerts)).toBe(true);
  });

  it('handles sanitized empty input gracefully', async () => {
    const response = await processRAGQuery('   ', 'fan', 'en', 'sofi');
    expect(response.confidence).toBe(0);
    expect(response.markdown).toContain('Unable to Process');
  });

  it('handles staff persona queries for shift info', async () => {
    const response = await processRAGQuery('Show volunteer shift recommendations', 'staff', 'en', 'sofi');
    expect(response.intent).toBe('shift');
    expect(response.sources.length).toBeGreaterThan(0);
  });

  it('generates unique requestIds', async () => {
    const r1 = await processRAGQuery('Gate navigation', 'fan', 'en', 'sofi');
    const r2 = await processRAGQuery('Transport routes', 'fan', 'en', 'sofi');
    expect(r1.requestId).not.toBe(r2.requestId);
  });
});
