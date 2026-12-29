import { PnrSearchInput } from '../search/PnrSearchInput.jsx';

export function PnrStatusView() {
  return (
    <div className="space-y-4 animate-fade-up">
      <div className="bg-[#1B4332] rounded-2xl p-5 text-white">
        <h2 className="font-heading text-lg font-bold mb-1">PNR Status Enquiry</h2>
        <p className="text-xs text-emerald-100/80 mb-4">Enter your 10-digit PNR to check live booking &amp; coach status</p>
        <PnrSearchInput />
      </div>
    </div>
  );
}
