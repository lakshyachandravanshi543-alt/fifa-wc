// =============================================================================
// FIFA World Cup 2026 – OmniSphere: Context Router
// Routes AI queries based on active user persona and dynamically assembles
// the correct context for the RAG engine.
// =============================================================================

import type { UserPersona, SupportedLocale, AIQueryIntent, AIResponse } from '../types';
import { processRAGQuery } from './ragEngine';

// ─── Persona-Specific Context Preambles ──────────────────────────────────────

const FAN_CONTEXT_PREAMBLE = `You are OmniSphere, an intelligent fan assistant for FIFA World Cup 2026.
You help fans navigate the stadium, find transport routes, locate services, and stay safe.
Prioritize clear, friendly, and accessible responses. Include wayfinding and transport details when relevant.`;

const STAFF_CONTEXT_PREAMBLE = `You are OmniSphere, an operational intelligence platform for FIFA World Cup 2026 venue staff.
You provide real-time crowd analytics, incident management support, shift recommendations, and decision support.
Prioritize actionable, data-driven responses with urgency indicators. Provide protocol-level detail.`;

// ─── Persona-Filtered Intent Restrictions ────────────────────────────────────

const FAN_ALLOWED_INTENTS: AIQueryIntent[] = ['navigation', 'transport', 'emergency', 'accessibility', 'congestion', 'general'];
const STAFF_ALLOWED_INTENTS: AIQueryIntent[] = ['crowd_prediction', 'incident', 'shift', 'congestion', 'emergency', 'navigation', 'transport', 'accessibility', 'general'];

/**
 * Returns allowed intents for a given persona.
 *
 * @param {UserPersona} persona - The user's active persona ('fan' or 'staff').
 * @returns {AIQueryIntent[]} An array of allowed intents.
 */
export function getAllowedIntents(persona: UserPersona): AIQueryIntent[] {
  return persona === 'fan' ? FAN_ALLOWED_INTENTS : STAFF_ALLOWED_INTENTS;
}

/**
 * Assembles full context payload for RAG engine based on active persona.
 *
 * @param {UserPersona} persona - The user's active persona.
 * @param {SupportedLocale} locale - The user's preferred locale.
 * @param {string} stadiumId - The active stadium ID.
 * @returns {{ persona: UserPersona, locale: SupportedLocale, stadiumId: string, preamble: string }} The built context context.
 */
export function buildQueryContext(
  persona: UserPersona,
  locale: SupportedLocale,
  stadiumId: string
) {
  const preamble = persona === 'fan' ? FAN_CONTEXT_PREAMBLE : STAFF_CONTEXT_PREAMBLE;
  return { persona, locale, stadiumId, preamble };
}

/**
 * Context-aware routing wrapper. Validates persona-intent alignment before
 * forwarding to the RAG engine.
 *
 * @param {string} rawQuery - The raw input query from the user.
 * @param {UserPersona} persona - The user's active persona.
 * @param {SupportedLocale} locale - The user's preferred locale.
 * @param {string} stadiumId - The active stadium ID.
 * @returns {Promise<AIResponse & { contextPreamble: string }>} A promise resolving to the AI response with context.
 */
export async function routeQuery(
  rawQuery: string,
  persona: UserPersona,
  locale: SupportedLocale,
  stadiumId: string
): Promise<AIResponse & { contextPreamble: string }> {
  const { preamble } = buildQueryContext(persona, locale, stadiumId);
  const response = await processRAGQuery(rawQuery, persona, locale, stadiumId, preamble);

  // Override intent if not allowed for current persona
  const allowedIntents = getAllowedIntents(persona);
  const effectiveIntent = allowedIntents.includes(response.intent) ? response.intent : 'general';

  return {
    ...response,
    intent: effectiveIntent,
    contextPreamble: preamble,
  };
}

/**
 * Returns suggested quick-action prompts based on active persona and locale.
 *
 * @param {UserPersona} persona - The user's active persona.
 * @returns {string[]} An array of suggested prompt strings.
 */
export function getSuggestedPrompts(persona: UserPersona): string[] {
  if (persona === 'fan') {
    return [
      'How do I get to Section 305?',
      'What is the next metro to downtown?',
      'Where are the accessible entrances?',
      'What should I do in an emergency?',
      'Where is the shortest food queue?',
    ];
  }
  return [
    'Show current crowd density forecast',
    'What is the Gate C1 congestion status?',
    'Generate shift recommendations for South Stand',
    'Log a crowd surge incident at Gate C1',
    'What is the predicted peak arrival time?',
  ];
}
