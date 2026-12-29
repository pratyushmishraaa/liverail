export function Sidebar({ activeNav = 'home', onNav }) {
  return (
    <aside className="w-60 h-full bg-[#0f172a] flex flex-col flex-shrink-0 select-none">

      {/* Logo */}
      <div className="flex items-center gap-3 px-5 h-16 border-b border-white/[0.06] flex-shrink-0">
        <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center flex-shrink-0">
          <svg className="w-5 h-5 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
            <rect x="4" y="3" width="16" height="14" rx="2"/>
            <path d="M4 11h16M12 3v8M8 19l-2 3M16 19l2 3M6 19h12"/>
          </svg>
        </div>
        <span className="text-sm font-bold text-white tracking-tight">Train Tracker</span>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-3 space-y-0.5 overflow-y-auto">
        <NavItem id="home"     label="Home"                   active={activeNav} onNav={onNav} icon={<HomeIcon />} />
        <NavItem id="live"     label="Live Train Status"       active={activeNav} onNav={onNav} icon={<LiveIcon />} />
        <NavItem id="pnr"      label="PNR Status"              active={activeNav} onNav={onNav} icon={<PNRIcon />} />
        <NavItem id="schedule" label="Train Schedule"          active={activeNav} onNav={onNav} icon={<ScheduleIcon />} />
        <NavItem id="between"  label="Train Between Stations"  active={activeNav} onNav={onNav} icon={<BetweenIcon />} />
        <NavItem id="station"  label="Station Info"            active={activeNav} onNav={onNav} icon={<StationIcon />} />
        <NavItem id="alerts"   label="Alerts & Updates"        active={activeNav} onNav={onNav} icon={<AlertIcon />} />
        <NavItem id="saved"    label="Saved Trains"            active={activeNav} onNav={onNav} icon={<SavedIcon />} />
        <NavItem id="history"  label="Journey History"         active={activeNav} onNav={onNav} icon={<HistoryIcon />} />
      </nav>

      {/* Promo */}
      <div className="mx-3 mb-4 rounded-xl bg-gradient-to-b from-blue-900/60 to-indigo-900/40 border border-blue-500/20 p-4 text-center flex-shrink-0">
        <div className="text-2xl mb-2">🔔</div>
        <div className="text-xs font-bold text-slate-200 mb-1">Get Real-time Train Alerts</div>
        <p className="text-[11px] text-slate-400 mb-3 leading-relaxed">
          Instant updates on delays, platform changes &amp; arrivals.
        </p>
        <button className="w-full py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold transition-colors">
          Enable Notifications
        </button>
      </div>
    </aside>
  );
}

function NavItem({ id, label, active, onNav, icon }) {
  const isActive = active === id;
  return (
    <button
      onClick={() => onNav?.(id)}
      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium
        transition-all duration-150 text-left
        ${isActive
          ? 'bg-blue-600 text-white'
          : 'text-slate-400 hover:text-slate-200 hover:bg-white/[0.06]'}`}
    >
      <span className={`flex-shrink-0 ${isActive ? 'text-white' : 'text-slate-500'}`}>{icon}</span>
      <span className="truncate">{label}</span>
    </button>
  );
}

/* ── Icons — each is a clean standalone SVG ── */
const ic = (d) => (
  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);

function HomeIcon() {
  return (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
      <path d="M9 22V12h6v10"/>
    </svg>
  );
}
function LiveIcon() {
  return (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round">
      <circle cx="12" cy="12" r="2"/>
      <path d="M16.24 7.76a6 6 0 0 1 0 8.49M7.76 16.24a6 6 0 0 1 0-8.49M19.07 4.93a10 10 0 0 1 0 14.14M4.93 19.07a10 10 0 0 1 0-14.14"/>
    </svg>
  );
}
function PNRIcon() {
  return (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round">
      <path d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 0 0-2 2v3a2 2 0 0 1 0 4v3a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-3a2 2 0 0 1 0-4V7a2 2 0 0 0-2-2H5z"/>
    </svg>
  );
}
function ScheduleIcon() {
  return (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round">
      <rect x="3" y="4" width="18" height="18" rx="2"/>
      <path d="M16 2v4M8 2v4M3 10h18"/>
    </svg>
  );
}
function BetweenIcon() {
  return (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round">
      <path d="M5 12h14"/>
      <path d="m19 12-4-4m4 4-4 4"/>
      <path d="M5 8l-2 4 2 4"/>
    </svg>
  );
}
function StationIcon() {
  return (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round">
      <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z"/>
      <circle cx="12" cy="9" r="2.5"/>
    </svg>
  );
}
function AlertIcon() {
  return (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round">
      <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
      <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
    </svg>
  );
}
function SavedIcon() {
  return (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round">
      <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/>
    </svg>
  );
}
function HistoryIcon() {
  return (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round">
      <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/>
      <path d="M3 3v5h5"/>
      <path d="M12 7v5l4 2"/>
    </svg>
  );
}
