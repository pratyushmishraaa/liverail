import { PRIMARY_NAV } from './navItems.js';

export function MobileBottomNav({ activeNav, onNav }) {
  const items = PRIMARY_NAV.slice(0, 4);

  return (
    <nav className="lg:hidden fixed bottom-0 inset-x-0 bg-white border-t border-slate-200 flex justify-around py-2 z-40">
      {items.map((item) => (
        <button
          key={item.id}
          onClick={() => onNav(item.id)}
          className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
            activeNav === item.id ? 'text-[#1B4332] font-semibold bg-emerald-50' : 'text-slate-500'
          }`}
        >
          {item.label}
        </button>
      ))}
    </nav>
  );
}
