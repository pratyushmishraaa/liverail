export function RouteTimeline({ trainInfo, liveStatus }) {
  if (!trainInfo) return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <span className="text-blue-500">🛤</span>
          <span className="text-sm font-bold text-slate-700">Train Route &amp; Live Progress</span>
        </div>
      </div>
      <div className="flex items-center justify-center py-10 text-sm text-slate-400">
        Select a train to see the route
      </div>
    </div>
  );

  const halts       = (trainInfo.stops ?? []).filter(s => s.isHalt);
  const dist        = liveStatus?.distanceFromOriginKm
                   ?? liveStatus?.currentLocation?.distanceFromOriginKm ?? 0;
  const curCode     = liveStatus?.currentLocation?.stationCode;
  const nextCode    = liveStatus?.nextHalt?.stationCode;

  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2">
          <span className="text-blue-500">🛤</span>
          <span className="text-sm font-bold text-slate-700">Train Route &amp; Live Progress</span>
        </div>
        <button className="text-xs text-blue-600 font-medium hover:text-blue-700 transition-colors">
          View Full Route →
        </button>
      </div>

      {/* Scrollable timeline */}
      <div className="overflow-x-auto pb-2" style={{ scrollbarWidth: 'thin' }}>
        <div className="flex items-start" style={{ minWidth: halts.length * 90 }}>
          {halts.map((halt, i) => {
            const passed   = (halt.distanceFromOriginKm ?? 0) < dist && halt.stationCode !== curCode;
            const isCur    = halt.stationCode === curCode;
            const isNext   = halt.stationCode === nextCode;
            const isLast   = i === halts.length - 1;

            return (
              <div key={halt.stationCode ?? i} className="flex flex-col items-center flex-1 min-w-[70px]">
                {/* Current location tooltip */}
                {isCur && (
                  <div className="mb-1.5 px-2.5 py-1 rounded-full bg-blue-600 text-white text-[10px] font-semibold whitespace-nowrap">
                    Current Location
                  </div>
                )}
                {!isCur && <div className="mb-1.5 h-5" />}

                {/* Dot + line row */}
                <div className="flex items-center w-full">
                  {/* Left connector */}
                  <div className={`flex-1 h-0.5 ${i === 0 ? 'opacity-0' : passed || isCur ? 'bg-green-500' : 'bg-slate-200'}`} />

                  {/* Station dot */}
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 z-10
                    ${isCur   ? 'bg-blue-600 ring-4 ring-blue-100'
                    : passed  ? 'bg-green-500'
                    : isNext  ? 'bg-white border-2 border-blue-400'
                    : 'bg-white border-2 border-slate-200'}`}>
                    {passed && (
                      <svg className="w-3 h-3 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3}>
                        <path d="M5 13l4 4L19 7"/>
                      </svg>
                    )}
                    {isCur && <div className="w-2 h-2 rounded-full bg-white" />}
                  </div>

                  {/* Right connector */}
                  <div className={`flex-1 h-0.5 ${isLast ? 'opacity-0' : passed ? 'bg-green-500' : 'bg-slate-200'}`} />
                </div>

                {/* Label */}
                <div className="mt-2 flex flex-col items-center text-center px-1">
                  <span className={`text-[11px] font-bold leading-tight
                    ${isCur ? 'text-blue-600' : passed ? 'text-slate-600' : 'text-slate-500'}`}>
                    {halt.stationCode}
                  </span>
                  <span className={`text-[10px] leading-tight mt-0.5
                    ${isCur ? 'text-blue-500' : 'text-slate-400'}`}>
                    {halt.stationName.length > 10 ? halt.stationName.slice(0, 10) + '…' : halt.stationName}
                  </span>
                  {halt.arrivalTime && (
                    <span className="text-[9px] text-slate-400 mt-0.5">({halt.arrivalTime})</span>
                  )}
                  {isCur && <span className="text-[10px] text-blue-600 font-semibold mt-0.5">(Now)</span>}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
