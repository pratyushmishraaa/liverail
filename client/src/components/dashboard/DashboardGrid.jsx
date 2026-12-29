import { LiveStatusCard } from './LiveStatusCard.jsx';
import { RouteTimeline } from './RouteTimeline.jsx';
import { LiveLocationMap } from './LiveLocationMap.jsx';
import { UpcomingStops } from './UpcomingStops.jsx';
import { CoachComposition } from './CoachComposition.jsx';
import { PopularTrains } from './PopularTrains.jsx';

export function DashboardGrid({ trainInfo, liveStatus, loading, followTrain, paused, speedMultiplier, onSelectTrain }) {
  if (!trainInfo && !loading) return <PopularTrains onSelectTrain={onSelectTrain} />;
  return (
    <>
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4 mb-4">
        <div className="lg:col-span-2"><LiveStatusCard trainInfo={trainInfo} liveStatus={liveStatus} loading={loading} /></div>
        <div className="lg:col-span-3"><RouteTimeline trainInfo={trainInfo} liveStatus={liveStatus} /></div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4 mb-6">
        <div className="lg:col-span-2"><LiveLocationMap trainInfo={trainInfo} liveStatus={liveStatus} followTrain={followTrain} paused={paused} speedMultiplier={speedMultiplier} /></div>
        <div className="lg:col-span-2"><UpcomingStops trainInfo={trainInfo} liveStatus={liveStatus} /></div>
        <div className="lg:col-span-1"><CoachComposition trainInfo={trainInfo} /></div>
      </div>
    </>
  );
}
