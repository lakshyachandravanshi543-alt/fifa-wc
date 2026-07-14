// =============================================================================
// FIFA World Cup 2026 – OmniSphere: Zustand Global State Machine
// =============================================================================

import { create } from 'zustand';
import type {
  AppState,
  UserPersona,
  SupportedLocale,
  SensorSnapshot,
  IncidentReport,
  IncidentStatus,
  AIResponse,
  AppNotification,
} from '../types';
import { generateId } from '../utils/sanitize';
import { STADIUM_LAYOUTS, TRANSPORT_ROUTES } from '../data/knowledgeBase';

// ─── Simulated Sensor Data Generator ─────────────────────────────────────────

function generateSensorSnapshot(stadiumId: string): SensorSnapshot {
  const stadium = STADIUM_LAYOUTS.find((s) => s.id === stadiumId) ?? STADIUM_LAYOUTS[0];
  const now = new Date().toISOString();

  return {
    timestamp: now,
    gates: stadium.gates.map((gate) => ({
      gateId: gate.id,
      influxRate: Math.floor(Math.random() * 150 + 50),
      congestion: gate.congestion,
      waitTime: gate.congestion === 'critical' ? 12 : gate.congestion === 'heavy' ? 7 : gate.congestion === 'moderate' ? 3 : 1,
      timestamp: now,
    })),
    concessions: [
      { standId: 'CS-N1', label: 'North Concourse – Level 1', waitTime: 7, isOpen: true },
      { standId: 'CS-N2', label: 'North Concourse – Level 2', waitTime: 4, isOpen: true },
      { standId: 'CS-E1', label: 'East Concourse – Level 1', waitTime: 11, isOpen: true },
      { standId: 'CS-S1', label: 'South Concourse – Level 1', waitTime: 18, isOpen: true },
      { standId: 'CS-W1', label: 'West Concourse – Level 1', waitTime: 5, isOpen: true },
      { standId: 'CS-W2', label: 'West Concourse – Level 2', waitTime: 3, isOpen: false },
    ],
    totalOccupancy: Math.floor(stadium.gates.reduce((sum, g) => sum + g.currentLoad, 0) * 1.8),
    stadiumCapacity: stadium.capacity,
  };
}

// ─── Initial Incidents ────────────────────────────────────────────────────────

const INITIAL_INCIDENTS: IncidentReport[] = [
  {
    id: 'INC-001',
    timestamp: new Date(Date.now() - 18 * 60000).toISOString(),
    location: 'Gate C1 – South Entry',
    type: 'crowd',
    severity: 'critical',
    status: 'investigating',
    description: 'Critical crowd density at Gate C1. Diversion to Gate D1 activated. 3 additional marshals deployed.',
    assignedTo: 'James Okafor – Crowd Marshal',
  },
  {
    id: 'INC-002',
    timestamp: new Date(Date.now() - 45 * 60000).toISOString(),
    location: 'South Stand – Section S7',
    type: 'medical',
    severity: 'medium',
    status: 'resolved',
    description: 'Fan reported dizziness. Medical team responded. Fan treated and released.',
    assignedTo: 'Priya Sharma – Medical Liaison',
    resolvedAt: new Date(Date.now() - 30 * 60000).toISOString(),
  },
  {
    id: 'INC-003',
    timestamp: new Date(Date.now() - 8 * 60000).toISOString(),
    location: 'West Concourse – Level 2',
    type: 'infrastructure',
    severity: 'low',
    status: 'open',
    description: 'Concession stand CS-W2 closed due to equipment failure. Fans redirected to CS-W1.',
  },
];

// ─── Store Definition ─────────────────────────────────────────────────────────

export const useAppStore = create<AppState>((set, get) => ({
  // ── Persona & Locale ────────────────────────────────────────────────────────
  persona: 'fan',
  locale: 'en',
  setPersona: (persona: UserPersona) => set({ persona }),
  setLocale: (locale: SupportedLocale) => set({ locale }),

  // ── Active Stadium ───────────────────────────────────────────────────────────
  activeStadiumId: 'sofi',
  setActiveStadiumId: (id: string) => {
    set({
      activeStadiumId: id,
      sensorSnapshot: generateSensorSnapshot(id),
    });
  },

  // ── Sensor Data ─────────────────────────────────────────────────────────────
  sensorSnapshot: generateSensorSnapshot('sofi'),
  updateSensorSnapshot: (snapshot: SensorSnapshot) => set({ sensorSnapshot: snapshot }),

  // ── Incidents ────────────────────────────────────────────────────────────────
  incidents: INITIAL_INCIDENTS,
  addIncident: (incident: IncidentReport) =>
    set((state) => ({ incidents: [incident, ...state.incidents] })),
  updateIncidentStatus: (id: string, status: IncidentStatus) =>
    set((state) => ({
      incidents: state.incidents.map((inc) =>
        inc.id === id
          ? { ...inc, status, resolvedAt: status === 'resolved' ? new Date().toISOString() : inc.resolvedAt }
          : inc
      ),
    })),

  // ── AI History ───────────────────────────────────────────────────────────────
  aiHistory: [],
  pushAIResponse: (response: AIResponse) =>
    set((state) => ({ aiHistory: [...state.aiHistory, response] })),
  clearAIHistory: () => set({ aiHistory: [] }),

  // ── Map Highlights ───────────────────────────────────────────────────────────
  highlightedGates: [],
  highlightedSectors: [],
  setHighlightedGates: (ids: string[]) => set({ highlightedGates: ids }),
  setHighlightedSectors: (ids: string[]) => set({ highlightedSectors: ids }),

  // ── UI State ─────────────────────────────────────────────────────────────────
  showTransportPanel: false,
  setShowTransportPanel: (v: boolean) => set({ showTransportPanel: v }),

  notifications: [
    { id: generateId('notif'), message: '⚠ Gate C1 at critical capacity – diversion active', type: 'danger', timestamp: new Date().toISOString(), read: false },
    { id: generateId('notif'), message: '🚇 Metro Silver Line: next departure in 4 minutes', type: 'info', timestamp: new Date().toISOString(), read: false },
  ],
  addNotification: (n: Omit<AppNotification, 'id' | 'timestamp' | 'read'>) =>
    set((state) => ({
      notifications: [
        { ...n, id: generateId('notif'), timestamp: new Date().toISOString(), read: false },
        ...state.notifications,
      ],
    })),
  markAllRead: () =>
    set((state) => ({
      notifications: state.notifications.map((n) => ({ ...n, read: true })),
    })),
}));

// ─── Selector Hooks ───────────────────────────────────────────────────────────

export const selectActiveStadium = (state: AppState) =>
  STADIUM_LAYOUTS.find((s) => s.id === state.activeStadiumId) ?? STADIUM_LAYOUTS[0];

export const selectActiveIncidents = (state: AppState) =>
  state.incidents.filter((i) => i.status !== 'resolved');

export const selectTransportRoutes = () => TRANSPORT_ROUTES;
