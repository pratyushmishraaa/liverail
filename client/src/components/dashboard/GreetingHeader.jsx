export function GreetingHeader({ name = 'Pratyush' }) {
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good Morning' : hour < 17 ? 'Good Afternoon' : 'Good Evening';

  return (
    <div className="mb-5">
      <h1 className="font-heading text-xl sm:text-2xl font-bold text-slate-900">
        {greeting}, {name} 👋
      </h1>
      <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
        Track trains, check PNR, schedules and more — all in one place.
      </p>
    </div>
  );
}
