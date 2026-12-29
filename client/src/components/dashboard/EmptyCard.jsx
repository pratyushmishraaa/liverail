export function EmptyCard({ title, icon, message }) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-5 h-full flex flex-col">
      <div className="flex items-center gap-2 mb-3">
        {icon && <span className="text-base">{icon}</span>}
        <h3 className="font-heading text-sm font-semibold text-slate-800">{title}</h3>
      </div>
      <div className="flex-1 flex flex-col items-center justify-center py-6 text-center">
        <div className="w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center text-xl mb-2.5">
          {icon ?? '🚆'}
        </div>
        <p className="text-xs sm:text-sm text-slate-400">{message}</p>
      </div>
    </div>
  );
}
