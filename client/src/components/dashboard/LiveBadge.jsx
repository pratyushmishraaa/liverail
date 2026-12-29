export function LiveBadge({ isLive, delay = 0, status }) {
  const isOnTime = status === 'running' && delay === 0;
  const label = status === 'running' && delay > 0 ? `+${delay}m Late`
    : isOnTime ? 'On Time'
    : status === 'completed' ? 'Completed' : 'Scheduled';

  const tone = delay > 0 ? 'bg-amber-50 text-amber-700 border-amber-200'
    : isOnTime ? 'bg-emerald-50 text-[#1B4332] border-emerald-200'
    : 'bg-slate-100 text-slate-600 border-slate-200';

  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border tabular-nums ${tone}`}>
      {isLive && <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />}
      {label}
    </span>
  );
}
