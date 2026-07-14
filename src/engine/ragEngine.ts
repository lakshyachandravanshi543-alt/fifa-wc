// =============================================================================
// FIFA World Cup 2026 – OmniSphere: RAG AI Engine
// Simulates a production retrieval-augmented generation pipeline using a
// local knowledge base with token-matching, intent classification, and
// deterministic structured JSON responses.
// =============================================================================

import type {
  AIQueryContext,
  AIQueryIntent,
  AIResponse,
  AIAlert,
  AIStateChange,
  UserPersona,
  SupportedLocale,
} from '../types';
import { KNOWLEDGE_BASE } from '../data/knowledgeBase';
import { sanitizeInput } from '../utils/sanitize';

// ─── Intent Classification ─────────────────────────────────────────────────

const INTENT_TOKEN_MAP: Record<AIQueryIntent, string[]> = {
  navigation: ['gate', 'where', 'find', 'directions', 'seat', 'section', 'navigate', 'enter', 'exit', 'location', 'how to get'],
  transport: ['metro', 'shuttle', 'train', 'transport', 'departure', 'platform', 'subway', 'getting home', 'tram'],
  emergency: ['emergency', 'evacuation', 'danger', 'alarm', 'escape', 'evacuate', 'safety', 'fire alarm', 'assembly point'],
  accessibility: ['wheelchair', 'accessible', 'disability', 'mobility', 'ramp', 'elevator', 'disabled', 'special needs'],
  congestion: ['congestion', 'crowd', 'packed', 'waiting', 'queue', 'bottleneck', 'density', 'surge', 'busy crowd'],
  incident: ['incident', 'report', 'problem', 'alert', 'situation', 'notify', 'medical', 'security', 'infrastructure'],
  shift: ['shift', 'volunteer', 'schedule', 'roster', 'assign', 'staff', 'resource', 'recommendation', 'allocation'],
  crowd_prediction: ['prediction', 'forecast', 'trend', 'peak', 'arrival', 'influx', 'saturation', 'pattern'],
  general: ['food', 'drink', 'concession', 'wifi', 'internet', 'phone', 'information', 'halal', 'vegan'],
};

/**
 * Classifies user query intent using token frequency scoring.
 * Returns the top-scoring intent with a confidence weight.
 */
export function classifyIntent(query: string): { intent: AIQueryIntent; score: number } {
  const lower = query.toLowerCase();
  const scores: Record<AIQueryIntent, number> = {} as Record<AIQueryIntent, number>;

  for (const [intent, tokens] of Object.entries(INTENT_TOKEN_MAP) as [AIQueryIntent, string[]][]) {
    scores[intent] = tokens.reduce((acc, token) => acc + (lower.includes(token) ? 1 : 0), 0);
  }

  const sorted = (Object.entries(scores) as [AIQueryIntent, number][]).sort((a, b) => b[1] - a[1]);
  const [topIntent, topScore] = sorted[0];

  return {
    intent: topScore > 0 ? topIntent : 'general',
    score: topScore,
  };
}

/**
 * Tokenizes query into normalized search tokens.
 */
export function tokenizeQuery(query: string): string[] {
  return query
    .toLowerCase()
    .replace(/[^\w\s]/g, ' ')
    .split(/\s+/)
    .filter((t) => t.length > 3);
}

/**
 * BM25-inspired retrieval: ranks KB entries by token overlap and persona relevance.
 */
function retrieveKBEntries(tokens: string[], intent: AIQueryIntent, persona: UserPersona) {
  const intentTokens = INTENT_TOKEN_MAP[intent] ?? [];
  const allTokens = [...tokens, ...intentTokens];

  return KNOWLEDGE_BASE
    .filter((entry) => entry.persona === 'both' || entry.persona === persona)
    .map((entry) => {
      const tagMatches = entry.tags.filter((tag) =>
        allTokens.some((t) => tag.includes(t) || t.includes(tag))
      ).length;
      const contentMatches = allTokens.filter((t) =>
        entry.content.toLowerCase().includes(t)
      ).length;
      return { entry, score: tagMatches * 3 + contentMatches };
    })
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);
}

// ─── Response Builders ────────────────────────────────────────────────────────

function buildAlerts(intent: AIQueryIntent, persona: UserPersona): AIAlert[] {
  const alerts: AIAlert[] = [];

  if (intent === 'congestion' || intent === 'navigation') {
    alerts.push({
      id: `alert-${Date.now()}-1`,
      type: 'danger',
      title: '⚠ Gate C1 – Critical Congestion',
      body: 'Gate C1 (South) is at 98% capacity. Fans are being redirected to Gate D1 (West) – currently clear.',
      actionLabel: 'View on Map',
      actionTarget: 'map',
    });
  }
  if (intent === 'transport') {
    alerts.push({
      id: `alert-${Date.now()}-2`,
      type: 'info',
      title: '🚇 Next Metro in 4 minutes',
      body: 'Silver Line (Platform P1) – Downtown LA. Capacity: Available.',
      actionLabel: 'Show Routes',
      actionTarget: 'transport',
    });
  }
  if (intent === 'emergency') {
    alerts.push({
      id: `alert-${Date.now()}-3`,
      type: 'danger',
      title: '🚨 Emergency Protocol Active',
      body: 'Follow green emergency exit signs. Walk to nearest assembly point. Do NOT use elevators.',
      actionLabel: 'Show Exits',
      actionTarget: 'map',
    });
  }
  if (intent === 'shift' && persona === 'staff') {
    alerts.push({
      id: `alert-${Date.now()}-4`,
      type: 'warning',
      title: '👥 Shift Gap Detected',
      body: 'Gate C1 has 3 absent volunteers. 12 reserves available at Operations Hub.',
      actionLabel: 'View Shifts',
      actionTarget: 'shifts',
    });
  }
  if (intent === 'crowd_prediction' && persona === 'staff') {
    alerts.push({
      id: `alert-${Date.now()}-5`,
      type: 'warning',
      title: '📊 Crowd Saturation Forecast',
      body: 'South Stand predicted CRITICAL by 16:15. Pre-position resources now.',
    });
  }

  return alerts;
}

function buildStateChanges(intent: AIQueryIntent): AIStateChange {
  switch (intent) {
    case 'navigation':
    case 'congestion':
      return { highlightGates: ['G-C1', 'G-D1'], highlightSectors: ['S-S'] };
    case 'transport':
      return { showTransportPanel: true };
    case 'emergency':
      return { highlightGates: ['G-A1', 'G-B1', 'G-C1', 'G-D1'] };
    case 'accessibility':
      return { highlightGates: ['G-A1', 'G-D1'] };
    case 'crowd_prediction':
      return { highlightSectors: ['S-S', 'S-N'] };
    default:
      return {};
  }
}

function buildMarkdown(
  query: string,
  intent: AIQueryIntent,
  results: ReturnType<typeof retrieveKBEntries>,
  persona: UserPersona,
  locale: SupportedLocale
): string {
  if (results.length === 0) {
    return `## OmniSphere AI Response\n\nI couldn't find specific information for your query. Please contact the nearest information desk or staff member for assistance.\n\n> **Tip:** Try asking about gates, transport, seating, accessibility, or emergency procedures.`;
  }

  const top = results[0].entry;
  const additionalTitles = results.slice(1).map((r) => `- ${r.entry.title}`).join('\n');

  let header = `## ${top.title}\n\n`;
  let content = top.content
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .join('\n\n');

  let footer = '';
  if (results.length > 1) {
    footer = `\n\n---\n\n**Related Information:**\n${additionalTitles}`;
  }

  if (persona === 'staff') {
    const urgencyNote = intent === 'congestion' || intent === 'crowd_prediction'
      ? '\n\n> 🔴 **OPERATIONAL PRIORITY:** Immediate action recommended based on current sensor data.'
      : '';
    return `${header}${content}${urgencyNote}${footer}`;
  }

  return `${header}${content}${footer}`;
}

// ─── Main RAG Engine Function ─────────────────────────────────────────────────

const REQUEST_COUNTER = { count: 0 };

/**
 * Primary RAG query processor. Sanitizes input, classifies intent,
 * retrieves relevant KB entries, and returns a deterministic AIResponse.
 */
export async function processRAGQuery(
  rawQuery: string,
  persona: UserPersona,
  locale: SupportedLocale,
  stadiumId: string
): Promise<AIResponse> {
  const start = performance.now();

  // Sanitize input to prevent XSS/injection
  const sanitized = sanitizeInput(rawQuery);
  if (!sanitized.trim()) {
    return buildErrorResponse('Empty or invalid query after sanitization.');
  }

  // Tokenize and classify
  const tokens = tokenizeQuery(sanitized);
  const { intent, score } = classifyIntent(sanitized);

  // Retrieve KB entries
  const results = retrieveKBEntries(tokens, intent, persona);

  // Build response components
  const markdown = buildMarkdown(sanitized, intent, results, persona, locale);
  const alerts = buildAlerts(intent, persona);
  const stateChanges = buildStateChanges(intent);
  const sources = results.map((r) => r.entry.title);

  // Confidence: normalized based on retrieval scores and intent match
  const maxScore = Math.max(...results.map((r) => r.score), 1);
  const confidence = Math.min(0.95, (score * 0.3 + maxScore * 0.7) / 10 + 0.45);

  const processingMs = Math.round(performance.now() - start);
  REQUEST_COUNTER.count++;

  return {
    requestId: `req-${REQUEST_COUNTER.count}-${Date.now()}`,
    intent,
    markdown,
    alerts,
    stateChanges,
    confidence: parseFloat(confidence.toFixed(2)),
    sources,
    processingMs,
  };
}

function buildErrorResponse(reason: string): AIResponse {
  return {
    requestId: `req-err-${Date.now()}`,
    intent: 'general',
    markdown: `## Unable to Process Query\n\n${reason}\n\nPlease rephrase your question or contact venue staff for assistance.`,
    alerts: [],
    stateChanges: {},
    confidence: 0,
    sources: [],
    processingMs: 0,
  };
}
