// =============================================================================
// FIFA World Cup 2026 – OmniSphere: Type Definitions
// =============================================================================

// ─── User Personas ───────────────────────────────────────────────────────────

export type UserPersona = 'fan' | 'staff';

export type SupportedLocale = 'en' | 'es' | 'fr' | 'ar' | 'pt' | 'de';

// ─── Severity / Status Enumerations ──────────────────────────────────────────

export type SeverityLevel = 'low' | 'medium' | 'high' | 'critical';

export type IncidentStatus = 'open' | 'investigating' | 'resolved';

export type CongestionLevel = 'clear' | 'moderate' | 'heavy' | 'critical';

// ─── Stadium Map ─────────────────────────────────────────────────────────────

export interface GateInfo {
  id: string;
  label: string;
  x: number;
  y: number;
  congestion: CongestionLevel;
  capacity: number;
  currentLoad: number;
  accessibleRoute: boolean;
}

export interface SectorInfo {
  id: string;
  label: string;
  d: string; // SVG path data
  congestion: CongestionLevel;
  capacity: number;
  currentOccupancy: number;
}

export interface StadiumLayout {
  id: string;
  name: string;
  city: string;
  country: string;
  capacity: number;
  gates: GateInfo[];
  sectors: SectorInfo[];
}

// ─── Transport ───────────────────────────────────────────────────────────────

export interface TransportRoute {
  id: string;
  type: 'bus' | 'metro' | 'shuttle' | 'tram';
  line: string;
  destination: string;
  nextDeparture: string; // ISO timestamp
  frequency: number; // minutes
  accessible: boolean;
  platform: string;
  estimatedCapacity: 'available' | 'filling' | 'full';
}

// ─── Incidents ───────────────────────────────────────────────────────────────

export interface IncidentReport {
  id: string;
  timestamp: string;
  location: string;
  type: 'crowd' | 'medical' | 'security' | 'infrastructure' | 'other';
  severity: SeverityLevel;
  status: IncidentStatus;
  description: string;
  assignedTo?: string;
  resolvedAt?: string;
}

// ─── Real-time Sensor Data ───────────────────────────────────────────────────

export interface GateSensorData {
  gateId: string;
  influxRate: number; // persons per minute
  congestion: CongestionLevel;
  waitTime: number; // minutes
  timestamp: string;
}

export interface ConcessionData {
  standId: string;
  label: string;
  waitTime: number; // minutes
  isOpen: boolean;
}

export interface SensorSnapshot {
  timestamp: string;
  gates: GateSensorData[];
  concessions: ConcessionData[];
  totalOccupancy: number;
  stadiumCapacity: number;
}

// ─── AI Engine ───────────────────────────────────────────────────────────────

export type AIQueryIntent =
  | 'navigation'
  | 'transport'
  | 'emergency'
  | 'accessibility'
  | 'congestion'
  | 'incident'
  | 'shift'
  | 'crowd_prediction'
  | 'general';

export interface AIQueryContext {
  persona: UserPersona;
  locale: SupportedLocale;
  intent: AIQueryIntent;
  tokens: string[];
  stadiumId: string;
}

export interface AIAlert {
  id: string;
  type: 'info' | 'warning' | 'danger' | 'success';
  title: string;
  body: string;
  actionLabel?: string;
  actionTarget?: string;
}

export interface AIStateChange {
  highlightGates?: string[];
  highlightSectors?: string[];
  showTransportPanel?: boolean;
  focusIncidentId?: string;
  filterPersona?: UserPersona;
}

export interface AIResponse {
  requestId: string;
  intent: AIQueryIntent;
  markdown: string;
  alerts: AIAlert[];
  stateChanges: AIStateChange;
  confidence: number;
  sources: string[];
  processingMs: number;
}

// ─── Knowledge Base ───────────────────────────────────────────────────────────

export interface KBEntry {
  id: string;
  tags: string[];
  title: string;
  content: string;
  persona: UserPersona | 'both';
  locale?: SupportedLocale;
}

// ─── Volunteer / Shift ───────────────────────────────────────────────────────

export interface VolunteerShift {
  id: string;
  volunteerId: string;
  name: string;
  role: string;
  zone: string;
  startTime: string;
  endTime: string;
  status: 'scheduled' | 'active' | 'completed' | 'absent';
}

export interface ShiftRecommendation {
  zone: string;
  suggestedCount: number;
  currentCount: number;
  reason: string;
  priority: SeverityLevel;
}

// ─── App Store ───────────────────────────────────────────────────────────────

export interface AppNotification {
  id: string;
  message: string;
  type: 'info' | 'warning' | 'danger' | 'success';
  timestamp: string;
  read: boolean;
}

export interface AppState {
  // Persona & locale
  persona: UserPersona;
  locale: SupportedLocale;
  setPersona: (persona: UserPersona) => void;
  setLocale: (locale: SupportedLocale) => void;

  // Active stadium
  activeStadiumId: string;
  setActiveStadiumId: (id: string) => void;

  // Sensor data
  sensorSnapshot: SensorSnapshot | null;
  updateSensorSnapshot: (snapshot: SensorSnapshot) => void;

  // Incidents
  incidents: IncidentReport[];
  addIncident: (incident: IncidentReport) => void;
  updateIncidentStatus: (id: string, status: IncidentStatus) => void;

  // AI responses
  aiHistory: AIResponse[];
  pushAIResponse: (response: AIResponse) => void;
  clearAIHistory: () => void;

  // Highlighted map elements
  highlightedGates: string[];
  highlightedSectors: string[];
  setHighlightedGates: (ids: string[]) => void;
  setHighlightedSectors: (ids: string[]) => void;

  // UI state
  showTransportPanel: boolean;
  setShowTransportPanel: (v: boolean) => void;
  notifications: AppNotification[];
  addNotification: (n: Omit<AppNotification, 'id' | 'timestamp' | 'read'>) => void;
  markAllRead: () => void;
}
