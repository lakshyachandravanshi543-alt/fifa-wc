// =============================================================================
// FIFA World Cup 2026 – OmniSphere: Local Operational Knowledge Base
// Structured RAG data store for stadium layouts, transport, protocols, etc.
// =============================================================================

import type { KBEntry, StadiumLayout, TransportRoute, VolunteerShift } from '../types';

// ─── Stadium Layouts ──────────────────────────────────────────────────────────

export const STADIUM_LAYOUTS: StadiumLayout[] = [
  {
    id: 'sofi',
    name: 'SoFi Stadium',
    city: 'Los Angeles',
    country: 'USA',
    capacity: 100240,
    gates: [
      { id: 'G-A1', label: 'Gate A1 – North Entry', x: 200, y: 30, congestion: 'heavy', capacity: 8000, currentLoad: 6800, accessibleRoute: true },
      { id: 'G-A2', label: 'Gate A2 – North VIP', x: 350, y: 30, congestion: 'moderate', capacity: 4000, currentLoad: 2100, accessibleRoute: false },
      { id: 'G-B1', label: 'Gate B1 – East Entry', x: 470, y: 200, congestion: 'clear', capacity: 8000, currentLoad: 1900, accessibleRoute: true },
      { id: 'G-B2', label: 'Gate B2 – East Premium', x: 470, y: 350, congestion: 'moderate', capacity: 5000, currentLoad: 3200, accessibleRoute: false },
      { id: 'G-C1', label: 'Gate C1 – South Entry', x: 350, y: 470, congestion: 'critical', capacity: 9000, currentLoad: 8800, accessibleRoute: true },
      { id: 'G-C2', label: 'Gate C2 – South Fan Zone', x: 200, y: 470, congestion: 'heavy', capacity: 7000, currentLoad: 6100, accessibleRoute: false },
      { id: 'G-D1', label: 'Gate D1 – West Entry', x: 30, y: 350, congestion: 'clear', capacity: 8000, currentLoad: 2200, accessibleRoute: true },
      { id: 'G-D2', label: 'Gate D2 – West Media', x: 30, y: 200, congestion: 'clear', capacity: 3000, currentLoad: 800, accessibleRoute: false },
    ],
    sectors: [
      { id: 'S-N', label: 'North Stand', d: 'M160,40 L380,40 L380,180 L160,180 Z', congestion: 'heavy', capacity: 25000, currentOccupancy: 20500 },
      { id: 'S-E', label: 'East Stand', d: 'M385,40 L480,40 L480,460 L385,460 Z', congestion: 'moderate', capacity: 20000, currentOccupancy: 13000 },
      { id: 'S-S', label: 'South Stand', d: 'M160,360 L380,360 L380,465 L160,465 Z', congestion: 'critical', capacity: 28000, currentOccupancy: 27200 },
      { id: 'S-W', label: 'West Stand', d: 'M20,40 L155,40 L155,460 L20,460 Z', congestion: 'clear', capacity: 22000, currentOccupancy: 9000 },
      { id: 'S-C', label: 'Field Level', d: 'M160,185 L380,185 L380,355 L160,355 Z', congestion: 'moderate', capacity: 5240, currentOccupancy: 3100 },
    ],
  },
  {
    id: 'metlife',
    name: 'MetLife Stadium',
    city: 'East Rutherford',
    country: 'USA',
    capacity: 82500,
    gates: [
      { id: 'G-A1', label: 'Gate A – Main Entry', x: 250, y: 30, congestion: 'moderate', capacity: 10000, currentLoad: 6000, accessibleRoute: true },
      { id: 'G-B1', label: 'Gate B – East', x: 470, y: 250, congestion: 'clear', capacity: 8000, currentLoad: 2000, accessibleRoute: true },
      { id: 'G-C1', label: 'Gate C – South', x: 250, y: 470, congestion: 'heavy', capacity: 10000, currentLoad: 8500, accessibleRoute: false },
      { id: 'G-D1', label: 'Gate D – West', x: 30, y: 250, congestion: 'clear', capacity: 8000, currentLoad: 1500, accessibleRoute: true },
    ],
    sectors: [
      { id: 'S-N', label: 'North End', d: 'M160,40 L340,40 L340,160 L160,160 Z', congestion: 'moderate', capacity: 22000, currentOccupancy: 14000 },
      { id: 'S-E', label: 'East Side', d: 'M345,40 L480,40 L480,460 L345,460 Z', congestion: 'clear', capacity: 18000, currentOccupancy: 8000 },
      { id: 'S-S', label: 'South End', d: 'M160,345 L340,345 L340,465 L160,465 Z', congestion: 'heavy', capacity: 22000, currentOccupancy: 19000 },
      { id: 'S-W', label: 'West Side', d: 'M20,40 L155,40 L155,460 L20,460 Z', congestion: 'clear', capacity: 20500, currentOccupancy: 7200 },
    ],
  },
];

// ─── Transport Routes ─────────────────────────────────────────────────────────

const now = new Date();
const addMins = (mins: number) => new Date(now.getTime() + mins * 60000).toISOString();

export const TRANSPORT_ROUTES: TransportRoute[] = [
  { id: 'TR-001', type: 'metro', line: 'Silver Line – Downtown Express', destination: 'Downtown LA / Union Station', nextDeparture: addMins(4), frequency: 8, accessible: true, platform: 'P1', estimatedCapacity: 'available' },
  { id: 'TR-002', type: 'bus', line: 'FWC Shuttle Bus #12', destination: 'Convention Center / Hotels Hub', nextDeparture: addMins(2), frequency: 5, accessible: true, platform: 'Bay A3', estimatedCapacity: 'filling' },
  { id: 'TR-003', type: 'metro', line: 'Blue Line – Airport Express', destination: 'LAX Airport / Terminal 1', nextDeparture: addMins(11), frequency: 12, accessible: true, platform: 'P2', estimatedCapacity: 'available' },
  { id: 'TR-004', type: 'shuttle', line: 'Accessible Shuttle Service', destination: 'Accessible Parking / Hotel Zone', nextDeparture: addMins(1), frequency: 3, accessible: true, platform: 'AC-Bay 1', estimatedCapacity: 'filling' },
  { id: 'TR-005', type: 'bus', line: 'Fan Zone Bus #8', destination: 'FIFA Fan Fest Downtown', nextDeparture: addMins(7), frequency: 10, accessible: false, platform: 'Bay B1', estimatedCapacity: 'available' },
  { id: 'TR-006', type: 'metro', line: 'Red Line – City Center', destination: 'Hollywood / Universal City', nextDeparture: addMins(15), frequency: 15, accessible: true, platform: 'P3', estimatedCapacity: 'full' },
  { id: 'TR-007', type: 'tram', line: 'Stadium Loop Tram', destination: 'Remote Parking – Lots C & D', nextDeparture: addMins(3), frequency: 4, accessible: true, platform: 'Tram Bay', estimatedCapacity: 'available' },
  { id: 'TR-008', type: 'bus', line: 'Night Express #5', destination: 'Marina Del Rey / Beach Hotels', nextDeparture: addMins(20), frequency: 20, accessible: false, platform: 'Bay C2', estimatedCapacity: 'available' },
];

// ─── Volunteer Shifts ─────────────────────────────────────────────────────────

const toHHMM = (h: number, m = 0) => `${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}`;

export const VOLUNTEER_SHIFTS: VolunteerShift[] = [
  { id: 'VS-001', volunteerId: 'V-101', name: 'María González', role: 'Gate Steward', zone: 'Gate A1 – North', startTime: toHHMM(14), endTime: toHHMM(19), status: 'active' },
  { id: 'VS-002', volunteerId: 'V-102', name: 'James Okafor', role: 'Crowd Marshal', zone: 'South Stand – Section S7', startTime: toHHMM(15), endTime: toHHMM(21), status: 'active' },
  { id: 'VS-003', volunteerId: 'V-103', name: 'Priya Sharma', role: 'Medical Liaison', zone: 'First Aid Post – North', startTime: toHHMM(13), endTime: toHHMM(20), status: 'active' },
  { id: 'VS-004', volunteerId: 'V-104', name: 'Lukas Müller', role: 'Transport Coordinator', zone: 'Transit Hub – West Exit', startTime: toHHMM(16), endTime: toHHMM(22), status: 'scheduled' },
  { id: 'VS-005', volunteerId: 'V-105', name: 'Amira Hassan', role: 'Fan Assistance', zone: 'Information Desk – Main', startTime: toHHMM(14), endTime: toHHMM(20), status: 'active' },
  { id: 'VS-006', volunteerId: 'V-106', name: 'Chen Wei', role: 'Accessibility Guide', zone: 'Accessible Entry – Gate D1', startTime: toHHMM(13), endTime: toHHMM(19), status: 'active' },
  { id: 'VS-007', volunteerId: 'V-107', name: 'Sofia Rossi', role: 'Gate Steward', zone: 'Gate C1 – South', startTime: toHHMM(16), endTime: toHHMM(22), status: 'absent' },
  { id: 'VS-008', volunteerId: 'V-108', name: 'Ahmed Al-Rashid', role: 'Security Support', zone: 'South Stand – VIP Entry', startTime: toHHMM(15), endTime: toHHMM(21), status: 'active' },
  { id: 'VS-009', volunteerId: 'V-109', name: 'Emma Dubois', role: 'Language Interpreter', zone: 'Fan Hub – International', startTime: toHHMM(13), endTime: toHHMM(20), status: 'active' },
  { id: 'VS-010', volunteerId: 'V-110', name: 'Kwame Asante', role: 'Crowd Marshal', zone: 'Gate C2 – South Fan Zone', startTime: toHHMM(16), endTime: toHHMM(21), status: 'scheduled' },
];

// ─── Knowledge Base Entries ───────────────────────────────────────────────────

export const KNOWLEDGE_BASE: KBEntry[] = [
  // Navigation
  {
    id: 'KB-NAV-001',
    tags: ['navigation', 'gate', 'entry', 'find', 'where', 'how to get', 'directions', 'locate'],
    title: 'Gate Navigation Guide',
    content: `SoFi Stadium has 8 main gates organized in compass directions (A=North, B=East, C=South, D=West).
    Gates A1 and D1 offer wheelchair-accessible routes with ramp access and elevator service.
    Gate C1 (South) is currently experiencing CRITICAL congestion – reroute fans to Gate D1 (West) which is clear.
    Follow wayfinding signage with blue backgrounds for accessible routes and yellow for general admission.
    QR-code wayfinding terminals are located every 100m along all main concourses.`,
    persona: 'fan',
  },
  {
    id: 'KB-NAV-002',
    tags: ['section', 'seat', 'row', 'find seat', 'seating', 'block', 'where is my seat'],
    title: 'Seating & Section Finder',
    content: `Sections are numbered 100–800. Lower bowl: 100–199 (field level), 200–399 (lower tier), 400–599 (club level), 600–799 (upper tier).
    North Stand (A gates): Sections 101–180. East Stand (B gates): Sections 201–280. South Stand (C gates): 301–380. West Stand (D gates): 401–480.
    Premium Club sections: 500–520 accessible via Gate A2 (VIP elevator available).
    Match-day app scan required for entry – have QR code ready 15 minutes before kickoff.`,
    persona: 'fan',
  },
  // Transport
  {
    id: 'KB-TRN-001',
    tags: ['bus', 'metro', 'transport', 'shuttle', 'subway', 'train', 'how to leave', 'exit', 'getting home', 'departure'],
    title: 'Post-Match Transport Guide',
    content: `Post-match transport operates from 4 transit hubs surrounding the stadium. Recommended departure order: Accessible Shuttle (Bay AC1) departs FIRST, then Metro P1 (Silver Line), then Bus Bay A3.
    Metro Silver Line: Departs every 8 minutes from Platform 1. Journey: 22 minutes to Union Station.
    FIFA Fan Shuttle #12: Every 5 minutes – Convention Center, Hotels Hub.
    Tonight's last Metro departure: 01:30 AM. Avoid the 45-min post-match rush by departing 10 minutes early.`,
    persona: 'fan',
  },
  {
    id: 'KB-TRN-002',
    tags: ['accessible', 'wheelchair', 'disability', 'special needs', 'mobility', 'accessible transport'],
    title: 'Accessible Transport Services',
    content: `Dedicated Accessible Shuttle departs from Bay AC-1 (Gate D1 – West Exit) every 3 minutes.
    Pre-booking required for return journeys via the FIFA Accessibility app or info desk at Gate D1.
    All Metro Silver Line trains are fully accessible. On-board space for 4 wheelchairs per car.
    Assistance dogs welcome on all FIFA transport. Staff at Gate D1 can radio for priority pick-up.`,
    persona: 'fan',
  },
  // Emergency / Safety
  {
    id: 'KB-EMG-001',
    tags: ['emergency', 'fire', 'evacuation', 'danger', 'help', 'alarm', 'escape', 'assembly point'],
    title: 'Emergency Evacuation Protocols',
    content: `EVACUATION ASSEMBLY POINTS: North (Gate A area) → Assembly Zone Alpha. South (Gate C) → Assembly Zone Bravo. East (Gate B) → Assembly Zone Charlie. West (Gate D) → Assembly Zone Delta.
    In event of alarm: Walk (do not run) to nearest exit following green emergency signs. Do NOT use elevators during evacuation.
    Emergency contact: Venue Command +1-310-555-0100. Medical emergencies: Call 911 or go to First Aid posts at all 4 gate areas.
    Staff with orange vests are designated evacuation marshals – follow their instructions.`,
    persona: 'both',
  },
  {
    id: 'KB-EMG-002',
    tags: ['medical', 'injured', 'sick', 'first aid', 'ambulance', 'hurt', 'faint', 'collapse'],
    title: 'Medical Emergency Response',
    content: `First Aid posts located at: Gate A1 (North), Gate B1 (East), Gate C1 (South – primary), Gate D1 (West).
    For immediate medical assistance: Alert any staff member wearing a green cross vest.
    AED defibrillators are located every 50m throughout concourses (marked with red AED signs).
    Stadium medical team on standby: 4 paramedic teams, 1 mobile field hospital unit at South End.
    Triage protocol: Critical (red) – immediate ambulance. Urgent (yellow) – field hospital. Minor (green) – first aid post.`,
    persona: 'both',
  },
  // Crowd Management (Staff)
  {
    id: 'KB-CRW-001',
    tags: ['crowd', 'density', 'congestion', 'flow', 'manage', 'control', 'bottleneck', 'surge'],
    title: 'Crowd Density Management Protocol',
    content: `CRITICAL THRESHOLDS: Gate congestion > 85% capacity → activate diversion signage. Sector density > 90% → radio Venue Command. Overall stadium > 95% → initiate overflow protocol.
    Current hotspot: Gate C1 (South) at 98% capacity. IMMEDIATE ACTION: Activate LED diversion signs to redirect fans to Gates D1 and B1.
    Crowd prediction models indicate South Stand will reach critical density by 16:30. Pre-position 4 additional marshals at Sections 301–340.
    Communication protocol: Use Channel 3 (Crowd Control) for all density-related communications.`,
    persona: 'staff',
  },
  {
    id: 'KB-CRW-002',
    tags: ['incident', 'report', 'log', 'problem', 'issue', 'alert', 'situation', 'notify'],
    title: 'Incident Reporting Protocol',
    content: `Incident classification: ALPHA (minor, self-managed), BETA (requires supervisor), GAMMA (multi-team response), DELTA (venue-wide emergency).
    All incidents must be logged within 2 minutes of detection using the OmniSphere console or radio to Control Room on Channel 1.
    Required fields: Location (gate/sector/concourse), Type, Severity, Number of people involved, Immediate action taken.
    Automatic escalation: Any GAMMA/DELTA incident auto-notifies: Venue Director, Security Chief, Medical Commander, and local police liaison.
    Post-incident report must be filed within 24 hours via the venue management portal.`,
    persona: 'staff',
  },
  {
    id: 'KB-SHF-001',
    tags: ['shift', 'volunteer', 'staff', 'schedule', 'roster', 'assign', 'allocation', 'resource'],
    title: 'Volunteer Shift Management',
    content: `Current shift gaps identified: Gate C1 (South) – 3 volunteers absent, requires immediate fill. Gate A1 (North) – 1 gap in crowd marshal position from 18:00.
    Available reserve volunteers: Staging area at Operations Hub (North Gate office) – 12 on standby.
    AI recommendation: Redeploy 3 reserves to Gate C1, 1 to Gate A1 marshal position. Priority redeployment for crowd control.
    Shift supervisor authority: Can approve emergency redeployments. All changes must be logged in the shift management system within 15 minutes.`,
    persona: 'staff',
  },
  {
    id: 'KB-SHF-002',
    tags: ['prediction', 'forecast', 'crowd trend', 'influx', 'peak', 'arrival', 'pattern'],
    title: 'Crowd Influx Prediction Model',
    content: `Based on historical World Cup data and real-time sensor fusion: PREDICTED PEAK ARRIVAL: 60-90 minutes before kickoff (14:30–15:00 for a 16:00 KO).
    Current influx rate: 2,847 fans/minute (above average – recommend proactive resource deployment).
    Sector saturation forecast: South Stand → CRITICAL at 16:15. North Stand → HEAVY at 16:05. East/West Stands → MODERATE through kickoff.
    Post-match surge: 42,000 fans expected to exit within first 15 minutes. Recommended pre-positioning: All transport routes open 30 minutes before final whistle.`,
    persona: 'staff',
  },
  {
    id: 'KB-ACC-001',
    tags: ['accessibility', 'wheelchair', 'disabled', 'mobility', 'ramp', 'elevator', 'accessible seating', 'special needs'],
    title: 'Accessibility Services Guide',
    content: `Accessible seating: Sections A5, B3, C7, D2 – ground level. Companion seats available adjacent to all accessible positions.
    Accessible routes: Enter via Gate A1 (North) or Gate D1 (West) – both have ramp access and elevators.
    Services available: Sign language interpreters (book 48h in advance), audio descriptive commentary via FIFA App, tactile maps at information desks.
    Sensory-friendly area: Section W-SF (West Stand, Level 1) – reduced capacity, lower noise zone.
    Dedicated staff trained in disability support at Gates A1, D1, and Information Desk Main.`,
    persona: 'fan',
  },
  {
    id: 'KB-FOOD-001',
    tags: ['food', 'drink', 'concession', 'eat', 'hungry', 'beer', 'water', 'halal', 'vegan', 'dietary'],
    title: 'Concession & Food Services',
    content: `Concession stands on all levels. Current shortest queues: West Concourse Level 2 (5-min wait), North Concourse Level 1 (7-min wait).
    Longest queues: South Concourse (18-min wait) – avoid during current congestion.
    Dietary options: Halal-certified stands (H-label) at North Level 1, South Level 2. Vegan stands (V-label) at East Level 1, West Level 2.
    Allergen information: QR code on all stands. Speak to staff wearing blue aprons for allergen queries.
    Cashless payment only. Official FIFA app has a pre-order system – skip the queue.`,
    persona: 'fan',
  },
  {
    id: 'KB-WIFI-001',
    tags: ['wifi', 'internet', 'connection', 'signal', 'network', 'phone', '5G'],
    title: 'Connectivity & Digital Services',
    content: `Free FIFA Stadium WiFi: Network name "FIFA-WC2026" – no password required. Coverage: All seating areas and concourses.
    5G coverage: Available from all major US carriers throughout the venue.
    FIFA App required for: Match tickets, stadium map, transport booking, food pre-orders, and real-time alerts.
    Charging stations: Available at all major concourse intersections (USB-A and USB-C).`,
    persona: 'fan',
  },
];

// ─── Shift Recommendations (AI-generated simulation) ─────────────────────────

export const SHIFT_RECOMMENDATIONS_DATA = [
  { zone: 'Gate C1 – South (Critical)', suggestedCount: 6, currentCount: 2, reason: 'Gate at 98% capacity with 3 absent volunteers. Immediate crowd control required.', priority: 'critical' as const },
  { zone: 'South Stand – Sections 301–340', suggestedCount: 8, currentCount: 5, reason: 'Predicted saturation at 16:15 based on current influx rate of 2,847/min.', priority: 'high' as const },
  { zone: 'Transit Hub – West Exit', suggestedCount: 4, currentCount: 2, reason: 'Post-match surge expected. 42,000 fans to exit in 15-min window.', priority: 'high' as const },
  { zone: 'Gate A1 – North Marshal', suggestedCount: 3, currentCount: 2, reason: 'Gap in crowd marshal coverage from 18:00. Reserve standby available.', priority: 'medium' as const },
  { zone: 'Information Desk – Main', suggestedCount: 4, currentCount: 3, reason: 'High multilingual query volume detected. Spanish, Arabic demand elevated.', priority: 'medium' as const },
];
