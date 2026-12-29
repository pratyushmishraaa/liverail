import { SEARCH_TABS } from './searchTabs.js';

export function SearchTabBar({ activeTab, onTab }) {
  return (
    <div className="flex flex-wrap gap-1.5 border-b border-white/15 pb-3 mb-4">
      {SEARCH_TABS.map((t) => (
        <button
          key={t.id}
          onClick={() => onTab(t.id)}
          className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
            activeTab === t.id
              ? 'bg-white text-[#0F2942] shadow-sm'
              : 'text-slate-200/80 hover:text-white hover:bg-white/10'
          }`}
        >
          {t.label}
        </button>
      ))}
    </div>
  );
}
