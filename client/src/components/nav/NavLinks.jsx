import { PRIMARY_NAV } from './navItems.js';

export function NavLinks({ activeNav, onNav }) {
  return (
    <nav className="hidden lg:flex items-center gap-1">
      {PRIMARY_NAV.map((item) => (
        <button
          key={item.id}
          onClick={() => onNav(item.id)}
          className={`px-3.5 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
            activeNav === item.id
              ? 'bg-[#0F2942] text-white'
              : 'text-slate-600 hover:text-[#0F2942] hover:bg-slate-100'
          }`}
        >
          {item.label}
        </button>
      ))}
    </nav>
  );
}
