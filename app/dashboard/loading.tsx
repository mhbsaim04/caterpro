export default function DashboardLoading() {
  return (
    <div
      className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8"
      aria-busy="true"
      aria-label="Loading dashboard"
    >
      <div className="space-y-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="space-y-2">
            <div className="h-8 w-56 animate-pulse rounded-xl bg-muted" />
            <div className="h-4 w-80 max-w-full animate-pulse rounded-lg bg-muted" />
          </div>
          <div className="h-10 w-36 animate-pulse rounded-xl bg-muted" />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[0, 1, 2, 3].map((item) => (
            <div
              key={item}
              className="h-28 animate-pulse rounded-2xl border border-border bg-card p-5"
            />
          ))}
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="h-64 animate-pulse rounded-2xl border border-border bg-card lg:col-span-7" />
          <div className="h-64 animate-pulse rounded-2xl border border-border bg-card lg:col-span-5" />
        </div>

        <div className="h-72 animate-pulse rounded-2xl border border-border bg-card" />
      </div>
    </div>
  )
}
