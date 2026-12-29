import { useState, useRef, useEffect } from 'react';
import { useTrainSearch } from '../../hooks/useTrainSearch.js';
import { TrainSearchDropdown } from './TrainSearchDropdown.jsx';

export function TrainSearchInput({ onSelectTrain, placeholder }) {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const { results, loading, search, clear } = useTrainSearch();
  const wrapRef = useRef();

  useEffect(() => { search(query); setOpen(query.length >= 2); }, [query]);
  useEffect(() => {
    const h = (e) => { if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, []);

  function pick(t) { setQuery(''); setOpen(false); clear(); onSelectTrain(t.number); }

  return (
    <div ref={wrapRef} className="relative flex-1">
      <div className="flex items-center gap-2 bg-white rounded-xl p-1.5 shadow-sm">
        <span className="pl-2.5 text-slate-400 text-sm">🚆</span>
        <input
          className="flex-1 text-sm text-slate-800 placeholder-slate-400 outline-none bg-transparent py-2"
          placeholder={placeholder ?? 'Enter Train Number or Name (e.g. 12345 or Rajdhani)'}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => { if (query.length >= 2) setOpen(true); }}
        />
        <button
          onClick={() => query && onSelectTrain(query)}
          className="px-4 sm:px-5 py-2.5 rounded-lg bg-[#F59E0B] hover:bg-amber-600 text-slate-950 text-sm font-semibold transition-colors cursor-pointer"
        >
          {loading ? '...' : 'Search'}
        </button>
      </div>
      {open && <TrainSearchDropdown results={results} loading={loading} query={query} onPick={pick} />}
    </div>
  );
}
