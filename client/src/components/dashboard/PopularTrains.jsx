const POPULAR = [
  { number: '12301', name: 'Howrah Rajdhani', route: 'NDLS → HWH' },
  { number: '12951', name: 'Mumbai Rajdhani', route: 'MMCT → NDLS' },
  { number: '12002', name: 'Bhopal Shatabdi', route: 'NDLS → RKMP' },
  { number: '22436', name: 'Vande Bharat Exp', route: 'NDLS → BSB' },
];

export function PopularTrains({ onSelectTrain }) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-5 animate-fade-up">
      <h3 className="font-heading text-sm font-semibold text-slate-800 mb-3">Popular Trains — Click to Track Live</h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {POPULAR.map((t) => (
          <button key={t.number} onClick={() => onSelectTrain?.(t.number)}
            className="p-3.5 rounded-xl border border-slate-200 hover:border-[#003B73] hover:bg-blue-50/40 text-left transition-all cursor-pointer">
            <span className="tabular-nums text-xs font-semibold text-[#003B73] bg-blue-50 px-2 py-0.5 rounded">{t.number}</span>
            <div className="text-sm font-semibold text-slate-800 mt-2 truncate">{t.name}</div>
            <div className="text-xs text-slate-500 mt-0.5">{t.route}</div>
          </button>
        ))}
      </div>
    </div>
  );
}
