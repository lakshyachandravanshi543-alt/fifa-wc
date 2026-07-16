import React from 'react';
import type { GateInfo, CongestionLevel } from '../../types';

const GATE_FILL: Record<CongestionLevel, string> = {
  clear: '#10b981',
  moderate: '#f59e0b',
  heavy: '#f97316',
  critical: '#ef4444',
};

interface GateMarkerProps {
  gate: GateInfo;
  isHighlighted: boolean;
  onSelect: (gate: GateInfo) => void;
}

/**
 * @component GateMarker
 * @description Renders a gate on the stadium map
 * @param {GateMarkerProps} props
 */
export const GateMarker: React.FC<GateMarkerProps> = React.memo(({ gate, isHighlighted, onSelect }) => {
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
});
GateMarker.displayName = 'GateMarker';
