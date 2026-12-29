import { DashboardGrid } from '../dashboard/DashboardGrid.jsx';
import { LiveStatusView } from './LiveStatusView.jsx';
import { TrainScheduleView } from './TrainScheduleView.jsx';
import { BetweenStationsView } from './BetweenStationsView.jsx';
import { PnrStatusView } from './PnrStatusView.jsx';
import { SectionPlaceholder } from './SectionPlaceholder.jsx';

const META = {
  station: { icon: '📍', title: 'Station Info', subtitle: 'Live station boards, platforms & nearby stations.' },
  alerts: { icon: '🔔', title: 'Alerts & Updates', subtitle: 'Real-time delay alerts, diversions & platform changes.' },
  saved: { icon: '🔖', title: 'Saved Trains', subtitle: 'Quick access to your pinned and favorite trains.' },
  history: { icon: '🕒', title: 'Journey History', subtitle: 'Your recent train searches and past trips.' },
};

export function ActiveViewRouter({ activeNav, ...dashboardProps }) {
  if (activeNav === 'live') return <LiveStatusView {...dashboardProps} />;
  if (activeNav === 'schedule') return <TrainScheduleView {...dashboardProps} />;
  if (activeNav === 'between') return <BetweenStationsView />;
  if (activeNav === 'pnr') return <PnrStatusView />;
  if (META[activeNav]) return <SectionPlaceholder {...META[activeNav]} />;
  return <DashboardGrid {...dashboardProps} />;
}
