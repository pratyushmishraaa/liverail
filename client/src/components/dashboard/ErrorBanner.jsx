export function ErrorBanner({ error }) {
  if (!error) return null;

  return (
    <div className="mb-5 px-4 py-3 rounded-xl bg-red-50 border border-red-200 text-sm text-red-600">
      ⚠ {error}
    </div>
  );
}
