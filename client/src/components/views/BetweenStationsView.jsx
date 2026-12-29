import { StationPairInput } from '../search/StationPairInput.jsx';

export function BetweenStationsView() {
  return (
    <div className="space-y-4 animate-fade-up">
      <div className="bg-[#1B4332] rounded-2xl p-5 text-white">
        <h2 className="font-heading text-lg font-bold mb-1">Trains Between Stations</h2>
        <p className="text-xs text-emerald-100/80 mb-4">Find available trains, timings &amp; seat availability</p>
        <StationPairInput />
      </div>
    </div>
  );
}
