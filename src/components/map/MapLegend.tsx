import React from 'react';
import type { CongestionLevel } from '../../types';
import { useTranslation } from '../../hooks';

const CONGESTION_STROKE: Record<CongestionLevel, string> = {
  clear: '#10b981',
  moderate: '#f59e0b',
  heavy: '#f97316',
  critical: '#ef4444',
};

/**
 * @component MapLegend
 * @description Legend for map colors and icons
 */
export const MapLegend: React.FC = React.memo(() => {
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
});
MapLegend.displayName = 'MapLegend';
