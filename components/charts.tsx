import { cn } from "@/lib/utils"

export interface BarMetricPoint {
  label: string
  value: number
  secondaryLabel?: string
}

export function BarChartCard({
  title,
  subtitle,
  data,
  valuePrefix = "",
  valueSuffix = "",
  barColorClass = "bg-primary",
}: {
  title: string
  subtitle: string
  data: BarMetricPoint[]
  valuePrefix?: string
  valueSuffix?: string
  barColorClass?: string
}) {
  const maxVal = Math.max(...data.map((d) => d.value), 1)

  return (
    <div className="flex h-full flex-col justify-between rounded-2xl border border-border bg-card p-5 shadow-sm">
      <div>
        <h3 className="font-heading text-base font-bold text-foreground">
          {title}
        </h3>
        <p className="mt-0.5 text-xs text-muted-foreground">{subtitle}</p>
      </div>

      <div className="mt-6 flex h-44 items-end gap-3">
        {data.map((point) => {
          const heightPct = Math.max(
            8,
            Math.round((point.value / maxVal) * 100)
          )
          return (
            <div
              key={point.label}
              className="group flex flex-1 flex-col items-center gap-2"
            >
              <span className="font-mono text-[11px] font-semibold text-muted-foreground transition-colors group-hover:text-foreground">
                {valuePrefix}
                {point.value.toLocaleString()}
                {valueSuffix}
              </span>
              <div className="flex h-32 w-full items-end rounded-lg bg-muted/50 p-1">
                <div
                  style={{ height: `${heightPct}%` }}
                  className={cn(
                    "w-full rounded-md transition-all duration-300 group-hover:opacity-90",
                    barColorClass
                  )}
                />
              </div>
              <span className="text-xs font-medium text-muted-foreground">
                {point.label}
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export interface DistributionSlice {
  label: string
  count: number
  colorClass: string
}

export function BreakdownChartCard({
  title,
  subtitle,
  slices,
}: {
  title: string
  subtitle: string
  slices: DistributionSlice[]
}) {
  const total = slices.reduce((sum, s) => sum + s.count, 0) || 1

  return (
    <div className="flex h-full flex-col justify-between rounded-2xl border border-border bg-card p-5 shadow-sm">
      <div>
        <h3 className="font-heading text-base font-bold text-foreground">
          {title}
        </h3>
        <p className="mt-0.5 text-xs text-muted-foreground">{subtitle}</p>
      </div>

      {slices.length === 0 ? (
        <p className="mt-5 text-xs text-muted-foreground">
          No records yet to visualize.
        </p>
      ) : (
        <div className="mt-5 space-y-3.5">
          {slices.map((slice) => {
            const pct = Math.round((slice.count / total) * 100)
            return (
              <div key={slice.label} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-foreground">
                    {slice.label}
                  </span>
                  <span className="font-mono font-semibold text-muted-foreground">
                    {slice.count} ({pct}%)
                  </span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-muted">
                  <div
                    style={{ width: `${Math.max(4, pct)}%` }}
                    className={cn("h-full rounded-full", slice.colorClass)}
                  />
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
