import { useState } from 'react';
import { SearchTabBar } from '../search/SearchTabBar.jsx';
import { TrainSearchInput } from '../search/TrainSearchInput.jsx';
import { StationPairInput } from '../search/StationPairInput.jsx';
import { PnrSearchInput } from '../search/PnrSearchInput.jsx';

export function HeroBanner({ onSelectTrain, activeTab: externalTab, onTabChange }) {
  const [internalTab, setInternalTab] = useState('live');
  const activeTab = externalTab ?? internalTab;
  const setTab = onTabChange ?? setInternalTab;

  return (
    <section className="rounded-2xl p-4 sm:p-7 mb-5 bg-gradient-to-br from-[#0F2942] via-[#163A5F] to-[#1E4D40] text-white shadow-sm">
      <h2 className="font-heading text-lg sm:text-xl font-bold mb-1">Track Your Train in Real-Time</h2>
      <p className="text-xs sm:text-sm text-blue-100/80 mb-4">
        Live status · Accurate timings · Platform info · Delays &amp; alerts
      </p>
      <SearchTabBar activeTab={activeTab} onTab={setTab} />
      {activeTab === 'between' && <StationPairInput />}
      {activeTab === 'pnr' && <PnrSearchInput />}
      {(activeTab === 'live' || activeTab === 'schedule') && (
        <TrainSearchInput onSelectTrain={onSelectTrain} />
      )}
    </section>
  );
}
