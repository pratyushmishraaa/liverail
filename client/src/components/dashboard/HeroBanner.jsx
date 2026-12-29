import { useState, useRef, useEffect } from 'react';
import { useTrainSearch } from '../../hooks/useTrainSearch.js';

export function HeroBanner({ onSelectTrain, selectedTrain }) {
  const [query, setQuery]     = useState('');
  const [open, setOpen]       = useState(false);
  const [focused, setFocused] = useState(false);
  const { results, loading, search, clear } = useTrainSearch();
  const wrapRef = useRef();

  useEffect(() => { search(query); setOpen(query.length >= 2); }, [query]);

  useEffect(() => {
    const h = e => { if (wrapRef.current && !wrapRef.current.contains(e.target)) { setOpen(false); setFocused(false); } };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, []);

  function pick(t) { setQuery(''); setOpen(false); clear(); onSelectTrain(t.number); }

  return (
    <div className="relative rounded-2xl overflow-hidden mb-5"
      style={{ background: 'linear-gradient(120deg,#1e3a5f 0%,#1a3a6e 50%,#0f2a52 100%)', minHeight: 160 }}>
      {/* Train image placeholder — right side */}
      <div className="absolute right-0 top-0 bottom-0 w-72 flex items-center justify-center overflow-hidden">
        <div className="text-[100px] leading-none opacity-20 select-none" style={{ transform: 'scaleX(-1)' }}>🚃</div>
        <div className="absolute inset-0 bg-gradient-to-r from-[#1e3a5f] via-transparent to-transparent" />
      </div>

      <div className="relative px-7 py-6">
        <h1 className="text-xl font-bold text-white mb-1">Track Your Train in Real-Time</h1>
        <p className="text-xs text-blue-200/70 mb-5">
          Live status&nbsp;·&nbsp;Accurate timings&nbsp;·&nbsp;Platform info&nbsp;·&nbsp;Delays &amp; alerts
        </p>

        {/* Search */}
        <div ref={wrapRef} className="relative max-w-lg">
          <div className={`flex items-center gap-2.5 px-4 py-2.5 rounded-xl bg-white
            border-2 transition-all ${focused ? 'border-blue-400' : 'border-transparent'}`}>
            <span className="text-blue-600 text-sm flex-shrink-0">🚆</span>
            <input
              className="flex-1 text-sm text-slate-700 placeholder-slate-400 outline-none bg-transparent"
              placeholder="Enter Train Number or Name (e.g. 12345 or Rajdhani Express)"
              value={query}
              onChange={e => setQuery(e.target.value)}
              onFocus={() => { setFocused(true); if (query.length >= 2) setOpen(true); }}
            />
            {loading
              ? <div className="w-4 h-4 rounded-full border-2 border-blue-500/30 border-t-blue-500 animate-spin flex-shrink-0" />
              : <button onClick={() => onSelectTrain && query && onSelectTrain(query)}
                  className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center flex-shrink-0 hover:bg-blue-500 transition-colors">
                  <svg className="w-4 h-4 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5}>
                    <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
                  </svg>
                </button>
            }
          </div>

          {open && results.length > 0 && (
            <div className="absolute top-full left-0 right-0 mt-1.5 bg-white rounded-xl
              border border-slate-200 shadow-2xl z-50 overflow-hidden">
              {results.slice(0, 7).map((t, i) => (
                <button key={t.number ?? i} onClick={() => pick(t)}
                  className="flex items-center gap-3 w-full px-4 py-2.5 text-left hover:bg-blue-50
                    border-b border-slate-100 last:border-0 transition-colors">
                  <span className="font-mono text-[11px] text-blue-600 bg-blue-50 px-2 py-0.5 rounded flex-shrink-0">{t.number}</span>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm text-slate-700 font-medium truncate">{t.name}</div>
                    <div className="text-[11px] text-slate-400">{t.sourceName ?? t.source} → {t.destName ?? t.dest}</div>
                  </div>
                </button>
              ))}
            </div>
          )}

          {open && !loading && results.length === 0 && query.length >= 2 && (
            <div className="absolute top-full left-0 right-0 mt-1.5 py-4 text-center
              text-sm text-slate-500 bg-white rounded-xl border border-slate-200 shadow-xl z-50">
              No trains found
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
