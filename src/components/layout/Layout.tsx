// =============================================================================
// FIFA World Cup 2026 – OmniSphere: Layout / Navigation Shell
// =============================================================================

import React, { useState } from 'react';
import { useAppStore } from '../../store/useAppStore';
import { useTranslation } from '../../hooks';
import type { UserPersona, SupportedLocale } from '../../types';
import type { TranslationKey } from '../../i18n/translations';
import { isRTL } from '../../i18n/translations';
import { STADIUM_LAYOUTS } from '../../data/knowledgeBase';

// ─── FIFA World Cup 2026 Wordmark SVG ─────────────────────────────────────────

const FIFALogo: React.FC = () => (
  <svg width="28" height="28" viewBox="0 0 28 28" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <circle cx="14" cy="14" r="13" fill="url(#ball)" stroke="rgba(255,255,255,0.3)" strokeWidth="0.5"/>
    <path d="M14 3 L17 9 L11 9 Z" fill="white" opacity="0.9"/>
    <path d="M7 9 L11 9 L9 15 L5 12 Z" fill="white" opacity="0.7"/>
    <path d="M21 9 L17 9 L19 15 L23 12 Z" fill="white" opacity="0.7"/>
    <path d="M9 15 L14 18 L19 15 L17 9 L11 9 Z" fill="rgba(99,102,241,0.8)"/>
    <path d="M14 18 L12 24 L16 24 Z" fill="white" opacity="0.6"/>
    <defs>
      <linearGradient id="ball" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#4f46e5"/>
        <stop offset="100%" stopColor="#7c3aed"/>
      </linearGradient>
    </defs>
  </svg>
);

// ─── Nav Links ────────────────────────────────────────────────────────────────

type NavPage = 'dashboard' | 'map' | 'ai' | 'transport' | 'incidents' | 'shifts';

interface NavItem {
  id: NavPage;
  labelKey: TranslationKey;
  icon: React.ReactNode;
  staffOnly?: boolean;
}

const NAV_ITEMS: NavItem[] = [
  {
    id: 'dashboard',
    labelKey: 'nav.dashboard',
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/>
        <rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/>
      </svg>
    ),
  },
  {
    id: 'map',
    labelKey: 'nav.map',
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21"/>
        <line x1="9" y1="3" x2="9" y2="18"/><line x1="15" y1="6" x2="15" y2="21"/>
      </svg>
    ),
  },
  {
    id: 'transport',
    labelKey: 'nav.transport',
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <rect x="2" y="7" width="20" height="14" rx="2"/>
        <path d="M16 21V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v16"/>
        <circle cx="6" cy="17" r="1.5"/><circle cx="18" cy="17" r="1.5"/>
      </svg>
    ),
  },
  {
    id: 'ai',
    labelKey: 'nav.ai',
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>
      </svg>
    ),
  },
  {
    id: 'incidents',
    labelKey: 'nav.incidents',
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/>
        <line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>
      </svg>
    ),
    staffOnly: true,
  },
  {
    id: 'shifts',
    labelKey: 'nav.shifts',
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/>
        <circle cx="9" cy="7" r="4"/>
        <path d="M23 21v-2a4 4 0 00-3-3.87"/><path d="M16 3.13a4 4 0 010 7.75"/>
      </svg>
    ),
    staffOnly: true,
  },
];

const LOCALE_OPTIONS: { value: SupportedLocale; label: string; flag: string }[] = [
  { value: 'en', label: 'EN', flag: '🇺🇸' },
  { value: 'es', label: 'ES', flag: '🇪🇸' },
  { value: 'fr', label: 'FR', flag: '🇫🇷' },
  { value: 'ar', label: 'AR', flag: '🇸🇦' },
  { value: 'pt', label: 'PT', flag: '🇧🇷' },
  { value: 'de', label: 'DE', flag: '🇩🇪' },
];

// ─── Notification Bell ────────────────────────────────────────────────────────

const NotificationBell: React.FC = () => {
  const notifications = useAppStore((s) => s.notifications);
  const markAllRead = useAppStore((s) => s.markAllRead);
  const [open, setOpen] = useState(false);
  const unread = notifications.filter((n) => !n.read).length;

  return (
    <div className="relative">
      <button
        onClick={() => { setOpen(!open); markAllRead(); }}
        className="btn-ghost p-2 rounded-xl relative"
        aria-label={`Notifications${unread > 0 ? ` – ${unread} unread` : ''}`}
        aria-expanded={open}
        aria-haspopup="true"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 01-3.46 0"/>
        </svg>
        {unread > 0 && (
          <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-red-500 rounded-full text-xs text-white flex items-center justify-center font-bold" aria-hidden="true">
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </button>
      {open && (
        <div className="absolute right-0 top-12 w-80 glass rounded-2xl shadow-2xl z-50 animate-slide-up overflow-hidden" role="menu">
          <div className="p-3 border-b border-white/10">
            <p className="text-xs font-semibold text-white">Notifications</p>
          </div>
          <div className="max-h-72 overflow-y-auto">
            {notifications.slice(0, 8).map((n) => (
              <div key={n.id} className="px-4 py-3 border-b border-white/5 hover:bg-white/5 transition-colors" role="menuitem">
                <p className="text-xs text-slate-300">{n.message}</p>
                <p className="text-xs text-slate-600 mt-0.5">{new Date(n.timestamp).toLocaleTimeString()}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

// ─── Main Layout Component ────────────────────────────────────────────────────

interface LayoutProps {
  activePage: NavPage;
  onNavigate: (page: NavPage) => void;
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ activePage, onNavigate, children }) => {
  const { t, locale, dir } = useTranslation();
  const { persona, setPersona, setLocale, activeStadiumId, setActiveStadiumId } = useAppStore();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const visibleNavItems = NAV_ITEMS.filter((item) => !item.staffOnly || persona === 'staff');

  const togglePersona = () => setPersona(persona === 'fan' ? 'staff' : 'fan');

  return (
    <div className="min-h-screen flex" dir={dir} lang={locale}>
      {/* ── Sidebar (desktop) ─────────────────────────────────────────────── */}
      <aside
        className={`hidden lg:flex flex-col w-64 shrink-0 glass-dark border-r border-white/5 p-4 gap-4 ${isRTL(locale) ? 'order-last border-r-0 border-l border-white/5' : ''}`}
        aria-label="Main navigation"
      >
        {/* Logo */}
        <div className="flex items-center gap-3 px-2 py-1">
          <FIFALogo />
          <div>
            <p className="font-display font-bold text-white text-sm leading-none">OmniSphere</p>
            <p className="text-xs text-slate-500 leading-none mt-0.5">FIFA WC 2026</p>
          </div>
        </div>

        {/* Stadium selector */}
        <div>
          <label htmlFor="stadium-select" className="text-xs text-slate-500 px-2 mb-1 block">Stadium</label>
          <select
            id="stadium-select"
            value={activeStadiumId}
            onChange={(e) => setActiveStadiumId(e.target.value)}
            className="select-field text-xs py-2"
            aria-label="Select active stadium"
          >
            {STADIUM_LAYOUTS.map((s) => (
              <option key={s.id} value={s.id}>{s.name} – {s.city}</option>
            ))}
          </select>
        </div>

        {/* Nav items */}
        <nav aria-label="Section navigation" className="flex-1">
          <ul className="space-y-1" role="list">
            {visibleNavItems.map((item) => (
              <li key={item.id}>
                <button
                  className={`w-full text-left ${activePage === item.id ? 'nav-item-active' : 'nav-item'}`}
                  onClick={() => onNavigate(item.id)}
                  aria-current={activePage === item.id ? 'page' : undefined}
                  aria-label={t(item.labelKey)}
                >
                  {item.icon}
                  <span>{t(item.labelKey)}</span>
                </button>
              </li>
            ))}
          </ul>
        </nav>

        {/* Persona Toggle */}
        <div className="glass rounded-xl p-3">
          <p className="text-xs text-slate-500 mb-2">Active Role</p>
          <button
            onClick={togglePersona}
            className={`w-full py-2 px-3 rounded-lg text-sm font-medium transition-all duration-300 ${
              persona === 'staff'
                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30 hover:bg-amber-500/30'
                : 'bg-brand-600/20 text-brand-300 border border-brand-500/30 hover:bg-brand-600/30'
            }`}
            aria-label={`${t('persona.switch')} – currently ${t(`persona.${persona}`)}`}
          >
            <span aria-hidden="true">{persona === 'staff' ? '🎯' : '⚽'}</span>
            {' '}{t(`persona.${persona}`)}
          </button>
        </div>

        {/* Language selector */}
        <div>
          <p className="text-xs text-slate-500 px-2 mb-2">Language</p>
          <div className="flex flex-wrap gap-1.5 px-1" role="group" aria-label="Language selection">
            {LOCALE_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                onClick={() => setLocale(opt.value)}
                className={`text-xs px-2 py-1 rounded-lg font-mono transition-all ${
                  locale === opt.value
                    ? 'bg-brand-600/40 text-brand-300 border border-brand-500/40'
                    : 'text-slate-400 hover:text-white hover:bg-white/10'
                }`}
                aria-label={`Switch language to ${opt.label}`}
                aria-pressed={locale === opt.value}
              >
                {opt.flag} {opt.label}
              </button>
            ))}
          </div>
        </div>
      </aside>

      {/* ── Main content ─────────────────────────────────────────────────── */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top bar */}
        <header className="glass-dark border-b border-white/5 px-4 py-3 flex items-center justify-between shrink-0" role="banner">
          <div className="flex items-center gap-3">
            {/* Mobile hamburger */}
            <button
              className="lg:hidden btn-ghost p-2"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              aria-label="Toggle navigation menu"
              aria-expanded={sidebarOpen}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/>
              </svg>
            </button>
            <div className="lg:hidden flex items-center gap-2">
              <FIFALogo />
              <span className="font-display font-bold text-white text-sm">OmniSphere</span>
            </div>
            {/* Current page title */}
            <h1 className="hidden lg:block text-sm font-semibold text-slate-300">
              {t(NAV_ITEMS.find((n) => n.id === activePage)?.labelKey ?? 'nav.dashboard')}
            </h1>
          </div>

          <div className="flex items-center gap-2">
            {/* Live indicator */}
            <div className="hidden sm:flex items-center gap-1.5 text-xs text-emerald-400 font-medium" aria-label="System status: Live">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse-slow" aria-hidden="true" />
              LIVE
            </div>
            {/* Persona badge */}
            <span className={`hidden sm:inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-full font-medium ${
              persona === 'staff'
                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                : 'bg-brand-600/20 text-brand-300 border border-brand-500/30'
            }`} aria-label={`Current role: ${t(`persona.${persona}`)}`}>
              <span aria-hidden="true">{persona === 'staff' ? '🎯' : '⚽'}</span>
              {t(`persona.${persona}`)}
            </span>
            <NotificationBell />
          </div>
        </header>

        {/* Mobile sidebar overlay */}
        {sidebarOpen && (
          <div
            className="lg:hidden fixed inset-0 z-40 bg-black/60 backdrop-blur-sm"
            onClick={() => setSidebarOpen(false)}
            role="presentation"
          >
            <aside
              className="absolute left-0 top-0 bottom-0 w-72 glass-dark p-4 flex flex-col gap-4"
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-label="Mobile navigation"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <FIFALogo />
                  <span className="font-display font-bold text-white text-sm">OmniSphere</span>
                </div>
                <button onClick={() => setSidebarOpen(false)} className="btn-ghost p-1" aria-label="Close menu">✕</button>
              </div>
              <nav aria-label="Mobile section navigation">
                <ul className="space-y-1" role="list">
                  {visibleNavItems.map((item) => (
                    <li key={item.id}>
                      <button
                        className={`w-full text-left ${activePage === item.id ? 'nav-item-active' : 'nav-item'}`}
                        onClick={() => { onNavigate(item.id); setSidebarOpen(false); }}
                        aria-current={activePage === item.id ? 'page' : undefined}
                      >
                        {item.icon}
                        <span>{t(item.labelKey)}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </nav>
              <button onClick={togglePersona} className="btn-ghost text-sm text-left">
                {t('persona.switch')}: {t(`persona.${persona === 'fan' ? 'staff' : 'fan'}`)}
              </button>
              <div className="flex flex-wrap gap-1.5" role="group" aria-label="Language selection">
                {LOCALE_OPTIONS.map((opt) => (
                  <button key={opt.value} onClick={() => setLocale(opt.value)}
                    className={`text-xs px-2 py-1 rounded-lg font-mono transition-all ${locale === opt.value ? 'bg-brand-600/40 text-brand-300 border border-brand-500/40' : 'text-slate-400 hover:text-white hover:bg-white/10'}`}
                    aria-pressed={locale === opt.value}
                  >
                    {opt.flag} {opt.label}
                  </button>
                ))}
              </div>
            </aside>
          </div>
        )}

        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-4 lg:p-6" id="main-content">
          {children}
        </main>
      </div>
    </div>
  );
};

export type { NavPage };
