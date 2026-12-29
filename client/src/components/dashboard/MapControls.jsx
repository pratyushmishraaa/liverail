export function MapControls({ trainInfo, followTrain, onToggleFollow, paused, onTogglePause, speedMultiplier, onSpeedChange }) {
  if (!trainInfo) return null;

  return (
    <div className="flex flex-wrap items-center gap-3 pb-2">
      <span className="text-xs text-slate-500 font-medium">3D View:</span>
      <button onClick={onToggleFollow}
        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-all cursor-pointer ${
          followTrain ? 'bg-emerald-50 text-[#1B4332] border-emerald-200' : 'bg-white text-slate-500 border-slate-200'
        }`}>
        📷 {followTrain ? 'Following Train' : 'Follow Train'}
      </button>
      <button onClick={onTogglePause}
        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-all cursor-pointer ${
          paused ? 'bg-amber-50 text-amber-600 border-amber-200' : 'bg-white text-slate-500 border-slate-200'
        }`}>
        {paused ? '▶ Resume' : '⏸ Pause'}
      </button>
      <div className="flex items-center gap-2">
        <span className="text-xs text-slate-400">Sim speed</span>
        <input type="range" min={1} max={100} step={1} value={speedMultiplier}
          onChange={(e) => onSpeedChange(Number(e.target.value))} className="w-24 accent-[#1B4332]" />
        <span className="text-xs tabular-nums text-[#1B4332] font-semibold w-8">{speedMultiplier}×</span>
      </div>
    </div>
  );
}
