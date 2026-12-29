import { useState } from 'react';
import { TopNavbar } from './components/nav/TopNavbar.jsx';
import { MobileBottomNav } from './components/nav/MobileBottomNav.jsx';
import { GreetingHeader } from './components/dashboard/GreetingHeader.jsx';
import { HeroBanner } from './components/dashboard/HeroBanner.jsx';
import { ErrorBanner } from './components/dashboard/ErrorBanner.jsx';
import { ActiveViewRouter } from './components/views/ActiveViewRouter.jsx';
import { MapControls } from './components/dashboard/MapControls.jsx';
import { useTrainData } from './hooks/useTrainData.js';

export default function App() {
  const [activeNav, setActiveNav] = useState('home');
  const [searchTab, setSearchTab] = useState('live');
  const [selectedTrain, setSelectedTrain] = useState(null);
  const [followTrain, setFollowTrain] = useState(true);
  const [paused, setPaused] = useState(false);
  const [speedMultiplier, setSpeedMultiplier] = useState(1);
  const { trainInfo, liveStatus, loading, error } = useTrainData(selectedTrain);

  function handleSelectTrain(number) {
    setSelectedTrain(number);
    setActiveNav('live');
    setFollowTrain(true);
    setPaused(false);
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-slate-900">
      <TopNavbar activeNav={activeNav} onNav={setActiveNav} />
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 py-5 pb-24 lg:pb-8">
        <GreetingHeader />
        <HeroBanner onSelectTrain={handleSelectTrain} activeTab={searchTab} onTabChange={setSearchTab} />
        <ErrorBanner error={error} />
        <ActiveViewRouter
          activeNav={activeNav}
          onSelectTrain={handleSelectTrain}
          trainInfo={trainInfo} liveStatus={liveStatus} loading={loading}
          followTrain={followTrain} paused={paused} speedMultiplier={speedMultiplier}
        />
        <MapControls
          trainInfo={trainInfo} followTrain={followTrain} onToggleFollow={() => setFollowTrain((f) => !f)}
          paused={paused} onTogglePause={() => setPaused((p) => !p)}
          speedMultiplier={speedMultiplier} onSpeedChange={setSpeedMultiplier}
        />
      </main>
      <MobileBottomNav activeNav={activeNav} onNav={setActiveNav} />
    </div>
  );
}
