// =============================================================================
// FIFA World Cup 2026 – OmniSphere: RAG AI Engine
// Integrates with Google Gemini via @google/genai for real Generative AI responses.
// Uses local knowledge base for context grounding (RAG).
// =============================================================================

import { GoogleGenAI, Type, type Schema } from '@google/genai';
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

// ─── Intent Classification (Fallback / Heuristic) ─────────────────────────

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

function tokenizeQuery(query: string): string[] {
  return query
    .toLowerCase()
    .replace(/[^\w\s]/g, ' ')
    .split(/\s+/)
    .filter((t) => t.length > 3);
}

// Simple local retrieval (BM25-inspired) to get context for Gemini
function retrieveKBEntries(tokens: string[], persona: UserPersona) {
  const allTokens = [...tokens];
  // Add some intent tokens if matched to broaden search
  for (const [intent, intentTokens] of Object.entries(INTENT_TOKEN_MAP)) {
    if (intentTokens.some(t => tokens.includes(t))) {
      allTokens.push(...intentTokens);
    }
  }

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
    .slice(0, 5); // Take top 5 for better context
}

// ─── Main RAG Engine Function ─────────────────────────────────────────────────

const REQUEST_COUNTER = { count: 0 };

export async function processRAGQuery(
  rawQuery: string,
  persona: UserPersona,
  locale: SupportedLocale,
  stadiumId: string,
  preamble?: string
): Promise<AIResponse> {
  const start = performance.now();

  const sanitized = sanitizeInput(rawQuery);
  if (!sanitized.trim()) {
    return buildErrorResponse('Empty or invalid query.');
  }

  const cacheKey = `ragCache_${btoa(encodeURIComponent(`${sanitized}_${persona}_${locale}_${stadiumId}`))}`;
  try {
    const cached = sessionStorage.getItem(cacheKey);
    if (cached) {
      const parsedCache = JSON.parse(cached) as AIResponse;
      parsedCache.processingMs = 0; // Mark as cached
      return parsedCache;
    }
  } catch (e) {
    // Ignore storage errors
  }

  const tokens = tokenizeQuery(sanitized);
  const results = retrieveKBEntries(tokens, persona);
  const sources = results.map((r) => r.entry.title);
  
  // Format knowledge base context for Gemini
  const contextString = results.length > 0 
    ? results.map(r => `Title: ${r.entry.title}\nContent: ${r.entry.content}`).join('\n\n')
    : "No specific stadium data found for this query.";

  try {
    const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("Missing VITE_GEMINI_API_KEY in environment variables.");
    }

    const ai = new GoogleGenAI({ apiKey });

    // Define the schema so Gemini returns exactly what our frontend expects
    const responseSchema: Schema = {
      type: Type.OBJECT,
      properties: {
        intent: {
          type: Type.STRING,
          description: "One of: navigation, transport, emergency, accessibility, congestion, incident, shift, crowd_prediction, general",
        },
        markdown: {
          type: Type.STRING,
          description: "The main response text formatted in Markdown.",
        },
        alerts: {
          type: Type.ARRAY,
          description: "Array of relevant alerts.",
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              type: { type: Type.STRING, description: "One of: info, warning, danger, success" },
              title: { type: Type.STRING },
              body: { type: Type.STRING },
              actionLabel: { type: Type.STRING },
              actionTarget: { type: Type.STRING, description: "Optional: map, transport, shifts" }
            },
            required: ["id", "type", "title", "body"]
          }
        },
        stateChanges: {
          type: Type.OBJECT,
          description: "Optional state changes for the UI.",
          properties: {
            highlightGates: { type: Type.ARRAY, items: { type: Type.STRING } },
            highlightSectors: { type: Type.ARRAY, items: { type: Type.STRING } },
            showTransportPanel: { type: Type.BOOLEAN }
          }
        },
        confidence: {
          type: Type.NUMBER,
          description: "Confidence score between 0.0 and 1.0"
        }
      },
      required: ["intent", "markdown", "alerts", "stateChanges", "confidence"]
    };

    const prompt = `
System Preamble:
${preamble || "You are OmniSphere AI, a stadium assistant."}

Relevant Stadium Data Context:
${contextString}

User Query:
"${sanitized}"

Instructions:
Answer the user's query based ONLY on the provided Stadium Data Context. 
If the context doesn't contain the answer, politely say you don't have that information.
Return a structured JSON object matching the schema. 
For markdown, include helpful tips. If persona is staff, include operational priority notes if urgent.
Generate relevant alerts if there is an emergency, congestion, or transport update.
`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: responseSchema,
        temperature: 0.2, // Low temperature for more deterministic, grounded responses
      }
    });

    const resultText = response.text;
    if (!resultText) throw new Error("Empty response from Gemini");
    
    const parsed = JSON.parse(resultText);

    const processingMs = Math.round(performance.now() - start);
    REQUEST_COUNTER.count++;

    const aiResponse: AIResponse = {
      requestId: `req-genai-${REQUEST_COUNTER.count}-${Date.now()}`,
      intent: parsed.intent as AIQueryIntent,
      markdown: parsed.markdown,
      alerts: parsed.alerts || [],
      stateChanges: parsed.stateChanges || {},
      confidence: parsed.confidence || 0.85,
      sources,
      processingMs,
    };

    try {
      sessionStorage.setItem(cacheKey, JSON.stringify(aiResponse));
    } catch (e) {
      // Ignore
    }

    return aiResponse;

  } catch (error) {
    console.error("Gemini AI Error:", error);
    return buildErrorResponse(error instanceof Error ? error.message : "Failed to connect to Generative AI service.");
  }
}

function buildErrorResponse(reason: string): AIResponse {
  return {
    requestId: `req-err-${Date.now()}`,
    intent: 'general',
    markdown: `## AI Service Error\n\n${reason}\n\nPlease check your API key configuration or try again later.`,
    alerts: [],
    stateChanges: {},
    confidence: 0,
    sources: [],
    processingMs: 0,
  };
}
