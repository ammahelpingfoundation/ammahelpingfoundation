export default function AdminLoading() {
  return (
    <div
      role="status"
      aria-label="Loading admin page"
      className="animate-pulse space-y-6"
    >
      <span className="sr-only">Loading admin page…</span>
      <div className="h-8 w-56 rounded-lg bg-white/10" />
      <div className="h-4 max-w-xl rounded bg-white/10" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          <div
            key={index}
            className="h-32 rounded-3xl border border-white/10 bg-zinc-900"
          />
        ))}
      </div>
      <div className="h-64 rounded-3xl border border-white/10 bg-zinc-900" />
    </div>
  );
}
