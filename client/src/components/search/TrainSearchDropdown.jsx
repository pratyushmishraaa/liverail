export function TrainSearchDropdown({ results, loading, query, onPick }) {
  if (!loading && results.length === 0 && query.length >= 2) {
    return (
      <div className="absolute top-full left-0 right-0 mt-1.5 py-4 text-center text-sm text-slate-500 bg-white rounded-xl border border-slate-200 shadow-xl z-50">
        No trains found
      </div>
    );
  }
  if (results.length === 0) return null;

  return (
    <div className="absolute top-full left-0 right-0 mt-1.5 bg-white rounded-xl border border-slate-200 shadow-2xl z-50 overflow-hidden">
      {results.slice(0, 6).map((t, i) => (
        <button key={t.number ?? i} onClick={() => onPick(t)}
          className="flex items-center gap-3 w-full px-4 py-2.5 text-left hover:bg-emerald-50 border-b border-slate-100 last:border-0 transition-colors cursor-pointer">
          <span className="tabular-nums text-xs font-semibold text-[#1B4332] bg-emerald-50 px-2 py-0.5 rounded">{t.number}</span>
          <div className="flex-1 min-w-0">
            <div className="text-sm text-slate-800 font-medium truncate">{t.name}</div>
            <div className="text-xs text-slate-400 truncate">{t.sourceName ?? t.source} → {t.destName ?? t.dest}</div>
          </div>
        </button>
      ))}
    </div>
  );
}
