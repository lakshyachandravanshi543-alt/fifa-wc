import { describe, it, expect, vi, beforeEach } from 'vitest';
import { processRAGQuery } from '../src/engine/ragEngine';

const mockGenerateContent = vi.fn();
vi.mock('@google/genai', () => {
  class MockGoogleGenAI {
    models = { generateContent: mockGenerateContent };
  }
  return {
    GoogleGenAI: MockGoogleGenAI,
    Type: { OBJECT: 'OBJECT', STRING: 'STRING', ARRAY: 'ARRAY', NUMBER: 'NUMBER', BOOLEAN: 'BOOLEAN' }
  };
});

describe('ragEngine', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    sessionStorage.clear();
  });

  it('handles empty query', async () => {
    const res = await processRAGQuery('   ', 'fan', 'en', 'stadium-1');
    expect(res.intent).toBe('general');
    expect(res.markdown).toContain('Empty or invalid query');
  });

  it('handles API key missing', async () => {
    const originalEnv = import.meta.env.VITE_GEMINI_API_KEY;
    import.meta.env.VITE_GEMINI_API_KEY = '';
    const res = await processRAGQuery('where is my seat', 'fan', 'en', 'stadium-1');
    expect(res.markdown).toContain('Missing VITE_GEMINI_API_KEY');
    import.meta.env.VITE_GEMINI_API_KEY = originalEnv;
  });

  it('processes valid query successfully and caches', async () => {
    mockGenerateContent.mockResolvedValueOnce({
      text: JSON.stringify({
        intent: 'navigation',
        markdown: 'Go to gate A',
        alerts: [],
        stateChanges: {},
        confidence: 0.95
      })
    });
    const res = await processRAGQuery('where is gate A', 'fan', 'en', 'stadium-1');
    expect(res.intent).toBe('navigation');
    expect(res.markdown).toBe('Go to gate A');
    expect(res.confidence).toBe(0.95);
    
    // Test cache hit
    const cachedRes = await processRAGQuery('where is gate A', 'fan', 'en', 'stadium-1');
    expect(cachedRes.processingMs).toBe(0); // indicates it came from cache
  });

  it('handles missing optional fields in Gemini response', async () => {
    mockGenerateContent.mockResolvedValueOnce({
      text: JSON.stringify({
        intent: 'navigation',
        markdown: 'Go to gate B'
        // omitting alerts, stateChanges, confidence to hit fallback branches
      })
    });
    const res = await processRAGQuery('where is gate B', 'fan', 'en', 'stadium-1');
    expect(res.intent).toBe('navigation');
    expect(res.alerts).toEqual([]);
    expect(res.stateChanges).toEqual({});
    expect(res.confidence).toBe(0.85);
  });

  it('handles empty response from Gemini', async () => {
    mockGenerateContent.mockResolvedValueOnce({ text: '' });
    const res = await processRAGQuery('some valid query', 'fan', 'en', 'stadium-1');
    expect(res.markdown).toContain('Empty response from Gemini');
  });

  it('handles sessionStorage exception on get', async () => {
    const originalGet = Storage.prototype.getItem;
    Storage.prototype.getItem = vi.fn(() => { throw new Error('Storage error'); });
    mockGenerateContent.mockResolvedValueOnce({
      text: JSON.stringify({
        intent: 'general',
        markdown: 'No cache',
        alerts: [], stateChanges: {}, confidence: 1
      })
    });
    const res = await processRAGQuery('storage get error', 'fan', 'en', 'stadium-1');
    expect(res.markdown).toBe('No cache');
    Storage.prototype.getItem = originalGet;
  });

  it('handles sessionStorage exception on set', async () => {
    const originalSet = Storage.prototype.setItem;
    Storage.prototype.setItem = vi.fn(() => { throw new Error('Storage error'); });
    mockGenerateContent.mockResolvedValueOnce({
      text: JSON.stringify({
        intent: 'general',
        markdown: 'No cache set',
        alerts: [], stateChanges: {}, confidence: 1
      })
    });
    const res = await processRAGQuery('storage set error', 'fan', 'en', 'stadium-1');
    expect(res.markdown).toBe('No cache set');
    Storage.prototype.setItem = originalSet;
  });
});
