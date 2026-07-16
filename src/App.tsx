// =============================================================================
// FIFA World Cup 2026 – OmniSphere: App Root Component
// =============================================================================

import React, { useState, useCallback, Suspense, lazy, useMemo } from 'react';
import './index.css';
import { Layout, type NavPage } from './components/layout/Layout';
import { useAppStore } from './store/useAppStore';
import { useTranslation } from './hooks';
import { TRANSPORT_ROUTES, VOLUNTEER_SHIFTS, SHIFT_RECOMMENDATIONS_DATA } from './data/knowledgeBase';
import { useCountdown } from './hooks';
import type { TransportRoute } from './types';
import { Spinner } from './components/common';

const FanDashboard = lazy(() => import('./components/fan/FanDashboard').then(m => ({ default: m.FanDashboard })));
const StaffDashboard = lazy(() => import('./components/staff/StaffDashboard').then(m => ({ default: m.StaffDashboard })));
const StadiumMap = lazy(() => import('./components/map/StadiumMap').then(m => ({ default: m.StadiumMap })));
const AIConsole = lazy(() => import('./components/ai/AIConsole').then(m => ({ default: m.AIConsole })));
// ─── Transport Page ───────────────────────────────────────────────────────────

/**
 * @component TransportRouteCard
 * @description Displays a single transport route with live countdown
 * @param {{ route: TransportRoute }} props
 */
const TransportRouteCard: React.FC<{ route: TransportRoute }> = React.memo(({ route }) => {
  const countdown = useCountdown(route.nextDeparture);
  const typeIcon = route.type === 'metro' ? '🚇' : route.type === 'bus' ? '🚌' : route.type === 'tram' ? '🚊' : '🚐';
  const capColor = route.estimatedCapacity === 'full' ? 'text-red-400' : route.estimatedCapacity === 'filling' ? 'text-amber-400' : 'text-emerald-400';

  return (
    <article className="card-hover p-4" aria-label={`${route.line} to ${route.destination}`}>
      <div className="flex items-start gap-4">
        <span className="text-3xl shrink-0" aria-hidden="true">{typeIcon}</span>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className={`text-xs rounded-full px-2 py-0.5 border font-medium transport-${route.type}`}>
              {route.type.toUpperCase()}
            </span>
            <span className="text-xs font-mono text-slate-400">{route.platform}</span>
            {route.accessible && (
              <span className="text-xs text-emerald-400" aria-label="Wheelchair accessible">♿</span>
            )}
          </div>
          <h3 className="font-semibold text-white">{route.line}</h3>
          <p className="text-sm text-slate-400">→ {route.destination}</p>
          <p className="text-xs text-slate-500 mt-1">Every {route.frequency} minutes</p>
        </div>
        <div className="text-right shrink-0">
          <div className="font-mono font-bold text-white text-lg" aria-live="polite">{countdown}</div>
          <div className={`text-sm font-medium ${capColor}`}>{route.estimatedCapacity}</div>
        </div>
      </div>
    </article>
  );
});
TransportRouteCard.displayName = 'TransportRouteCard';

/**
 * @component TransportPage
 * @description Displays all transport routes with filtering
 */
const TransportPage: React.FC = React.memo(() => {
  const { t } = useTranslation();
  const [filter, setFilter] = useState<string>('all');
  const types = useMemo(() => ['all', 'metro', 'bus', 'shuttle', 'tram'], []);
  const filtered = useMemo(() => filter === 'all' ? TRANSPORT_ROUTES : TRANSPORT_ROUTES.filter((r) => r.type === filter), [filter]);

  return (
    <section aria-label={t('transport.title')}>
      <h2 className="font-display text-xl font-bold text-white mb-4">{t('transport.title')}</h2>
      <div className="flex gap-2 mb-5 flex-wrap" role="group" aria-label="Filter transport type">
        {types.map((type) => (
          <button
            key={type}
            onClick={() => setFilter(type)}
            aria-pressed={filter === type}
            className={`text-xs px-3 py-1.5 rounded-full border font-medium transition-all ${filter === type ? 'border-brand-500 bg-brand-600/30 text-brand-300' : 'border-white/10 text-slate-400 hover:border-white/20 hover:text-slate-300'}`}
          >
            {type === 'all' ? 'All Routes' : type.charAt(0).toUpperCase() + type.slice(1)}
          </button>
        ))}
      </div>
      <div className="space-y-3">
        {filtered.map((route) => (
          <TransportRouteCard key={route.id} route={route} />
        ))}
        {filtered.length === 0 && (
          <p className="text-slate-500 text-sm text-center py-8">{t('common.noData')}</p>
        )}
      </div>
    </section>
  );
});
TransportPage.displayName = 'TransportPage';

// ─── Incidents Page ───────────────────────────────────────────────────────────

/**
 * @component IncidentsPage
 * @description Displays incident list and allows status updates
 */
const IncidentsPage: React.FC = React.memo(() => {
  const { t } = useTranslation();
  const incidents = useAppStore((s) => s.incidents);
  const updateStatus = useAppStore((s) => s.updateIncidentStatus);
  const [filter, setFilter] = useState<string>('all');

  const filtered = useMemo(() => filter === 'all' ? incidents : incidents.filter((i) =>
    filter === 'active' ? i.status !== 'resolved' : i.status === filter
  ), [filter, incidents]);

  return (
    <section aria-label={t('incident.title')}>
      <h2 className="font-display text-xl font-bold text-white mb-4">{t('incident.title')}</h2>
      <div className="flex gap-2 mb-5 flex-wrap" role="group" aria-label="Filter incidents">
        {['all', 'active', 'open', 'investigating', 'resolved'].map((f) => (
          <button key={f} onClick={() => setFilter(f)} aria-pressed={filter === f}
            className={`text-xs px-3 py-1.5 rounded-full border font-medium transition-all capitalize ${filter === f ? 'border-brand-500 bg-brand-600/30 text-brand-300' : 'border-white/10 text-slate-400 hover:text-slate-300'}`}>
            {f}
          </button>
        ))}
      </div>
      <div className="space-y-3">
        {filtered.map((inc) => (
          <article key={inc.id} className={`card p-4 ${inc.status === 'resolved' ? 'opacity-60' : ''}`} aria-label={`Incident at ${inc.location}`}>
            <div className="flex items-start justify-between gap-3 mb-2">
              <div>
                <p className="font-semibold text-white text-sm">{inc.location}</p>
                <p className="text-xs text-slate-400 mt-0.5">{inc.description}</p>
              </div>
              <div className="flex flex-col items-end gap-1 shrink-0">
                <span className={`severity-${inc.severity}`}>{t(`incident.severity.${inc.severity}`)}</span>
                <span className="text-xs text-slate-500">{t(`incident.type.${inc.type}`)}</span>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className={`text-xs px-2 py-0.5 rounded-full border ${
                  inc.status === 'resolved' ? 'text-emerald-400 border-emerald-500/30 bg-emerald-500/10'
                  : inc.status === 'investigating' ? 'text-amber-400 border-amber-500/30 bg-amber-500/10'
                  : 'text-red-400 border-red-500/30 bg-red-500/10'
                }`}>{t(`incident.status.${inc.status}`)}</span>
                <span className="text-xs text-slate-600 font-mono">{new Date(inc.timestamp).toLocaleTimeString()}</span>
              </div>
              {inc.status !== 'resolved' && (
                <button
                  onClick={() => updateStatus(inc.id, inc.status === 'open' ? 'investigating' : 'resolved')}
                  className="btn-ghost text-xs"
                  aria-label={`Update status for incident at ${inc.location}`}
                >
                  {inc.status === 'open' ? '→ Investigate' : '✓ Resolve'}
                </button>
              )}
            </div>
          </article>
        ))}
        {filtered.length === 0 && <p className="text-slate-500 text-sm text-center py-8">{t('common.noData')}</p>}
      </div>
    </section>
  );
});
IncidentsPage.displayName = 'IncidentsPage';

// ─── Shifts Page ──────────────────────────────────────────────────────────────

/**
 * @component ShiftsPage
 * @description Displays volunteer shift recommendations and roster
 */
const ShiftsPage: React.FC = React.memo(() => {
  const { t } = useTranslation();

  return (
    <section aria-label={t('shift.title')}>
      <h2 className="font-display text-xl font-bold text-white mb-4">{t('shift.title')}</h2>

      <div className="card mb-4">
        <div className="flex items-center gap-2 mb-3">
          <span className="text-lg" aria-hidden="true">🤖</span>
          <h3 className="font-semibold text-white text-sm">{t('shift.recommendations')}</h3>
        </div>
        <div className="space-y-3">
          {SHIFT_RECOMMENDATIONS_DATA.map((rec: typeof SHIFT_RECOMMENDATIONS_DATA[0], i: number) => (
            <div key={i} className={`glass-dark rounded-xl p-3 border-l-2 ${rec.priority === 'critical' ? 'border-red-500' : rec.priority === 'high' ? 'border-orange-500' : 'border-amber-500'}`}>
              <div className="flex justify-between items-start gap-2 mb-1">
                <p className="text-sm font-medium text-white">{rec.zone}</p>
                <span className={`severity-${rec.priority}`}>{t(`incident.severity.${rec.priority}`)}</span>
              </div>
              <p className="text-xs text-slate-400 mb-2">{rec.reason}</p>
              <p className="text-xs text-slate-500">Staffing: <span className="font-mono text-white">{rec.currentCount}/{rec.suggestedCount}</span> recommended</p>
            </div>
          ))}
        </div>
      </div>

      <div className="card">
        <h3 className="font-semibold text-white text-sm mb-3">Volunteer Roster</h3>
        <div className="space-y-3">
          {VOLUNTEER_SHIFTS.map((shift: typeof VOLUNTEER_SHIFTS[0]) => (
            <div key={shift.id} className="flex items-center gap-3 py-2 border-b border-white/5 last:border-0">
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-brand-600/50 to-purple-700/50 flex items-center justify-center text-sm font-bold text-white shrink-0" aria-hidden="true">
                {shift.name.split(' ').map((n: string) => n[0]).join('')}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-white">{shift.name}</p>
                <p className="text-xs text-slate-400">{shift.role}</p>
                <p className="text-xs text-slate-500 truncate">{shift.zone}</p>
              </div>
              <div className="text-right shrink-0">
                <span className={`text-xs px-2 py-0.5 rounded-full border ${shift.status === 'active' ? 'text-emerald-400 border-emerald-500/30 bg-emerald-500/10' : shift.status === 'absent' ? 'text-red-400 border-red-500/30 bg-red-500/10' : 'text-amber-400 border-amber-500/30 bg-amber-500/10'}`}>
                  {shift.status}
                </span>
                <p className="text-xs text-slate-500 mt-1 font-mono">{shift.startTime}–{shift.endTime}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
});
ShiftsPage.displayName = 'ShiftsPage';

// ─── Root App ─────────────────────────────────────────────────────────────────

const App: React.FC = () => {
  const persona = useAppStore((s) => s.persona);
  const [activePage, setActivePage] = useState<NavPage>('dashboard');

  const handleNavigate = useCallback((page: NavPage) => {
    setActivePage(page);
  }, []);

  const handleAINavigate = useCallback((target: string) => {
    const pageMap: Record<string, NavPage> = {
      map: 'map',
      transport: 'transport',
      shifts: 'shifts',
      incidents: 'incidents',
    };
    const page = pageMap[target];
    if (page) setActivePage(page);
  }, []);

  const renderPage = () => {
    switch (activePage) {
      case 'dashboard':
        return persona === 'fan' ? <FanDashboard /> : <StaffDashboard />;
      case 'map':
        return <StadiumMap />;
      case 'transport':
        return <TransportPage />;
      case 'ai':
        return (
          <div className="h-[calc(100vh-8rem)]">
            <AIConsole onNavigate={handleAINavigate} />
          </div>
        );
      case 'incidents':
        return <IncidentsPage />;
      case 'shifts':
        return <ShiftsPage />;
      default:
        return null;
    }
  };

  return (
    <>
      {/* Skip to main content link for keyboard users */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 btn-primary"
      >
        Skip to main content
      </a>
      <Layout activePage={activePage} onNavigate={handleNavigate}>
        <Suspense fallback={<div className="flex h-full items-center justify-center p-8"><Spinner /></div>}>
          {renderPage()}
        </Suspense>
      </Layout>
    </>
  );
};

export default App;
