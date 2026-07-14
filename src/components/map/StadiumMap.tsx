// =============================================================================
// FIFA World Cup 2026 – OmniSphere: Interactive SVG Stadium Map
// =============================================================================

import React, { useState, useCallback } from 'react';
import { useAppStore, selectActiveStadium } from '../../store/useAppStore';
import type { GateInfo, SectorInfo, CongestionLevel } from '../../types';
import { Badge, ProgressBar } from '../common';
import { useTranslation } from '../../hooks';
import { toPercent } from '../../utils/sanitize';

// ─── Color / Pattern Maps ─────────────────────────────────────────────────────

const CONGESTION_FILL: Record<CongestionLevel, string> = {
  clear: 'rgba(16,185,129,0.35)',
  moderate: 'rgba(245,158,11,0.35)',
  heavy: 'rgba(249,115,22,0.4)',
  critical: 'rgba(239,68,68,0.45)',
};

const CONGESTION_STROKE: Record<CongestionLevel, string> = {
  clear: '#10b981',
  moderate: '#f59e0b',
  heavy: '#f97316',
  critical: '#ef4444',
};

const GATE_FILL: Record<CongestionLevel, string> = {
  clear: '#10b981',
  moderate: '#f59e0b',
  heavy: '#f97316',
  critical: '#ef4444',
};

// ─── Sector Component ─────────────────────────────────────────────────────────

interface SectorProps {
  sector: SectorInfo;
  isHighlighted: boolean;
  onSelect: (sector: SectorInfo) => void;
}

const Sector: React.FC<SectorProps> = ({ sector, isHighlighted, onSelect }) => {
  const fill = CONGESTION_FILL[sector.congestion];
  const stroke = CONGESTION_STROKE[sector.congestion];

  return (
    <path
      d={sector.d}
      fill={fill}
      stroke={stroke}
      strokeWidth={isHighlighted ? 2.5 : 1}
      opacity={isHighlighted ? 1 : 0.75}
      className={`stadium-sector ${isHighlighted ? 'highlighted' : ''}`}
      role="button"
      tabIndex={0}
      aria-label={`${sector.label} – ${sector.congestion} congestion – ${toPercent(sector.currentOccupancy, sector.capacity)} occupied`}
      onClick={() => onSelect(sector)}
      onKeyDown={(e) => e.key === 'Enter' && onSelect(sector)}
      style={{
        filter: isHighlighted ? `drop-shadow(0 0 8px ${stroke})` : undefined,
      }}
    />
  );
};

// ─── Gate Marker Component ────────────────────────────────────────────────────

interface GateMarkerProps {
  gate: GateInfo;
  isHighlighted: boolean;
  onSelect: (gate: GateInfo) => void;
}

const GateMarker: React.FC<GateMarkerProps> = ({ gate, isHighlighted, onSelect }) => {
  const fill = GATE_FILL[gate.congestion];

  return (
    <g
      className={`gate-marker ${isHighlighted ? 'highlighted' : ''}`}
      role="button"
      tabIndex={0}
      aria-label={`${gate.label} – ${gate.congestion} congestion – ${gate.accessibleRoute ? 'Accessible route available' : 'Standard access'}`}
      onClick={() => onSelect(gate)}
      onKeyDown={(e) => e.key === 'Enter' && onSelect(gate)}
      style={{ transformOrigin: `${gate.x}px ${gate.y}px` }}
    >
      {/* Pulse ring for critical gates */}
      {gate.congestion === 'critical' && (
        <circle cx={gate.x} cy={gate.y} r="10" fill="none" stroke="#ef4444" strokeWidth="1.5" opacity="0.4">
          <animate attributeName="r" values="8;14;8" dur="2s" repeatCount="indefinite" />
          <animate attributeName="opacity" values="0.6;0;0.6" dur="2s" repeatCount="indefinite" />
        </circle>
      )}
      <circle
        cx={gate.x}
        cy={gate.y}
        r="7"
        fill={fill}
        stroke="rgba(255,255,255,0.9)"
        strokeWidth="1.5"
      />
      {/* Accessibility icon */}
      {gate.accessibleRoute && (
        <text x={gate.x} y={gate.y + 3} textAnchor="middle" fontSize="6" fill="white" aria-hidden="true">♿</text>
      )}
    </g>
  );
};

// ─── Tooltip Panel ────────────────────────────────────────────────────────────

type Selection = { type: 'gate'; data: GateInfo } | { type: 'sector'; data: SectorInfo } | null;

interface TooltipPanelProps {
  selection: Selection;
  onClose: () => void;
}

const TooltipPanel: React.FC<TooltipPanelProps> = ({ selection, onClose }) => {
  const { t } = useTranslation();
  if (!selection) return null;

  const isGate = selection.type === 'gate';
  const item = selection.data;
  const congestion = item.congestion;

  // Type-narrowed values
  const gateData = isGate ? (selection.data as GateInfo) : null;
  const sectorData = !isGate ? (selection.data as SectorInfo) : null;
  const pct = gateData
    ? Math.round((gateData.currentLoad / gateData.capacity) * 100)
    : Math.round(((sectorData?.currentOccupancy ?? 0) / (sectorData?.capacity ?? 1)) * 100);

  return (
    <div
      className="absolute bottom-4 left-4 right-4 glass rounded-2xl p-4 animate-slide-up z-20"
      role="dialog"
      aria-label={`Details for ${item.label}`}
    >
      <div className="flex items-start justify-between mb-3">
        <div>
          <h3 className="font-semibold text-white text-sm">{item.label}</h3>
          <p className="text-xs text-slate-400 mt-0.5">
            {isGate ? t('map.gate') : t('map.sector')}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge label={t(`map.congestion.${congestion}`)} congestion={congestion} />
          <button
            onClick={onClose}
            aria-label={t('common.close')}
            className="btn-ghost p-1 rounded-lg text-sm"
          >✕</button>
        </div>
      </div>
      <ProgressBar
        value={pct}
        congestion={congestion}
        label={`${t('dashboard.totalOccupancy')}`}
        showPattern
        aria-label={`Occupancy: ${pct}%`}
      />
      <div className="flex items-center gap-4 mt-3 text-xs text-slate-400">
        <span>
          {gateData
            ? `${gateData.currentLoad.toLocaleString()} / ${gateData.capacity.toLocaleString()} fans`
            : `${sectorData?.currentOccupancy.toLocaleString()} / ${sectorData?.capacity.toLocaleString()} seats`
          }
        </span>
        {gateData?.accessibleRoute && (
          <span className="text-emerald-400 flex items-center gap-1">
            <span aria-hidden="true">♿</span> {t('accessibility.label')}
          </span>
        )}
      </div>
    </div>
  );
};

// ─── Legend ───────────────────────────────────────────────────────────────────

const MapLegend: React.FC = () => {
  const { t } = useTranslation();
  const levels: CongestionLevel[] = ['clear', 'moderate', 'heavy', 'critical'];

  return (
    <div className="flex flex-wrap gap-3 text-xs" role="list" aria-label="Congestion level legend">
      {levels.map((level) => (
        <div key={level} className="flex items-center gap-1.5" role="listitem">
          <span
            className={`w-3 h-3 rounded-sm pattern-${level}`}
            style={{ backgroundColor: CONGESTION_STROKE[level], opacity: 0.8 }}
            aria-hidden="true"
          />
          <span className="text-slate-400">{t(`map.congestion.${level}`)}</span>
        </div>
      ))}
      <div className="flex items-center gap-1.5" role="listitem">
        <span className="text-slate-300" aria-hidden="true">♿</span>
        <span className="text-slate-400">{t('accessibility.label')}</span>
      </div>
    </div>
  );
};

// ─── Main StadiumMap Component ────────────────────────────────────────────────

export const StadiumMap: React.FC = () => {
  const { t } = useTranslation();
  const stadium = useAppStore(selectActiveStadium);
  const highlightedGates = useAppStore((s) => s.highlightedGates);
  const highlightedSectors = useAppStore((s) => s.highlightedSectors);
  const [selection, setSelection] = useState<Selection>(null);

  const handleGateSelect = useCallback((gate: GateInfo) => {
    setSelection({ type: 'gate', data: gate });
  }, []);

  const handleSectorSelect = useCallback((sector: SectorInfo) => {
    setSelection({ type: 'sector', data: sector });
  }, []);

  return (
    <section className="card flex flex-col gap-4" aria-label={t('map.title')}>
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display font-semibold text-white">{t('map.title')}</h2>
          <p className="text-xs text-slate-400 mt-0.5">{stadium.name} – {stadium.city}</p>
        </div>
        <div className="text-xs text-slate-400 text-right">
          <div className="font-medium text-white">{stadium.capacity.toLocaleString()}</div>
          <div>total capacity</div>
        </div>
      </div>

      <MapLegend />

      <div className="relative w-full" style={{ paddingBottom: '100%' }}>
        <svg
          viewBox="0 0 500 500"
          xmlns="http://www.w3.org/2000/svg"
          className="absolute inset-0 w-full h-full"
          role="img"
          aria-label={`Interactive stadium map for ${stadium.name}. Click on sectors or gates for details.`}
        >
          {/* Stadium outline */}
          <ellipse cx="250" cy="252" rx="245" ry="240" fill="rgba(15,23,42,0.8)" stroke="rgba(99,102,241,0.3)" strokeWidth="2" />

          {/* Field */}
          <rect x="155" y="180" width="190" height="140" rx="8" fill="rgba(16,185,129,0.12)" stroke="rgba(16,185,129,0.4)" strokeWidth="1.5" />
          <ellipse cx="250" cy="250" rx="40" ry="30" fill="none" stroke="rgba(16,185,129,0.25)" strokeWidth="1" />
          <line x1="250" y1="180" x2="250" y2="320" stroke="rgba(16,185,129,0.2)" strokeWidth="1" />

          {/* Sectors */}
          {stadium.sectors.map((sector) => (
            <Sector
              key={sector.id}
              sector={sector}
              isHighlighted={highlightedSectors.includes(sector.id)}
              onSelect={handleSectorSelect}
            />
          ))}

          {/* Compass labels */}
          <text x="250" y="22" textAnchor="middle" fill="rgba(255,255,255,0.35)" fontSize="10" fontFamily="Inter">N</text>
          <text x="250" y="492" textAnchor="middle" fill="rgba(255,255,255,0.35)" fontSize="10" fontFamily="Inter">S</text>
          <text x="12" y="255" textAnchor="middle" fill="rgba(255,255,255,0.35)" fontSize="10" fontFamily="Inter">W</text>
          <text x="492" y="255" textAnchor="middle" fill="rgba(255,255,255,0.35)" fontSize="10" fontFamily="Inter">E</text>

          {/* Gate Markers */}
          {stadium.gates.map((gate) => (
            <GateMarker
              key={gate.id}
              gate={gate}
              isHighlighted={highlightedGates.includes(gate.id)}
              onSelect={handleGateSelect}
            />
          ))}

          {/* Stadium name watermark */}
          <text x="250" y="258" textAnchor="middle" fill="rgba(255,255,255,0.08)" fontSize="14" fontFamily="Outfit, sans-serif" fontWeight="700">
            {stadium.name.toUpperCase()}
          </text>
        </svg>

        <TooltipPanel selection={selection} onClose={() => setSelection(null)} />
      </div>
    </section>
  );
};
