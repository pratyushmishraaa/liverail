const CARDS = [
  { id: 'live', icon: '📡', color: 'bg-blue-50 text-[#003B73]', title: 'Live Train Status', sub: 'Real-time running info' },
  { id: 'pnr', icon: '🎫', color: 'bg-purple-50 text-purple-600', title: 'Check PNR Status', sub: 'View booking details' },
  { id: 'between', icon: '↔️', color: 'bg-orange-50 text-[#FB792B]', title: 'Trains Between Stations', sub: 'Find available trains' },
  { id: 'schedule', icon: '📅', color: 'bg-emerald-50 text-emerald-700', title: 'Train Schedule', sub: 'Route, timing & stops' },
];

export function QuickActions({ onAction, onLiveTrainStatus }) {
  const handle = (id) => (onAction ? onAction(id) : id === 'live' && onLiveTrainStatus?.());

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 mb-5">
      {CARDS.map((c) => (
        <button key={c.id} onClick={() => handle(c.id)}
          className="flex items-center gap-3 p-4 bg-white rounded-xl border border-slate-200/80 shadow-sm hover:shadow-md hover:border-emerald-200 transition-all text-left cursor-pointer">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-xl flex-shrink-0 ${c.color}`}>
            {c.icon}
          </div>
          <div className="min-w-0">
            <div className="text-sm font-semibold text-slate-800 leading-tight truncate">{c.title}</div>
            <div className="text-xs text-slate-400 mt-0.5">{c.sub}</div>
          </div>
        </button>
      ))}
    </div>
  );
}
