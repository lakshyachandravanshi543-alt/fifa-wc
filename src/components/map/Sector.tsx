import React from 'react';
import type { SectorInfo, CongestionLevel } from '../../types';
import { toPercent } from '../../utils/sanitize';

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

interface SectorProps {
  sector: SectorInfo;
  isHighlighted: boolean;
  onSelect: (sector: SectorInfo) => void;
}

/**
 * @component Sector
 * @description Renders a single stadium sector on the map
 * @param {SectorProps} props
 */
export const Sector: React.FC<SectorProps> = React.memo(({ sector, isHighlighted, onSelect }) => {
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
});
Sector.displayName = 'Sector';
