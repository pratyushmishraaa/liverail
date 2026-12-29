import { LiveStatusCard } from '../dashboard/LiveStatusCard.jsx';
import { LiveLocationMap } from '../dashboard/LiveLocationMap.jsx';
import { UpcomingStops } from '../dashboard/UpcomingStops.jsx';

export function LiveStatusView({ trainInfo, liveStatus, loading, followTrain, paused, speedMultiplier }) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-5 gap-4 animate-fade-up">
      <div className="lg:col-span-2 space-y-4">
        <LiveStatusCard trainInfo={trainInfo} liveStatus={liveStatus} loading={loading} />
        <UpcomingStops trainInfo={trainInfo} liveStatus={liveStatus} />
      </div>
      <div className="lg:col-span-3">
        <LiveLocationMap trainInfo={trainInfo} liveStatus={liveStatus} followTrain={followTrain} paused={paused} speedMultiplier={speedMultiplier} />
      </div>
    </div>
  );
}
