export function UpcomingStops({ trainInfo, liveStatus }) {
  if (!trainInfo) return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
      <div className="flex items-center gap-2 mb-4">
        <span className="text-blue-500">🕐</span>
        <span className="text-sm font-bold text-slate-700">Upcoming Stops</span>
      </div>
      <div className="flex items-center justify-center py-8 text-sm text-slate-400">No data</div>
    </div>
  );

  const dist      = liveStatus?.distanceFromOriginKm
                 ?? liveStatus?.currentLocation?.distanceFromOriginKm ?? 0;
  const nextCode  = liveStatus?.nextHalt?.stationCode;
  const halts     = (trainInfo.stops ?? []).filter(s => s.isHalt);

  // Find index of next halt and show next 4
  const nextIdx   = halts.findIndex(h => h.stationCode === nextCode);
  const upcoming  = nextIdx >= 0 ? halts.slice(nextIdx, nextIdx + 4) : halts.filter(h => (h.distanceFromOriginKm ?? 0) > dist).slice(0, 4);

  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
      <div className="flex items-center gap-2 mb-4">
        <span className="text-blue-500">🕐</span>
        <span className="text-sm font-bold text-slate-700">Upcoming Stops</span>
      </div>

      {upcoming.length === 0
        ? <div className="text-sm text-slate-400 text-center py-4">No upcoming stops</div>
        : (
          <div className="space-y-3">
            {upcoming.map((halt, i) => {
              const km = halt.distanceFromOriginKm != null
                ? Math.max(0, halt.distanceFromOriginKm - dist).toFixed(0) : null;
              const isNext = halt.stationCode === nextCode;

              return (
                <div key={halt.stationCode ?? i} className="flex items-center gap-3">
                  {/* Dot + line */}
                  <div className="flex flex-col items-center flex-shrink-0">
                    <div className={`w-2.5 h-2.5 rounded-full ${isNext ? 'bg-blue-500' : 'bg-slate-300'}`} />
                    {i < upcoming.length - 1 && <div className="w-px h-5 bg-slate-200 mt-1" />}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono text-[11px] font-bold text-slate-600">{halt.stationCode}</span>
                      <span className="text-xs text-slate-700 truncate font-medium">{halt.stationName}</span>
                    </div>
                    {halt.arrivalTime && (
                      <div className="text-[11px] text-slate-400 mt-0.5">ETA: {halt.arrivalTime}</div>
                    )}
                  </div>

                  {km != null && (
                    <span className="text-xs text-slate-400 font-mono flex-shrink-0">~ {km} km</span>
                  )}
                </div>
              );
            })}
          </div>
        )
      }
    </div>
  );
}
