import React from 'react';
import type { GateInfo, SectorInfo } from '../../types';
import { useTranslation } from '../../hooks';
import { Badge, ProgressBar } from '../common';

export type Selection = { type: 'gate'; data: GateInfo } | { type: 'sector'; data: SectorInfo } | null;

interface TooltipPanelProps {
  selection: Selection;
  onClose: () => void;
}

/**
 * @component TooltipPanel
 * @description Renders details tooltip for selected sector or gate
 * @param {TooltipPanelProps} props
 */
export const TooltipPanel: React.FC<TooltipPanelProps> = React.memo(({ selection, onClose }) => {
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
});
TooltipPanel.displayName = 'TooltipPanel';
