import { RouteTimeline } from '../dashboard/RouteTimeline.jsx';
import { CoachComposition } from '../dashboard/CoachComposition.jsx';

export function TrainScheduleView({ trainInfo, liveStatus }) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 animate-fade-up">
      <div className="lg:col-span-3"><RouteTimeline trainInfo={trainInfo} liveStatus={liveStatus} /></div>
      <div className="lg:col-span-1"><CoachComposition trainInfo={trainInfo} /></div>
    </div>
  );
}
