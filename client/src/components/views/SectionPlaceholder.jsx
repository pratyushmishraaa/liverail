export function SectionPlaceholder({ icon, title, subtitle }) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-8 text-center animate-fade-up">
      <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-[#1B4332] flex items-center justify-center text-2xl mx-auto mb-3">
        {icon}
      </div>
      <h2 className="font-heading text-lg font-bold text-slate-900 mb-1">{title}</h2>
      <p className="text-sm text-slate-500 max-w-md mx-auto">{subtitle}</p>
    </div>
  );
}
