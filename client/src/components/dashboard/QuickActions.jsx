const CARDS = [
  { icon: '🎫', color: 'bg-purple-50 text-purple-600', title: 'Check PNR Status',        sub: 'View booking details' },
  { icon: '📡', color: 'bg-blue-50 text-blue-600',    title: 'Live Train Status',         sub: 'Real-time running info' },
  { icon: '📅', color: 'bg-green-50 text-green-600',  title: 'Train Schedule',            sub: 'Route, timing & stops' },
  { icon: '↔️', color: 'bg-orange-50 text-orange-600',title: 'Trains Between Stations',   sub: 'Find available trains' },
];

export function QuickActions({ onLiveTrainStatus }) {
  return (
    <div className="grid grid-cols-4 gap-4 mb-5">
      {CARDS.map((c, i) => (
        <button key={i}
          onClick={i === 1 ? onLiveTrainStatus : undefined}
          className="flex items-center gap-3 p-4 bg-white rounded-xl border border-slate-100
            shadow-sm hover:shadow-md hover:border-blue-200 transition-all text-left group">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-xl flex-shrink-0 ${c.color}`}>
            {c.icon}
          </div>
          <div className="min-w-0">
            <div className="text-sm font-semibold text-slate-700 leading-tight truncate">{c.title}</div>
            <div className="text-[11px] text-slate-400 mt-0.5">{c.sub}</div>
          </div>
        </button>
      ))}
    </div>
  );
}
