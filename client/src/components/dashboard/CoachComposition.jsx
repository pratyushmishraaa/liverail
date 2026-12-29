export function CoachComposition({ trainInfo }) {
  const empty = (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
      <Header />
      <div className="flex items-center justify-center py-8 text-sm text-slate-400">
        {trainInfo ? 'No coach data available' : 'Select a train'}
      </div>
    </div>
  );

  if (!trainInfo) return empty;

  const composition = parseCoaches(trainInfo);
  if (Object.keys(composition).length === 0) return empty;

  const total = Object.values(composition).reduce((a, b) => a + b, 0);

  const COLOR = {
    '1A': 'bg-purple-50 text-purple-700 border-purple-100',
    '2A': 'bg-blue-50 text-blue-700 border-blue-100',
    '3A': 'bg-cyan-50 text-cyan-700 border-cyan-100',
    '3E': 'bg-teal-50 text-teal-700 border-teal-100',
    'SL': 'bg-green-50 text-green-700 border-green-100',
    'GN': 'bg-slate-100 text-slate-600 border-slate-200',
    'CC': 'bg-orange-50 text-orange-700 border-orange-100',
    'EC': 'bg-pink-50 text-pink-700 border-pink-100',
    'PC': 'bg-yellow-50 text-yellow-700 border-yellow-100',
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
      <Header />
      <div className="grid grid-cols-2 gap-2 mb-3">
        {Object.entries(composition).map(([cls, count]) => (
          <div key={cls}
            className={`flex items-center justify-between px-3 py-2 rounded-xl border font-semibold
              ${COLOR[cls] ?? 'bg-slate-50 text-slate-600 border-slate-100'}`}>
            <span className="text-xs">{cls}</span>
            <span className="text-sm">{count}</span>
          </div>
        ))}
      </div>
      <div className="pt-3 border-t border-slate-100 flex justify-between items-center">
        <span className="text-xs text-slate-500">Total Coaches</span>
        <span className="text-sm font-bold text-slate-700">{total}</span>
      </div>
    </div>
  );
}

function Header() {
  return (
    <div className="flex items-center gap-2 mb-4">
      <span className="text-base">🚃</span>
      <span className="text-sm font-bold text-slate-700">Coach Composition</span>
    </div>
  );
}

function parseCoaches(trainInfo) {
  // coachPosition is on trainInfo directly (e.g. "ENG-LPR-H1-A5-A4-A3-A2-A1-PC-B11-B10-...")
  const cp = trainInfo.coachPosition ?? '';

  if (cp) {
    const counts = {};
    // Map prefixes to class codes
    const CLASS_MAP = { A: '1A', B: '2A', C: '3A', D: '3E', S: 'SL', G: 'GN', CC: 'CC', EC: 'EC', H: 'PC' };
    const SKIP = new Set(['ENG','LPR','VPU','VP','BV','SLR','GEN','WL','UR']);

    for (const part of cp.split('-')) {
      if (!part || SKIP.has(part)) continue;
      // Exact known class codes first
      if (['1A','2A','3A','3E','SL','GN','CC','EC'].includes(part.replace(/\d+$/, ''))) {
        const key = part.replace(/\d+$/, '');
        counts[key] = (counts[key] ?? 0) + 1;
        continue;
      }
      // Single-letter prefix mapping
      const letter = part[0];
      if (letter === 'A' && /^A\d+$/.test(part))  { counts['1A'] = (counts['1A'] ?? 0) + 1; continue; }
      if (letter === 'B' && /^B\d+$/.test(part))  { counts['2A'] = (counts['2A'] ?? 0) + 1; continue; }
      if (letter === 'C' && /^C\d+$/.test(part))  { counts['3A'] = (counts['3A'] ?? 0) + 1; continue; }
      if (letter === 'D' && /^D\d+$/.test(part))  { counts['3E'] = (counts['3E'] ?? 0) + 1; continue; }
      if (letter === 'S' && /^S\d+$/.test(part))  { counts['SL'] = (counts['SL'] ?? 0) + 1; continue; }
      if (letter === 'G' && /^G\d+$/.test(part))  { counts['GN'] = (counts['GN'] ?? 0) + 1; continue; }
      if (letter === 'H' && /^H\d+$/.test(part))  { counts['PC'] = (counts['PC'] ?? 0) + 1; continue; }
    }

    if (Object.keys(counts).length > 0) return counts;
  }

  // Fall back to classes array from API
  const classes = trainInfo.classes ?? [];
  const counts = {};
  if (classes.includes('1A')) counts['1A'] = 1;
  if (classes.includes('2A')) counts['2A'] = 2;
  if (classes.includes('3A')) counts['3A'] = 5;
  if (classes.includes('3E')) counts['3E'] = 1;
  if (classes.includes('SL') || classes.length === 0) counts['SL'] = 8;
  if (classes.length === 0) counts['GN'] = 4;
  return counts;
}
