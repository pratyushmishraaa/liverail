import { useState } from 'react';

export function StationPairInput({ onSearch }) {
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [date, setDate] = useState('');

  function swap() { setFrom(to); setTo(from); }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 bg-white rounded-xl p-2 shadow-sm">
      <input
        className="sm:col-span-4 px-3 py-2 text-sm text-slate-800 placeholder-slate-400 outline-none border-b sm:border-b-0 sm:border-r border-slate-100"
        placeholder="From Station (e.g. NDLS)"
        value={from}
        onChange={(e) => setFrom(e.target.value)}
      />
      <button onClick={swap} title="Swap stations" className="sm:col-span-1 text-slate-500 hover:text-[#1B4332] text-sm font-bold cursor-pointer py-1">
        ⇄
      </button>
      <input
        className="sm:col-span-4 px-3 py-2 text-sm text-slate-800 placeholder-slate-400 outline-none border-b sm:border-b-0 sm:border-r border-slate-100"
        placeholder="To Station (e.g. HWH)"
        value={to}
        onChange={(e) => setTo(e.target.value)}
      />
      <input
        type="date"
        className="sm:col-span-2 px-2 py-2 text-xs text-slate-600 outline-none"
        value={date}
        onChange={(e) => setDate(e.target.value)}
      />
      <button
        onClick={() => onSearch && onSearch({ from, to, date })}
        className="sm:col-span-1 px-3 py-2 rounded-lg bg-[#F59E0B] hover:bg-amber-600 text-slate-950 text-sm font-semibold transition-colors cursor-pointer"
      >
        Go
      </button>
    </div>
  );
}
