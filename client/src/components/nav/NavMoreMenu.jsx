import { useState } from 'react';
import { MORE_NAV } from './navItems.js';

export function NavMoreMenu({ activeNav, onNav }) {
  const [open, setOpen] = useState(false);
  const isMoreActive = MORE_NAV.some((item) => item.id === activeNav);

  return (
    <div className="relative hidden lg:block">
      <button
        onClick={() => setOpen(!open)}
        className={`px-3.5 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer flex items-center gap-1 ${
          isMoreActive ? 'bg-[#1B4332] text-white' : 'text-slate-600 hover:bg-slate-100'
        }`}
      >
        More <span className="text-xs">▾</span>
      </button>
      {open && (
        <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl border border-slate-200 shadow-lg py-1.5 z-50">
          {MORE_NAV.map((item) => (
            <button
              key={item.id}
              onClick={() => { onNav(item.id); setOpen(false); }}
              className={`w-full text-left px-4 py-2 text-sm transition-colors cursor-pointer ${
                activeNav === item.id ? 'bg-emerald-50 text-[#1B4332] font-semibold' : 'text-slate-700 hover:bg-slate-50'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
