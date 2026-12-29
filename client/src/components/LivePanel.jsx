function timeSince(isoStr) {
  if (!isoStr) return null;
  const s = Math.floor((Date.now() - new Date(isoStr).getTime()) / 1000);
  if (s < 60)   return `${s}s ago`;
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  return `${Math.floor(s / 3600)}h ago`;
}

export function LivePanel({ trainInfo, liveStatus }) {
  if (!trainInfo) return null;

  const loc       = liveStatus?.currentLocation;
  const speed     = Math.round(loc?.speedKmh ?? 0);
  const delay     = liveStatus?.delayMinutes;
  const dist      = liveStatus?.distanceFromOriginKm ?? loc?.distanceFromOriginKm ?? 0;
  const totalKm   = trainInfo?.totalDistanceKm ?? 1;
  const pct       = Math.min(100, (dist / totalKm) * 100);
  const remaining = Math.max(0, totalKm - dist).toFixed(0);
  const isLive    = liveStatus?.isLive;
  const mode      = liveStatus?.trackingMode;
  const status    = liveStatus?.status;
  const nextHalt  = liveStatus?.nextHalt;
  const kmToNext  = nextHalt?.distance != null
    ? Math.max(0, nextHalt.distance - dist).toFixed(0) : null;
  const nextPlatform = trainInfo.stops?.find(s => s.stationCode === nextHalt?.stationCode)?.platform;

  const isRunning = status === 'running';
  const statusLabel = status === 'not-started' ? 'Not started'
    : status === 'completed'    ? 'Completed'
    : isLive && mode === 'real-time' ? 'Live GPS'
    : isLive ? 'Live' : 'Estimated';

  const statusCls = (!isLive || !isRunning) ? 'text-slate-500'
    : mode === 'real-time' ? 'text-emerald-400' : 'text-amber-400';
  const dotCls = (!isLive || !isRunning) ? 'bg-slate-500'
    : 'bg-emerald-400';

  return (
    <div
      className="absolute left-4 z-40 w-44 rounded-xl overflow-hidden
        bg-slate-900/90 backdrop-blur-xl border border-white/[0.08]
        shadow-[0_4px_24px_rgba(0,0,0,0.5)]"
      style={{ top: 72, animation: 'fadeUp .3s ease' }}
    >
      {/* Speed — compact */}
      <div className="px-4 py-3 border-b border-white/[0.07] flex items-baseline gap-1">
        <span className="text-3xl font-bold text-white font-mono leading-none">{speed}</span>
        <span className="text-xs text-slate-500">km/h</span>
        <div className="ml-auto flex items-center gap-1">
          <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${dotCls}`}
            style={isRunning && isLive ? { animation: 'glow 2s ease-in-out infinite' } : {}} />
          <span className={`text-[10px] font-medium ${statusCls}`}>{statusLabel}</span>
        </div>
      </div>

      {/* Progress bar */}
      <div className="px-4 py-2 border-b border-white/[0.07]">
        <div className="flex justify-between mb-1">
          <span className="text-[9px] text-slate-600 font-mono">{dist.toFixed(0)} km</span>
          <span className="text-[9px] text-blue-400 font-mono">{pct.toFixed(0)}%</span>
        </div>
        <div className="h-1 bg-slate-800 rounded-full overflow-hidden">
          <div className="h-full bg-gradient-to-r from-blue-500 to-cyan-400 rounded-full"
            style={{ width: `${pct}%`, transition: 'width .6s ease' }} />
        </div>
      </div>

      {/* Stats — tight rows */}
      <div className="px-4 py-2 space-y-1.5">
        <Row label="Delay"
          value={delay == null ? '—' : delay === 0 ? 'On time'
            : delay > 0 ? `+${delay}m` : `${Math.abs(delay)}m early`}
          cls={delay == null ? '' : delay === 0 ? 'text-emerald-400'
            : delay > 0 ? 'text-amber-400' : 'text-cyan-400'}
        />
        <Row label="Left"     value={`${remaining} km`} />
        <Row label="Next"     value={nextHalt?.stationName ?? '—'} cls="text-cyan-300" />
        {kmToNext  && <Row label="In"   value={`${kmToNext} km`} />}
        {nextPlatform && <Row label="Pf" value={nextPlatform} />}
      </div>

      {liveStatus?.lastUpdatedAt && (
        <div className="px-4 py-1.5 border-t border-white/[0.05] text-[9px] text-slate-700">
          {timeSince(liveStatus.lastUpdatedAt)}
          {liveStatus.fromCache && ' · cached'}
        </div>
      )}
    </div>
  );
}

function Row({ label, value, cls = 'text-slate-300' }) {
  return (
    <div className="flex justify-between items-center gap-1">
      <span className="text-[10px] text-slate-600 shrink-0">{label}</span>
      <span className={`text-[10px] font-mono truncate text-right ${cls}`}>{value}</span>
    </div>
  );
}
