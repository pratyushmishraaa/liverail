import { PRIMARY_NAV, MORE_NAV } from './navItems.js';

export function MobileDrawer({ open, activeNav, onNav, onClose }) {
  if (!open) return null;
  const allItems = [...PRIMARY_NAV, ...MORE_NAV];

  return (
    <div className="lg:hidden bg-white border-b border-slate-200 px-4 py-3 space-y-1">
      {allItems.map((item) => (
        <button
          key={item.id}
          onClick={() => { onNav(item.id); onClose(); }}
          className={`w-full text-left px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors ${
            activeNav === item.id ? 'bg-[#1B4332] text-white' : 'text-slate-700 hover:bg-slate-100'
          }`}
        >
          {item.label}
        </button>
      ))}
    </div>
  );
}
