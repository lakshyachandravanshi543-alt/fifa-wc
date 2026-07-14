// =============================================================================
// FIFA World Cup 2026 – OmniSphere: Fan Dashboard View
// =============================================================================

import React from 'react';
import { useAppStore, selectActiveStadium } from '../../store/useAppStore';
import { StatCard, OccupancyRing, AlertBanner, ProgressBar } from '../common';
import { useTranslation, useSensorSimulation, useCountdown } from '../../hooks';
import type { TransportRoute } from '../../types';
import { TRANSPORT_ROUTES } from '../../data/knowledgeBase';
import { toPercent } from '../../utils/sanitize';

// ─── Transport Route Card ─────────────────────────────────────────────────────

const TransportCard: React.FC<{ route: TransportRoute }> = ({ route }) => {
  const { t } = useTranslation();
  const countdown = useCountdown(route.nextDeparture);

  const typeClass = `transport-${route.type}`;
  const capacityColor = route.estimatedCapacity === 'full'
    ? 'text-red-400' : route.estimatedCapacity === 'filling'
    ? 'text-amber-400' : 'text-emerald-400';

  const typeIcon = route.type === 'metro' ? '🚇' : route.type === 'bus' ? '🚌' : route.type === 'tram' ? '🚊' : '🚐';

  return (
    <div
      className="card-hover flex items-center gap-4 p-3"
      role="article"
      aria-label={`${route.type} - ${route.line} to ${route.destination}`}
    >
      <div className="text-2xl shrink-0" aria-hidden="true">{typeIcon}</div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <span className={`text-xs rounded-full px-2 py-0.5 border font-medium ${typeClass}`}>
            {route.type.toUpperCase()}
          </span>
          {route.accessible && (
            <span className="text-xs text-emerald-400" aria-label={t('transport.accessible')}>♿</span>
          )}
        </div>
        <p className="font-medium text-sm text-white truncate">{route.line}</p>
        <p className="text-xs text-slate-400 truncate">{route.destination}</p>
        <p className="text-xs text-slate-500 mt-0.5">{t('transport.platform')}: <span className="text-slate-300 font-mono">{route.platform}</span></p>
      </div>
      <div className="text-right shrink-0">
        <div className="font-mono font-bold text-white text-sm" aria-live="polite">{countdown}</div>
        <div className={`text-xs font-medium ${capacityColor}`}>
          {t(`transport.capacity.${route.estimatedCapacity}`)}
        </div>
        <div className="text-xs text-slate-500">{route.frequency}min freq.</div>
      </div>
    </div>
  );
};

// ─── Congestion Gate List ─────────────────────────────────────────────────────

const GateCongestionList: React.FC = () => {
  const { t } = useTranslation();
  const stadium = useAppStore(selectActiveStadium);
  const setHighlightedGates = useAppStore((s) => s.setHighlightedGates);

  return (
    <section className="card" aria-label="Gate congestion status">
      <h3 className="font-semibold text-sm text-white mb-3">{t('map.gate')} Status</h3>
      <div className="space-y-3">
        {stadium.gates.map((gate) => {
          const pct = Math.round((gate.currentLoad / gate.capacity) * 100);
          return (
            <div
              key={gate.id}
              className="cursor-pointer hover:bg-white/5 rounded-lg p-2 transition-colors"
              onClick={() => setHighlightedGates([gate.id])}
              role="button"
              tabIndex={0}
              aria-label={`${gate.label}, ${gate.congestion} congestion, ${pct}% capacity`}
              onKeyDown={(e) => e.key === 'Enter' && setHighlightedGates([gate.id])}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs text-slate-300 font-medium truncate">{gate.label}</span>
                <div className="flex items-center gap-2 shrink-0 ml-2">
                  {gate.accessibleRoute && <span className="text-xs text-emerald-400" aria-label={t('accessibility.label')}>♿</span>}
                  <span className={`text-xs px-1.5 py-0.5 rounded congestion-${gate.congestion}`}>
                    {t(`map.congestion.${gate.congestion}`)}
                  </span>
                </div>
              </div>
              <ProgressBar value={pct} congestion={gate.congestion} showPattern aria-label={`Gate capacity: ${pct}%`} />
            </div>
          );
        })}
      </div>
    </section>
  );
};

// ─── Concession Wait Times ────────────────────────────────────────────────────

const ConcessionPanel: React.FC = () => {
  const snapshot = useAppStore((s) => s.sensorSnapshot);
  if (!snapshot) return null;

  const open = snapshot.concessions.filter((c) => c.isOpen);

  return (
    <section className="card" aria-label="Concession wait times">
      <h3 className="font-semibold text-sm text-white mb-3">🍔 Food & Concessions</h3>
      <div className="space-y-2">
        {open.map((stand) => {
          const wait = stand.waitTime;
          const color = wait > 15 ? 'text-red-400' : wait > 8 ? 'text-amber-400' : 'text-emerald-400';
          return (
            <div key={stand.standId} className="flex items-center justify-between text-sm">
              <span className="text-slate-300 text-xs truncate">{stand.label}</span>
              <span className={`font-mono font-semibold text-xs shrink-0 ml-2 ${color}`} aria-label={`${wait} minute wait`}>
                {wait}m wait
              </span>
            </div>
          );
        })}
        {snapshot.concessions.filter((c) => !c.isOpen).map((stand) => (
          <div key={stand.standId} className="flex items-center justify-between text-sm opacity-40">
            <span className="text-slate-400 text-xs line-through truncate">{stand.label}</span>
            <span className="text-xs text-slate-500 shrink-0 ml-2">Closed</span>
          </div>
        ))}
      </div>
    </section>
  );
};

// ─── Fan Dashboard ────────────────────────────────────────────────────────────

export const FanDashboard: React.FC = () => {
  const { t } = useTranslation();
  useSensorSimulation(8000);

  const snapshot = useAppStore((s) => s.sensorSnapshot);
  const stadium = useAppStore(selectActiveStadium);
  const showTransportPanel = useAppStore((s) => s.showTransportPanel);
  const setShowTransportPanel = useAppStore((s) => s.setShowTransportPanel);

  const occupancyPct = snapshot
    ? Math.round((snapshot.totalOccupancy / snapshot.stadiumCapacity) * 100)
    : 0;

  const avgWait = snapshot
    ? Math.round(snapshot.gates.reduce((s, g) => s + g.waitTime, 0) / snapshot.gates.length)
    : 0;

  return (
    <div className="space-y-4 animate-fade-in">
      {/* Critical alert banner */}
      <AlertBanner
        type="danger"
        title="⚠ Gate C1 – Critical Congestion"
        body="Gate C1 (South) is at 98% capacity. Use Gate D1 (West) – wheelchair accessible, clear flow."
        actionLabel="Show on Map"
        onAction={() => {}}
      />

      {/* Stats row */}
      <div className="grid grid-cols-2 gap-3">
        <StatCard
          label={t('dashboard.totalOccupancy')}
          value={`${occupancyPct}%`}
          sublabel={`${snapshot?.totalOccupancy.toLocaleString() ?? '-'} fans`}
          icon="👥"
          trend={occupancyPct > 85 ? 'up' : 'stable'}
          highlight={occupancyPct > 90}
        />
        <StatCard
          label={t('dashboard.avgWaitTime')}
          value={`${avgWait}m`}
          sublabel="At main gates"
          icon="⏱"
          trend={avgWait > 8 ? 'up' : 'down'}
        />
      </div>

      {/* Occupancy ring */}
      {snapshot && (
        <div className="card flex items-center justify-center py-4">
          <OccupancyRing
            current={snapshot.totalOccupancy}
            total={snapshot.stadiumCapacity}
            label={t('dashboard.totalOccupancy')}
            size={140}
          />
        </div>
      )}

      {/* Gate status */}
      <GateCongestionList />

      {/* Transport panel */}
      <section className="card" aria-label={t('transport.title')}>
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold text-sm text-white">{t('transport.title')}</h3>
          <button
            onClick={() => setShowTransportPanel(!showTransportPanel)}
            className="text-xs text-brand-400 hover:text-brand-300 focus-visible:ring-2 focus-visible:ring-brand-500 rounded"
            aria-label={showTransportPanel ? 'Hide transport routes' : 'Show all transport routes'}
          >
            {showTransportPanel ? 'Hide' : 'Show all'}
          </button>
        </div>
        <div className="space-y-2">
          {(showTransportPanel ? TRANSPORT_ROUTES : TRANSPORT_ROUTES.slice(0, 4)).map((route) => (
            <TransportCard key={route.id} route={route} />
          ))}
        </div>
      </section>

      {/* Concessions */}
      <ConcessionPanel />
    </div>
  );
};
