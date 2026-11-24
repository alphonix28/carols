import { Delta } from "@/components/shared/delta"
import { Sparkline } from "@/components/shared/sparkline"
import type { Kpi } from "@/lib/analytics"
import { formatAmount, formatPercent } from "@/lib/format"
import { cn } from "@/lib/utils"

export type KpiStripProps = React.ComponentProps<"section"> & {
  kpis: Kpi[]
}

// One bordered strip split by hairlines, not four floating cards: the tiles are
// read together, as a row of the same report.
export function KpiStrip({ kpis, className, ...props }: KpiStripProps) {
  return (
    <section
      aria-label="Key numbers"
      className={cn(
        "grid grid-cols-2 gap-px overflow-hidden rounded-xl border bg-border lg:grid-cols-4",
        className
      )}
      {...props}
    >
      {kpis.map((kpi) => (
        <div key={kpi.label} className="flex flex-col gap-2 bg-card p-4">
          <h3 className="text-sm text-muted-foreground">{kpi.label}</h3>
          <div className="flex items-end justify-between gap-2">
            <p className="font-heading text-2xl font-semibold tracking-tight sm:text-3xl">
              {kpi.format === "percent" ? formatPercent(kpi.value) : formatAmount(kpi.value)}
              {kpi.format === "money" ? (
                <span className="ml-1 text-sm font-medium text-muted-foreground">KES</span>
              ) : null}
            </p>
            {kpi.trend.length > 1 ? <Sparkline values={kpi.trend} className="hidden shrink-0 sm:block" /> : null}
          </div>
          <p className="flex flex-wrap items-center gap-x-1.5 text-xs">
            <Delta
              value={kpi.value}
              previous={kpi.previous}
              format={kpi.format}
              higherIsBetter={kpi.higherIsBetter}
            />
            <span className="text-muted-foreground">vs {kpi.comparison}</span>
          </p>
        </div>
      ))}
    </section>
  )
}
