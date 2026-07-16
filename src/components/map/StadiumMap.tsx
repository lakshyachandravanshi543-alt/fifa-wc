// =============================================================================
// FIFA World Cup 2026 – OmniSphere: Interactive SVG Stadium Map
// =============================================================================

import React, { useState, useCallback } from 'react';
import { useAppStore, selectActiveStadium } from '../../store/useAppStore';
import type { GateInfo, SectorInfo, CongestionLevel } from '../../types';
import { useTranslation } from '../../hooks';
import { Sector } from './Sector';
import { GateMarker } from './GateMarker';
import { TooltipPanel, type Selection } from './TooltipPanel';
import { MapLegend } from './MapLegend';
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
