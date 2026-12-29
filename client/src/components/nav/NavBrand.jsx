export function NavBrand({ onHome }) {
  return (
    <button type="button" onClick={onHome} className="flex items-center gap-2.5 cursor-pointer">
      <img src="/logo.jpg" alt="LiveRail" className="w-9 h-9 rounded-xl object-cover shadow-sm" />
      <span className="font-heading font-bold text-lg text-slate-900 tracking-tight">
        LiveRail
      </span>
    </button>
  );
}
