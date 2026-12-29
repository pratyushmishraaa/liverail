import { useState, useRef, useEffect } from 'react';
import { useTrainSearch } from '../hooks/useTrainSearch.js';

export function SearchOverlay({ onSelect, selectedTrain, onClear }) {
  const [query,   setQuery]   = useState('');
  const [open,    setOpen]    = useState(false);
  const [focused, setFocused] = useState(false);
  const { results, loading, error, search, clear } = useTrainSearch();
  const wrapRef = useRef();

  useEffect(() => { search(query); setOpen(query.length >= 2); }, [query]);

  useEffect(() => {
    const h = e => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) {
        setOpen(false); setFocused(false);
      }
    };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, []);

  function pick(train) {
    setQuery(''); setOpen(false); setFocused(false); clear();
    onSelect(train.number);
  }

  function handleClear() {
    setQuery(''); clear(); setOpen(false);
    onClear?.();
  }

  return (
    <div ref={wrapRef} className="absolute top-5 left-1/2 -translate-x-1/2 w-[480px] z-50">

      {/* Pill input */}
      <div className={`flex items-center gap-3 px-5 py-3 rounded-full
        bg-slate-900/90 backdrop-blur-2xl border transition-all duration-200
        shadow-[0_8px_32px_rgba(0,0,0,0.5)]
        ${focused ? 'border-blue-500/60' : 'border-white/10'}`}>

        {loading
          ? <div className="w-4 h-4 rounded-full border-2 border-blue-500/20 border-t-blue-500 animate-spin shrink-0" />
          : <svg className="w-4 h-4 text-blue-400 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
            </svg>
        }

        <input
          className="flex-1 bg-transparent border-none outline-none text-slate-100 text-sm placeholder-slate-500"
          placeholder={selectedTrain ? `${selectedTrain} — search another…` : 'Search train name or number…'}
          value={query}
          onChange={e => setQuery(e.target.value)}
          onFocus={() => { setFocused(true); if (query.length >= 2) setOpen(true); }}
          autoComplete="off"
        />

        {(query || selectedTrain) && !loading && (
          <button onClick={handleClear}
            className="text-slate-500 hover:text-slate-300 transition-colors text-xs px-1">✕</button>
        )}
      </div>

      {/* Dropdown */}
      {open && results.length > 0 && (
        <div className="mt-2 rounded-2xl overflow-hidden bg-slate-900/95 backdrop-blur-2xl
          border border-white/[0.07] shadow-[0_24px_64px_rgba(0,0,0,0.7)]"
          style={{ animation: 'fadeUp .15s ease' }}>
          {results.slice(0, 8).map((t, i) => (
            <button key={t.number ?? i} onClick={() => pick(t)}
              className="flex items-center gap-3 w-full px-5 py-3 text-left
                border-b border-white/[0.04] last:border-0
                hover:bg-blue-500/[0.08] transition-colors group">
              <span className="font-mono text-[11px] text-blue-400 bg-blue-500/10
                px-2 py-0.5 rounded-md shrink-0">{t.number}</span>
              <div className="flex-1 min-w-0">
                <div className="text-sm text-slate-200 truncate">{t.name}</div>
                <div className="text-[11px] text-slate-500 mt-0.5">
                  {t.sourceName ?? t.source} → {t.destName ?? t.dest}
                </div>
              </div>
              <svg className="w-3.5 h-3.5 text-slate-600 group-hover:text-slate-400 transition-colors shrink-0"
                viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                <path d="m9 18 6-6-6-6"/>
              </svg>
            </button>
          ))}
        </div>
      )}

      {open && !loading && results.length === 0 && query.length >= 2 && (
        <div className="mt-2 py-4 text-center text-sm text-slate-500
          rounded-2xl bg-slate-900/95 backdrop-blur-2xl border border-white/[0.07]">
          No trains found
        </div>
      )}
    </div>
  );
}
