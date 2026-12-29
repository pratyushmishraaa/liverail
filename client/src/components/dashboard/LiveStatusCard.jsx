export function LiveStatusCard({ trainInfo, liveStatus, loading }) {
  if (loading) return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 flex items-center justify-center h-48">
      <div className="flex flex-col items-center gap-3">
        <div className="w-6 h-6 rounded-full border-2 border-blue-500/20 border-t-blue-500 animate-spin" />
        <span className="text-sm text-slate-400">Loading train data…</span>
      </div>
    </div>
  );

  if (!trainInfo) return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
      <div className="flex items-center gap-2 mb-4">
        <span className="text-sm font-bold text-slate-700">Live Train Status</span>
      </div>
      <div className="flex flex-col items-center justify-center py-8 text-center">
        <div className="text-3xl mb-3 opacity-30">🚆</div>
        <div className="text-sm text-slate-400">Search for a train to see live status</div>
      </div>
    </div>
  );

  const loc    = liveStatus?.currentLocation;
  const speed  = Math.round(loc?.speedKmh ?? 0);
  const delay  = liveStatus?.delayMinutes ?? 0;
  const next   = liveStatus?.nextHalt;
  const status = liveStatus?.status;
  const isLive = liveStatus?.isLive;

  const statusLabel = status === 'running' && delay === 0 ? 'Running on Time'
    : status === 'running' && delay > 0 ? `Running ${delay} min Late`
    : status === 'running' && delay < 0 ? `Running ${Math.abs(delay)} min Early`
    : status === 'not-started' ? 'Not Started Yet'
    : status === 'completed'   ? 'Journey Completed'
    : 'Status Unknown';

  const statusColor = delay === 0 && status === 'running' ? 'text-green-500'
    : delay > 0 ? 'text-amber-500' : 'text-blue-500';

  // Compute ETA for next halt
  const etaStr = (() => {
    if (!next?.stationCode || !trainInfo?.stops) return null;
    const stop = trainInfo.stops.find(s => s.stationCode === next.stationCode);
    return stop?.arrivalTime ?? null;
  })();

  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <span className="text-sm font-bold text-slate-700">Live Train Status</span>
        <span className={`flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full
          ${isLive && status === 'running'
            ? 'bg-green-50 text-green-600'
            : 'bg-slate-100 text-slate-500'}`}>
          <span className={`w-1.5 h-1.5 rounded-full ${isLive && status === 'running' ? 'bg-green-500' : 'bg-slate-400'}`}
            style={isLive && status === 'running' ? { animation: 'pulse2 2s ease-in-out infinite' } : {}} />
          {isLive && status === 'running' ? 'Running' : status ?? 'Unknown'}
        </span>
      </div>

      {/* Train identity */}
      <div className="flex items-start gap-3 mb-4 pb-4 border-b border-slate-100">
        <span className="font-mono text-xs font-bold text-white bg-blue-600 px-2.5 py-1 rounded-lg flex-shrink-0">
          {trainInfo.number}
        </span>
        <div>
          <div className="text-sm font-semibold text-slate-800 leading-tight">{trainInfo.name}</div>
          <div className="text-xs text-slate-400 mt-0.5">{trainInfo.fromStation} → {trainInfo.toStation}</div>
        </div>
      </div>

      {/* Status */}
      <div className="mb-4">
        <div className="text-[11px] text-slate-400 font-medium uppercase tracking-wide mb-1">Current Status</div>
        <div className={`text-sm font-bold ${statusColor}`}>{statusLabel}</div>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 gap-3">
        <div className="flex items-start gap-2 p-3 bg-slate-50 rounded-xl">
          <span className="text-slate-400 mt-0.5">📍</span>
          <div>
            <div className="text-[10px] text-slate-400 uppercase tracking-wide">Current Location</div>
            <div className="text-xs font-semibold text-slate-700 mt-0.5">
              {loc?.stationName ? `${loc.stationName} (${loc.stationCode})` : '—'}
            </div>
          </div>
        </div>
        <div className="flex items-start gap-2 p-3 bg-slate-50 rounded-xl">
          <span className="text-slate-400 mt-0.5">⚡</span>
          <div>
            <div className="text-[10px] text-slate-400 uppercase tracking-wide">Speed</div>
            <div className="text-xs font-semibold text-slate-700 mt-0.5">{speed} km/h</div>
          </div>
        </div>
        <div className="flex items-start gap-2 p-3 bg-slate-50 rounded-xl">
          <span className="text-slate-400 mt-0.5">🚉</span>
          <div>
            <div className="text-[10px] text-slate-400 uppercase tracking-wide">Next Stop</div>
            <div className="text-xs font-semibold text-slate-700 mt-0.5">
              {next ? `${next.stationName} (${next.stationCode})` : '—'}
            </div>
          </div>
        </div>
        <div className="flex items-start gap-2 p-3 bg-slate-50 rounded-xl">
          <span className="text-slate-400 mt-0.5">🕐</span>
          <div>
            <div className="text-[10px] text-slate-400 uppercase tracking-wide">ETA</div>
            <div className="text-xs font-semibold text-slate-700 mt-0.5">{etaStr ?? '—'}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
