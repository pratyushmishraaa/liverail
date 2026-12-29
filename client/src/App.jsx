import { useState } from 'react';
import { Sidebar }          from './components/dashboard/Sidebar.jsx';
import { HeroBanner }       from './components/dashboard/HeroBanner.jsx';
import { QuickActions }     from './components/dashboard/QuickActions.jsx';
import { LiveStatusCard }   from './components/dashboard/LiveStatusCard.jsx';
import { RouteTimeline }    from './components/dashboard/RouteTimeline.jsx';
import { LiveLocationMap }  from './components/dashboard/LiveLocationMap.jsx';
import { UpcomingStops }    from './components/dashboard/UpcomingStops.jsx';
import { CoachComposition } from './components/dashboard/CoachComposition.jsx';
import { useTrainData }     from './hooks/useTrainData.js';

export default function App() {
  const [activeNav,       setActiveNav]       = useState('home');
  const [selectedTrain,   setSelectedTrain]   = useState(null);
  const [followTrain,     setFollowTrain]     = useState(true);
  const [paused,          setPaused]          = useState(false);
  const [speedMultiplier, setSpeedMultiplier] = useState(1);

  const { trainInfo, liveStatus, loading, error } = useTrainData(selectedTrain);

  function handleSelectTrain(number) {
    setSelectedTrain(number);
    setActiveNav('live');
    setFollowTrain(true);
    setPaused(false);
  }

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good Morning' : hour < 17 ? 'Good Afternoon' : 'Good Evening';

  return (
    <div className="flex w-screen h-screen overflow-hidden bg-slate-50">

      {/* ── Sidebar ──────────────────────────────────────────── */}
      <Sidebar activeNav={activeNav} onNav={setActiveNav} />

      {/* ── Main area ────────────────────────────────────────── */}
      <div className="flex-1 flex flex-col overflow-hidden">

        {/* Top bar */}
        <header className="h-16 flex items-center justify-between px-6 bg-white border-b border-slate-200 flex-shrink-0">
          <div>
            <div className="text-base font-bold text-slate-800">
              {greeting}, Pratyush 👋
            </div>
            <div className="text-xs text-slate-400 mt-0.5">
              Track trains, check PNR, schedules and more — all in one place.
            </div>
          </div>
          <div className="flex items-center gap-3">
            {/* Notification bell */}
            <button className="relative w-9 h-9 rounded-full border border-slate-200 flex items-center justify-center hover:bg-slate-50 transition-colors">
              <svg className="w-4 h-4 text-slate-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75}>
                <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
                <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
              </svg>
              <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-red-500" />
            </button>
            {/* Avatar */}
            <div className="w-9 h-9 rounded-full bg-blue-600 flex items-center justify-center text-white text-sm font-bold">
              P
            </div>
          </div>
        </header>

        {/* Scrollable content */}
        <main className="flex-1 overflow-y-auto px-6 py-5">

          {/* Hero search banner */}
          <HeroBanner onSelectTrain={handleSelectTrain} selectedTrain={selectedTrain} />

          {/* Quick actions */}
          <QuickActions onLiveTrainStatus={() => setActiveNav('live')} />

          {/* Error */}
          {error && (
            <div className="mb-5 px-4 py-3 rounded-xl bg-red-50 border border-red-200 text-sm text-red-600">
              ⚠ {error}
            </div>
          )}

          {/* Main dashboard grid */}
          <div className="grid grid-cols-5 gap-4 mb-4">
            {/* Left col: Live Status (2 cols) */}
            <div className="col-span-2">
              <LiveStatusCard
                trainInfo={trainInfo}
                liveStatus={liveStatus}
                loading={loading}
              />
            </div>

            {/* Right col: Route timeline (3 cols) */}
            <div className="col-span-3">
              <RouteTimeline trainInfo={trainInfo} liveStatus={liveStatus} />
            </div>
          </div>

          {/* Bottom row */}
          <div className="grid grid-cols-5 gap-4 mb-6">
            {/* Live 3D map (2 cols) */}
            <div className="col-span-2">
              <LiveLocationMap
                trainInfo={trainInfo}
                liveStatus={liveStatus}
                followTrain={followTrain}
                paused={paused}
                speedMultiplier={speedMultiplier}
              />
            </div>

            {/* Upcoming stops (2 cols) */}
            <div className="col-span-2">
              <UpcomingStops trainInfo={trainInfo} liveStatus={liveStatus} />
            </div>

            {/* Coach composition (1 col) */}
            <div className="col-span-1">
              <CoachComposition trainInfo={trainInfo} />
            </div>
          </div>

          {/* 3D map controls — only shown when train is loaded */}
          {trainInfo && (
            <div className="flex items-center gap-3 pb-2">
              <span className="text-xs text-slate-500 font-medium">3D View:</span>
              <button
                onClick={() => setFollowTrain(f => !f)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-all
                  ${followTrain
                    ? 'bg-blue-50 text-blue-600 border-blue-200'
                    : 'bg-white text-slate-500 border-slate-200 hover:border-slate-300'}`}>
                📷 {followTrain ? 'Following Train' : 'Follow Train'}
              </button>
              <button
                onClick={() => setPaused(p => !p)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-all
                  ${paused
                    ? 'bg-amber-50 text-amber-600 border-amber-200'
                    : 'bg-white text-slate-500 border-slate-200 hover:border-slate-300'}`}>
                {paused ? '▶ Resume' : '⏸ Pause'}
              </button>
              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-400">Sim speed</span>
                <input type="range" min={1} max={100} step={1}
                  value={speedMultiplier}
                  onChange={e => setSpeedMultiplier(Number(e.target.value))}
                  className="w-24 accent-blue-500" />
                <span className="text-xs font-mono text-blue-600 w-8">{speedMultiplier}×</span>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
