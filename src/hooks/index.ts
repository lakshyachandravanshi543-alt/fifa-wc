// =============================================================================
// FIFA World Cup 2026 – OmniSphere: Custom Hooks
// =============================================================================

import { useCallback, useEffect, useRef, useState } from 'react';
import { useAppStore } from '../store/useAppStore';
import { routeQuery, getSuggestedPrompts } from '../engine/contextRouter';
import { validateSearchQuery } from '../utils/sanitize';
import type { AIResponse, SensorSnapshot } from '../types';
import { STADIUM_LAYOUTS } from '../data/knowledgeBase';

// ─── useTranslation ───────────────────────────────────────────────────────────

import { t, isRTL } from '../i18n/translations';
import type { TranslationKey } from '../i18n/translations';

export function useTranslation() {
  const locale = useAppStore((s) => s.locale);
  const translate = useCallback((key: TranslationKey) => t(locale, key), [locale]);
  const dir = isRTL(locale) ? 'rtl' : 'ltr';
  return { t: translate, locale, dir };
}

// ─── useAIQuery ───────────────────────────────────────────────────────────────

export function useAIQuery() {
  const { persona, locale, activeStadiumId, pushAIResponse, setHighlightedGates, setHighlightedSectors, setShowTransportPanel, addNotification } = useAppStore();
  const [isLoading, setIsLoading] = useState(false);
  const [lastResponse, setLastResponse] = useState<AIResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const suggestedPrompts = getSuggestedPrompts(persona);

  const submitQuery = useCallback(async (rawQuery: string) => {
    const { valid, error: validationError } = validateSearchQuery(rawQuery);
    if (!valid) {
      setError(validationError ?? 'Invalid query.');
      return;
    }

    setError(null);
    setIsLoading(true);

    try {
      // Simulate a realistic processing delay (120–400ms)
      await new Promise((r) => setTimeout(r, 120 + Math.random() * 280));

      const response = await routeQuery(rawQuery, persona, locale, activeStadiumId);
      setLastResponse(response);
      pushAIResponse(response);

      // Apply state changes from AI response
      if (response.stateChanges.highlightGates?.length) {
        setHighlightedGates(response.stateChanges.highlightGates);
      }
      if (response.stateChanges.highlightSectors?.length) {
        setHighlightedSectors(response.stateChanges.highlightSectors);
      }
      if (response.stateChanges.showTransportPanel) {
        setShowTransportPanel(true);
      }

      // Push alerts as notifications
      response.alerts.forEach((alert) => {
        addNotification({ message: alert.title, type: alert.type });
      });
    } catch (err) {
      setError('AI engine encountered an error. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }, [persona, locale, activeStadiumId, pushAIResponse, setHighlightedGates, setHighlightedSectors, setShowTransportPanel, addNotification]);

  return { submitQuery, isLoading, lastResponse, error, suggestedPrompts };
}

// ─── useSensorSimulation ──────────────────────────────────────────────────────

export function useSensorSimulation(intervalMs = 8000) {
  const { activeStadiumId, updateSensorSnapshot, addNotification } = useAppStore();
  const prevRef = useRef<SensorSnapshot | null>(null);

  useEffect(() => {
    const tick = () => {
      const stadium = STADIUM_LAYOUTS.find((s) => s.id === activeStadiumId) ?? STADIUM_LAYOUTS[0];
      const now = new Date().toISOString();

      const snapshot: SensorSnapshot = {
        timestamp: now,
        gates: stadium.gates.map((gate) => ({
          gateId: gate.id,
          influxRate: Math.floor(Math.random() * 120 + 40),
          congestion: gate.congestion,
          waitTime: gate.congestion === 'critical' ? Math.floor(Math.random() * 5 + 10)
            : gate.congestion === 'heavy' ? Math.floor(Math.random() * 4 + 5)
            : gate.congestion === 'moderate' ? Math.floor(Math.random() * 3 + 2)
            : 1,
          timestamp: now,
        })),
        concessions: [
          { standId: 'CS-N1', label: 'North Concourse – Level 1', waitTime: Math.floor(Math.random() * 5 + 5), isOpen: true },
          { standId: 'CS-N2', label: 'North Concourse – Level 2', waitTime: Math.floor(Math.random() * 4 + 3), isOpen: true },
          { standId: 'CS-E1', label: 'East Concourse – Level 1', waitTime: Math.floor(Math.random() * 6 + 8), isOpen: true },
          { standId: 'CS-S1', label: 'South Concourse – Level 1', waitTime: Math.floor(Math.random() * 8 + 14), isOpen: true },
          { standId: 'CS-W1', label: 'West Concourse – Level 1', waitTime: Math.floor(Math.random() * 4 + 3), isOpen: true },
          { standId: 'CS-W2', label: 'West Concourse – Level 2', waitTime: 0, isOpen: false },
        ],
        totalOccupancy: Math.floor(stadium.gates.reduce((sum, g) => sum + g.currentLoad, 0) * (1.7 + Math.random() * 0.3)),
        stadiumCapacity: stadium.capacity,
      };

      updateSensorSnapshot(snapshot);
      prevRef.current = snapshot;
    };

    tick();
    const id = setInterval(tick, intervalMs);
    return () => clearInterval(id);
  }, [activeStadiumId, intervalMs, updateSensorSnapshot, addNotification]);
}

// ─── useCountdown ─────────────────────────────────────────────────────────────

export function useCountdown(isoTimestamp: string) {
  const [display, setDisplay] = useState('');

  useEffect(() => {
    const update = () => {
      const diff = new Date(isoTimestamp).getTime() - Date.now();
      if (diff <= 0) {
        setDisplay('Now');
        return;
      }
      const mins = Math.floor(diff / 60000);
      const secs = Math.floor((diff % 60000) / 1000);
      setDisplay(mins > 0 ? `${mins}m ${secs}s` : `${secs}s`);
    };
    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, [isoTimestamp]);

  return display;
}
