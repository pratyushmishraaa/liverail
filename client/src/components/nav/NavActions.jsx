import { useState } from 'react';

export function NavActions({ onToggleMobile, onAlerts, onNav }) {
  const [profileOpen, setProfileOpen] = useState(false);

  return (
    <div className="relative flex items-center gap-2.5">
      <button onClick={onAlerts} aria-label="Alerts"
        className="relative w-9 h-9 rounded-full border border-slate-200 flex items-center justify-center hover:bg-slate-50 transition-colors cursor-pointer">
        <span className="text-slate-600 text-sm">🔔</span>
        <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#F97316]" />
      </button>
      <button onClick={() => setProfileOpen(!profileOpen)} aria-label="Profile"
        className="w-9 h-9 rounded-full bg-[#0F2942] hover:bg-[#1E4D40] flex items-center justify-center text-white text-sm font-semibold transition-colors cursor-pointer">
        P
      </button>
      {profileOpen && (
        <div className="absolute right-0 top-12 w-48 bg-white rounded-xl border border-slate-200 shadow-lg py-1.5 z-50">
          <div className="px-4 py-2 border-b border-slate-100 text-xs font-semibold text-slate-800">Pratyush</div>
          <button onClick={() => { onNav?.('saved'); setProfileOpen(false); }} className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 cursor-pointer">Saved Trains</button>
          <button onClick={() => { onNav?.('history'); setProfileOpen(false); }} className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 cursor-pointer">Journey History</button>
        </div>
      )}
      <button onClick={onToggleMobile} aria-label="Menu"
        className="lg:hidden w-9 h-9 rounded-lg border border-slate-200 flex items-center justify-center text-slate-700 hover:bg-slate-50 cursor-pointer">
        ☰
      </button>
    </div>
  );
}
