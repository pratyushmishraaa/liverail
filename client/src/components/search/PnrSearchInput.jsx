import { useState } from 'react';

export function PnrSearchInput({ onCheckPnr }) {
  const [pnr, setPnr] = useState('');

  return (
    <div className="flex items-center gap-2 bg-white rounded-xl p-1.5 shadow-sm max-w-xl">
      <span className="pl-2.5 text-slate-400 text-sm">🎫</span>
      <input
        className="flex-1 text-sm text-slate-800 placeholder-slate-400 outline-none bg-transparent py-2 tabular-nums"
        placeholder="Enter 10-digit PNR Number"
        maxLength={10}
        value={pnr}
        onChange={(e) => setPnr(e.target.value.replace(/\D/g, ''))}
      />
      <button
        onClick={() => pnr.length === 10 && onCheckPnr && onCheckPnr(pnr)}
        className="px-4 sm:px-5 py-2.5 rounded-lg bg-[#F59E0B] hover:bg-amber-600 text-slate-950 text-sm font-semibold transition-colors cursor-pointer"
      >
        Check PNR
      </button>
    </div>
  );
}
