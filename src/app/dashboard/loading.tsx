export default function DashboardLoading() {
  return (
    <div
      role="status"
      aria-label="Loading your dashboard"
      className="animate-pulse space-y-6"
    >
      <span className="sr-only">Loading your dashboard…</span>
      <div className="h-8 w-56 rounded-lg bg-zinc-200" />
      <div className="h-4 max-w-xl rounded bg-zinc-200" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 3 }, (_, index) => (
          <div
            key={index}
            className="h-32 rounded-3xl border border-zinc-200 bg-white"
          />
        ))}
      </div>
      <div className="h-64 rounded-3xl border border-zinc-200 bg-white" />
    </div>
  );
}
