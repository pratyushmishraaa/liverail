import { Suspense, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { Scene }  from '../Scene.jsx';

export function LiveLocationMap({ trainInfo, liveStatus, followTrain, paused, speedMultiplier }) {
  const [expanded, setExpanded] = useState(false);

  const loc   = liveStatus?.currentLocation;
  const speed = Math.round(loc?.speedKmh ?? 0);

  return (
    <div className={`bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden
      flex flex-col transition-all duration-300 ${expanded ? 'fixed inset-4 z-50' : ''}`}>
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 flex-shrink-0">
        <div className="flex items-center gap-2">
          <span className="text-blue-500 text-sm">📍</span>
          <span className="text-sm font-bold text-slate-700">Live Location</span>
        </div>
        <button onClick={() => setExpanded(e => !e)}
          className="p-1.5 rounded-lg hover:bg-slate-100 transition-colors text-slate-500">
          {expanded
            ? <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}><path d="M8 3v3a2 2 0 0 1-2 2H3m18 0h-3a2 2 0 0 1-2-2V3m0 18v-3a2 2 0 0 1 2-2h3M3 16h3a2 2 0 0 1 2 2v3"/></svg>
            : <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}><path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"/></svg>
          }
        </button>
      </div>

      {/* 3D Canvas */}
      <div className="flex-1 relative" style={{ minHeight: expanded ? undefined : 180 }}>
        <Canvas
          camera={{ position: [0, 28, 20], fov: 50 }}
          gl={{ antialias: true, alpha: false }}
          style={{ background: '#051525' }}
        >
          <Suspense fallback={null}>
            <Scene
              trainInfo={trainInfo}
              liveStatus={liveStatus}
              followTrain={followTrain}
              showRoute={false}
              paused={paused}
              speedMultiplier={speedMultiplier}
            />
          </Suspense>
        </Canvas>

        {/* Speed overlay */}
        {loc?.stationName && (
          <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between
            bg-white/90 backdrop-blur-sm rounded-xl px-3 py-2 shadow-lg border border-slate-200/80">
            <div>
              <div className="text-[11px] text-slate-500 font-medium">{loc.stationName}</div>
              {speed > 0 && <div className="text-xs font-bold text-slate-700">{speed} km/h</div>}
            </div>
            <div className="w-6 h-6 rounded-full bg-blue-600 flex items-center justify-center text-xs">
              🚆
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
