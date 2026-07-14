// =============================================================================
// FIFA World Cup 2026 – OmniSphere: Staff Dashboard View
// =============================================================================

import React, { useState } from 'react';
import { useAppStore, selectActiveStadium, selectActiveIncidents } from '../../store/useAppStore';
import { StatCard, Badge, AlertBanner, ProgressBar, Spinner } from '../common';
import { useTranslation, useSensorSimulation } from '../../hooks';
import { validateIncidentForm, generateId } from '../../utils/sanitize';
import { SHIFT_RECOMMENDATIONS_DATA, VOLUNTEER_SHIFTS } from '../../data/knowledgeBase';
import type { IncidentReport, SeverityLevel } from '../../types';

// ─── Crowd Density Chart (SVG Bar Chart) ─────────────────────────────────────

const CrowdDensityChart: React.FC = () => {
  const snapshot = useAppStore((s) => s.sensorSnapshot);
  const stadium = useAppStore(selectActiveStadium);

  if (!snapshot) return null;

  const bars = snapshot.gates.map((g, i) => {
    const pct = Math.round((g.influxRate / 200) * 100);
    const gate = stadium.gates[i];
    const color = g.congestion === 'critical' ? '#ef4444'
      : g.congestion === 'heavy' ? '#f97316'
      : g.congestion === 'moderate' ? '#f59e0b'
      : '#10b981';
    return { label: gate?.id.replace('G-', '') ?? g.gateId, pct, color, rate: g.influxRate };
  });

  const maxHeight = 80;

  return (
    <section className="card" aria-label="Real-time gate influx rates">
      <h3 className="font-semibold text-sm text-white mb-4">
        📊 Gate Influx Rates
        <span className="ml-2 text-xs text-slate-500 font-normal" aria-live="polite">
          Live · Updated {new Date().toLocaleTimeString()}
        </span>
      </h3>
      <div
        className="flex items-end justify-between gap-1 h-24"
        role="img"
        aria-label="Bar chart showing gate influx rates per minute"
      >
        {bars.map((bar) => (
          <div key={bar.label} className="flex flex-col items-center gap-1 flex-1 min-w-0">
            <span className="text-xs font-mono text-slate-500" aria-hidden="true">{bar.rate}</span>
            <div
              className="w-full rounded-t chart-bar"
              style={{
                height: `${Math.max(4, (bar.pct / 100) * maxHeight)}px`,
                backgroundColor: bar.color,
                opacity: 0.85,
              }}
              title={`${bar.label}: ${bar.rate} fans/min`}
            />
            <span className="text-xs text-slate-400 truncate w-full text-center" aria-hidden="true">{bar.label}</span>
          </div>
        ))}
      </div>
      <p className="text-xs text-slate-500 mt-2 text-center">Fans / minute per gate</p>
    </section>
  );
};

// ─── Incident Logger Form ─────────────────────────────────────────────────────

const IncidentLogForm: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { t } = useTranslation();
  const addIncident = useAppStore((s) => s.addIncident);
  const addNotification = useAppStore((s) => s.addNotification);
  const [form, setForm] = useState({ location: '', description: '', type: '', severity: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const { valid, errors: errs } = validateIncidentForm(form);
    if (!valid) { setErrors(errs); return; }

    setSubmitting(true);
    await new Promise((r) => setTimeout(r, 400));

    const incident: IncidentReport = {
      id: `INC-${Date.now()}`,
      timestamp: new Date().toISOString(),
      location: form.location,
      type: form.type as IncidentReport['type'],
      severity: form.severity as SeverityLevel,
      status: 'open',
      description: form.description,
    };

    addIncident(incident);
    addNotification({ message: `🚨 New incident logged: ${form.location} (${form.severity})`, type: form.severity === 'critical' ? 'danger' : 'warning' });
    setSubmitting(false);
    onClose();
  };

  return (
    <div className="glass rounded-2xl p-5 animate-slide-up" role="dialog" aria-label="Log Incident">
      <h3 className="font-semibold text-white mb-4">{t('incident.log')}</h3>
      <form onSubmit={handleSubmit} noValidate className="space-y-3">
        <div>
          <label htmlFor="inc-location" className="text-xs text-slate-400 mb-1 block">Location *</label>
          <input id="inc-location" type="text" value={form.location}
            onChange={(e) => setForm({ ...form, location: e.target.value })}
            className="input-field text-sm" placeholder="e.g. Gate C1 – South" maxLength={100}
            aria-required="true" aria-describedby={errors.location ? 'err-location' : undefined}
          />
          {errors.location && <p id="err-location" className="text-xs text-red-400 mt-1" role="alert">{errors.location}</p>}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="inc-type" className="text-xs text-slate-400 mb-1 block">Type *</label>
            <select id="inc-type" value={form.type}
              onChange={(e) => setForm({ ...form, type: e.target.value })}
              className="select-field text-sm" aria-required="true"
            >
              <option value="">Select type</option>
              {(['crowd', 'medical', 'security', 'infrastructure', 'other'] as const).map((v) => (
                <option key={v} value={v}>{t(`incident.type.${v}`)}</option>
              ))}
            </select>
            {errors.type && <p className="text-xs text-red-400 mt-1" role="alert">{errors.type}</p>}
          </div>
          <div>
            <label htmlFor="inc-severity" className="text-xs text-slate-400 mb-1 block">Severity *</label>
            <select id="inc-severity" value={form.severity}
              onChange={(e) => setForm({ ...form, severity: e.target.value })}
              className="select-field text-sm" aria-required="true"
            >
              <option value="">Select severity</option>
              {(['low', 'medium', 'high', 'critical'] as const).map((v) => (
                <option key={v} value={v}>{t(`incident.severity.${v}`)}</option>
              ))}
            </select>
            {errors.severity && <p className="text-xs text-red-400 mt-1" role="alert">{errors.severity}</p>}
          </div>
        </div>

        <div>
          <label htmlFor="inc-desc" className="text-xs text-slate-400 mb-1 block">Description *</label>
          <textarea id="inc-desc" value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="input-field text-sm resize-none" rows={3}
            placeholder="Describe the incident in detail…" maxLength={500}
            aria-required="true" aria-describedby={errors.description ? 'err-desc' : undefined}
          />
          {errors.description && <p id="err-desc" className="text-xs text-red-400 mt-1" role="alert">{errors.description}</p>}
        </div>

        <div className="flex gap-2 justify-end pt-1">
          <button type="button" onClick={onClose} className="btn-ghost text-sm">{t('common.cancel')}</button>
          <button type="submit" disabled={submitting} className="btn-primary text-sm">
            {submitting ? <Spinner size="sm" /> : null}
            {t('common.submit')}
          </button>
        </div>
      </form>
    </div>
  );
};

// ─── Incident List ────────────────────────────────────────────────────────────

const IncidentList: React.FC = () => {
  const { t } = useTranslation();
  const incidents = useAppStore((s) => s.incidents);
  const updateIncidentStatus = useAppStore((s) => s.updateIncidentStatus);

  return (
    <section className="card" aria-label={t('incident.title')}>
      <h3 className="font-semibold text-sm text-white mb-3">{t('incident.title')}</h3>
      <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
        {incidents.map((inc) => (
          <div key={inc.id} className={`glass-dark rounded-xl p-3 ${inc.status === 'resolved' ? 'opacity-50' : ''}`}>
            <div className="flex items-start justify-between gap-2 mb-2">
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium text-white truncate">{inc.location}</p>
                <p className="text-xs text-slate-400 mt-0.5 line-clamp-2">{inc.description}</p>
              </div>
              <div className="flex flex-col items-end gap-1 shrink-0">
                <Badge label={t(`incident.severity.${inc.severity}`)} severity={inc.severity} />
                <span className="text-xs text-slate-500">{t(`incident.type.${inc.type}`)}</span>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <span className={`text-xs px-2 py-0.5 rounded-full border ${
                inc.status === 'resolved' ? 'text-emerald-400 border-emerald-500/30 bg-emerald-500/10'
                : inc.status === 'investigating' ? 'text-amber-400 border-amber-500/30 bg-amber-500/10'
                : 'text-red-400 border-red-500/30 bg-red-500/10'
              }`} aria-label={`Status: ${inc.status}`}>
                {t(`incident.status.${inc.status}`)}
              </span>
              {inc.status !== 'resolved' && (
                <button
                  onClick={() => updateIncidentStatus(inc.id, inc.status === 'open' ? 'investigating' : 'resolved')}
                  className="text-xs text-brand-400 hover:text-brand-300 underline focus-visible:ring-2 focus-visible:ring-brand-500 rounded"
                  aria-label={`Update status of incident at ${inc.location}`}
                >
                  {inc.status === 'open' ? 'Investigate' : 'Resolve'}
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

// ─── Shift Recommendations ────────────────────────────────────────────────────

const ShiftRecommendations: React.FC = () => {
  const { t } = useTranslation();

  return (
    <section className="card" aria-label={t('shift.recommendations')}>
      <div className="flex items-center gap-2 mb-3">
        <div className="w-5 h-5 rounded bg-gradient-to-br from-brand-500 to-purple-600 flex items-center justify-center" aria-hidden="true">
          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5">
            <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
          </svg>
        </div>
        <h3 className="font-semibold text-sm text-white">{t('shift.recommendations')}</h3>
      </div>
      <div className="space-y-3">
        {SHIFT_RECOMMENDATIONS_DATA.map((rec, i) => (
          <div key={i} className={`glass-dark rounded-xl p-3 border-l-2 ${
            rec.priority === 'critical' ? 'border-red-500'
            : rec.priority === 'high' ? 'border-orange-500'
            : 'border-amber-500'
          }`}>
            <div className="flex items-start justify-between gap-2 mb-1.5">
              <p className="text-xs font-medium text-white">{rec.zone}</p>
              <Badge label={t(`incident.severity.${rec.priority}`)} severity={rec.priority} />
            </div>
            <p className="text-xs text-slate-400 mb-2">{rec.reason}</p>
            <div className="flex items-center gap-3">
              <ProgressBar
                value={Math.round((rec.currentCount / rec.suggestedCount) * 100)}
                congestion={rec.currentCount < rec.suggestedCount * 0.5 ? 'critical' : rec.currentCount < rec.suggestedCount * 0.8 ? 'heavy' : 'moderate'}
                aria-label={`Staff coverage: ${rec.currentCount} of ${rec.suggestedCount} recommended`}
              />
              <span className="text-xs text-slate-400 shrink-0 font-mono">{rec.currentCount}/{rec.suggestedCount}</span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

// ─── Volunteer Shift Roster ───────────────────────────────────────────────────

const ShiftRoster: React.FC = () => {
  const { t } = useTranslation();

  const statusColor = (s: string) =>
    s === 'active' ? 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30'
    : s === 'absent' ? 'text-red-400 bg-red-500/10 border-red-500/30'
    : s === 'completed' ? 'text-slate-500 bg-slate-500/10 border-slate-500/30'
    : 'text-amber-400 bg-amber-500/10 border-amber-500/30';

  return (
    <section className="card" aria-label={t('shift.title')}>
      <h3 className="font-semibold text-sm text-white mb-3">{t('shift.title')}</h3>
      <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
        {VOLUNTEER_SHIFTS.map((shift) => (
          <div key={shift.id} className="flex items-center gap-3 py-2 border-b border-white/5 last:border-0">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-brand-600/50 to-purple-700/50 flex items-center justify-center text-xs font-semibold text-white shrink-0" aria-hidden="true">
              {shift.name.split(' ').map((n) => n[0]).join('')}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium text-white truncate">{shift.name}</p>
              <p className="text-xs text-slate-400 truncate">{shift.role} · {shift.zone}</p>
            </div>
            <div className="text-right shrink-0">
              <span className={`text-xs px-2 py-0.5 rounded-full border ${statusColor(shift.status)}`}>
                {shift.status}
              </span>
              <p className="text-xs text-slate-500 mt-0.5 font-mono">{shift.startTime}–{shift.endTime}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

// ─── Staff Dashboard ──────────────────────────────────────────────────────────

export const StaffDashboard: React.FC = () => {
  const { t } = useTranslation();
  useSensorSimulation(6000);

  const snapshot = useAppStore((s) => s.sensorSnapshot);
  const activeIncidents = useAppStore(selectActiveIncidents);
  const [showIncidentForm, setShowIncidentForm] = useState(false);

  const occupancyPct = snapshot
    ? Math.round((snapshot.totalOccupancy / snapshot.stadiumCapacity) * 100)
    : 0;

  const criticalGates = snapshot?.gates.filter((g) => g.congestion === 'critical').length ?? 0;
  const avgWait = snapshot
    ? Math.round(snapshot.gates.reduce((s, g) => s + g.waitTime, 0) / snapshot.gates.length)
    : 0;

  return (
    <div className="space-y-4 animate-fade-in">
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
          label={t('dashboard.activeIncidents')}
          value={activeIncidents.length}
          sublabel={`${criticalGates} critical gate(s)`}
          icon="🚨"
          trend={activeIncidents.length > 2 ? 'up' : 'stable'}
          highlight={activeIncidents.some((i) => i.severity === 'critical')}
        />
        <StatCard
          label={t('dashboard.gatesMonitored')}
          value={snapshot?.gates.length ?? 0}
          sublabel={`${criticalGates} critical`}
          icon="🚪"
        />
        <StatCard
          label={t('dashboard.avgWaitTime')}
          value={`${avgWait}m`}
          sublabel="Avg gate queue"
          icon="⏱"
          trend={avgWait > 8 ? 'up' : 'down'}
        />
      </div>

      {/* Crowd density chart */}
      <CrowdDensityChart />

      {/* Shift recommendations */}
      <ShiftRecommendations />

      {/* Incident management */}
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-sm text-white">{t('incident.title')}</h3>
        <button
          onClick={() => setShowIncidentForm(!showIncidentForm)}
          className="btn-primary text-xs py-1.5"
          aria-label={t('incident.log')}
          aria-expanded={showIncidentForm}
        >
          {showIncidentForm ? '✕ Cancel' : `+ ${t('incident.log')}`}
        </button>
      </div>

      {showIncidentForm && <IncidentLogForm onClose={() => setShowIncidentForm(false)} />}
      <IncidentList />

      {/* Volunteer roster */}
      <ShiftRoster />
    </div>
  );
};
