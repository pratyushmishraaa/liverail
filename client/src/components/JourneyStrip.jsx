import { useEffect, useRef } from 'react';

const STATION_WIDTH = 96;   // px gap between each halt station
const TRACK_Y       = 38;   // px from top of scroll area to track line

export function JourneyStrip({ trainInfo, liveStatus }) {
  const halts    = (trainInfo?.stops ?? []).filter(s => s.isHalt);
  const dist     = liveStatus?.distanceFromOriginKm
                ?? liveStatus?.currentLocation?.distanceFromOriginKm ?? 0;
  const totalKm  = trainInfo?.totalDistanceKm
                ?? halts[halts.length - 1]?.distanceFromOriginKm ?? 1;
  const nextCode = liveStatus?.nextHalt?.stationCode;
  const curCode  = liveStatus?.currentLocation?.stationCode;
  const isLive   = liveStatus?.isLive;
  const status   = liveStatus?.status;
  const delay    = liveStatus?.delayMinutes ?? 0;
  const speed    = Math.round(liveStatus?.currentLocation?.speedKmh ?? 0);

  // Total pixel width of the timeline
  const totalWidth = (halts.length - 1) * STATION_WIDTH;

  // Train's pixel position along the timeline
  const trainPx = Math.min(1, dist / totalKm) * totalWidth;

  const scrollRef = useRef();

  // Auto-scroll to keep train marker visible and centred
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollTo({ left: trainPx - el.clientWidth / 2 + 48, behavior: 'smooth' });
  }, [trainPx]);

  if (!halts.length) return null;

  return (
    <div className="absolute bottom-0 left-0 right-0 z-50
      border-t border-white/[0.07] bg-[#060d1a]/95 backdrop-blur-2xl"
      style={{ animation: 'fadeUp .4s ease' }}>

      {/* ── Top bar: name + badges ── */}
      <div className="flex items-center gap-2 px-5 pt-2.5 pb-1 border-b border-white/[0.05]">
        {/* Train number + name — left, truncated */}
        <span className="font-mono text-[10px] text-blue-400 bg-blue-500/10
          px-2 py-0.5 rounded shrink-0">{trainInfo?.number}</span>
        <span className="text-xs font-semibold text-slate-200 truncate max-w-[200px]">
          {trainInfo?.name}
        </span>
        <span className="text-[10px] text-slate-600 truncate hidden sm:block">
          {trainInfo?.fromStation} → {trainInfo?.toStation}
        </span>

        {/* Badges — pushed to right */}
        <div className="ml-auto flex items-center gap-2 shrink-0">
          {/* Status */}
          <span className={`inline-flex items-center gap-1.5 text-[10px] font-mono
            px-2 py-0.5 rounded-full border
            ${isLive && status === 'running'
              ? 'text-emerald-400 border-emerald-500/25 bg-emerald-500/8'
              : status === 'not-started' || status === 'completed'
              ? 'text-slate-500 border-slate-700/50 bg-slate-800/40'
              : 'text-amber-400 border-amber-500/25 bg-amber-500/8'}`}>
            {isLive && status === 'running' && (
              <span className="w-1 h-1 rounded-full bg-emerald-400 shrink-0"
                style={{ animation: 'glow 1.5s ease-in-out infinite' }} />
            )}
            {status === 'running' && isLive ? 'LIVE'
              : status === 'not-started' ? 'NOT STARTED'
              : status === 'completed'   ? 'DONE'
              : 'EST.'}
          </span>

          {delay !== 0 && (
            <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full border
              ${delay > 0
                ? 'text-amber-400 border-amber-500/25 bg-amber-500/8'
                : 'text-emerald-400 border-emerald-500/25 bg-emerald-500/8'}`}>
              {delay > 0 ? `+${delay}m` : `-${Math.abs(delay)}m`}
            </span>
          )}

          {speed > 0 && (
            <span className="text-[10px] font-mono text-cyan-400
              border border-cyan-500/20 bg-cyan-500/8 px-2 py-0.5 rounded-full">
              {speed} km/h
            </span>
          )}
        </div>
      </div>

      {/* ── Timeline scroll area ── */}
      <div
        ref={scrollRef}
        className="overflow-x-auto overflow-y-hidden"
        style={{ height: 100, scrollbarWidth: 'none', WebkitOverflowScrolling: 'touch' }}
      >
        {/* Inner container: fixed pixel width so stations don't collapse */}
        <div className="relative" style={{ width: totalWidth + 96, height: 100, minWidth: '100%' }}>

          {/* Track background line */}
          <div className="absolute rounded-full bg-slate-800"
            style={{ top: TRACK_Y, left: 48, right: 48, height: 2 }} />

          {/* Progress fill */}
          <div className="absolute rounded-full"
            style={{
              top: TRACK_Y, left: 48, height: 2,
              width: Math.max(0, trainPx),
              background: 'linear-gradient(90deg,#3b82f6,#06b6d4)',
              boxShadow: '0 0 8px #06b6d4',
              transition: 'width .6s ease',
            }} />

          {/* Station nodes */}
          {halts.map((halt, i) => {
            const px       = 48 + i * STATION_WIDTH;
            const passed   = (halt.distanceFromOriginKm ?? 0) < dist;
            const isCur    = halt.stationCode === curCode;
            const isNext   = halt.stationCode === nextCode;
            const isOrigin = i === 0;
            const isDest   = i === halts.length - 1;
            const kmAway   = halt.distanceFromOriginKm != null
              ? Math.max(0, halt.distanceFromOriginKm - dist).toFixed(0) : null;

            const dotSize = (isCur || isOrigin || isDest) ? 12
              : isNext ? 10 : 7;
            const dotColor = isCur   ? '#10b981'
              : isNext ? '#06b6d4'
              : passed ? '#1e3a5f'
              : (isOrigin || isDest) ? '#3b82f6' : '#1e3a5f';

            const nameCls = isCur  ? 'text-emerald-400'
              : isNext ? 'text-cyan-400'
              : passed ? 'text-slate-700'
              : 'text-slate-500';

            const codeCls = isCur  ? 'text-emerald-400'
              : isNext ? 'text-cyan-300'
              : passed ? 'text-slate-700'
              : 'text-slate-500';

            return (
              <div key={halt.stationCode ?? i}
                className="absolute flex flex-col items-center"
                style={{ left: px, top: 0, width: 0 }}>

                {/* Dot on track */}
                <div className="rounded-full absolute"
                  style={{
                    width: dotSize, height: dotSize,
                    background: dotColor,
                    top: TRACK_Y - dotSize / 2,
                    left: -dotSize / 2,
                    boxShadow: (isCur || isNext) ? `0 0 8px ${dotColor}` : 'none',
                    transition: 'all .3s',
                    zIndex: 2,
                  }} />

                {/* Label below track */}
                <div className="absolute flex flex-col items-center"
                  style={{ top: TRACK_Y + 10, left: -40, width: 80 }}>
                  <span className={`text-[9px] font-mono font-semibold leading-tight ${codeCls}`}>
                    {halt.stationCode}
                  </span>
                  <span className={`text-[8px] text-center leading-tight mt-0.5 ${nameCls}`}
                    style={{ maxWidth: 78 }}>
                    {halt.stationName}
                  </span>
                  {halt.arrivalTime && !passed && (
                    <span className="text-[8px] text-slate-700 font-mono mt-0.5">
                      {halt.arrivalTime}
                    </span>
                  )}
                  {!passed && kmAway !== null && parseInt(kmAway) < 500 && (
                    <span className={`text-[8px] font-mono mt-0.5
                      ${isNext ? 'text-cyan-600' : 'text-slate-700'}`}>
                      {kmAway} km
                    </span>
                  )}
                  {passed && !isCur && (
                    <span className="text-[8px] text-slate-800 mt-0.5">✓</span>
                  )}
                </div>
              </div>
            );
          })}

          {/* Train emoji marker */}
          <div
            className="absolute flex flex-col items-center pointer-events-none"
            style={{
              left: 48 + trainPx,
              top: 4,
              transform: 'translateX(-50%)',
              transition: 'left .8s cubic-bezier(.4,0,.2,1)',
              zIndex: 10,
            }}>
            <span style={{
              fontSize: 18,
              lineHeight: 1,
              filter: 'drop-shadow(0 0 6px #06b6d4)',
              animation: 'trainRun 1.5s ease-in-out infinite',
            }}>🚆</span>
            {/* Stem down to track */}
            <div style={{
              width: 1,
              height: TRACK_Y - 22,
              background: 'linear-gradient(to bottom, rgba(6,182,212,0.5), transparent)',
              marginTop: 2,
            }} />
          </div>
        </div>
      </div>

      {/* ── Location footer ── */}
      <div className="flex items-center gap-2 px-5 py-1.5 border-t border-white/[0.05]">
        <span className="w-1 h-1 rounded-full bg-emerald-400 shrink-0" />
        <span className="text-[10px] text-slate-500 truncate">
          {liveStatus?.currentLocation?.stationName
            ? `${liveStatus.currentLocation.stationName} · ${
                (liveStatus.currentLocation.status ?? '').replace(/-/g, ' ')}`
            : status === 'not-started'
              ? `Departs ${halts[0]?.departureTime ?? ''} from ${halts[0]?.stationName ?? ''}`
            : status === 'completed'
              ? `Completed at ${halts[halts.length - 1]?.stationName ?? ''}`
            : 'En route'}
        </span>
        {liveStatus?.nextHalt && (
          <span className="text-[10px] text-slate-600 shrink-0">
            · Next:&nbsp;
            <span className="text-cyan-500">{liveStatus.nextHalt.stationName}</span>
            {liveStatus.nextHalt.distance != null
              ? ` in ${Math.max(0, liveStatus.nextHalt.distance - dist).toFixed(0)} km`
              : ''}
          </span>
        )}
      </div>
    </div>
  );
}
