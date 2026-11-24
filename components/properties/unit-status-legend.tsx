import { UnitStatusDot } from "@/components/properties/unit-status-dot"
import type { UnitCounts } from "@/lib/units"
import { unitStatusLabels, unitStatusOrder } from "@/lib/units"
import { cn } from "@/lib/utils"

export type UnitStatusLegendProps = React.ComponentProps<"ul"> & {
  counts: UnitCounts
  /** Hide statuses with no units, to keep the legend short. */
  hideEmpty?: boolean
}

export function UnitStatusLegend({ counts, hideEmpty, className, ...props }: UnitStatusLegendProps) {
  const statuses = hideEmpty ? unitStatusOrder.filter((s) => counts[s] > 0) : unitStatusOrder
  return (
    <ul className={cn("flex flex-wrap gap-x-4 gap-y-1.5 text-sm", className)} {...props}>
      {statuses.map((status) => (
        <li key={status} className="flex items-center gap-1.5">
          <UnitStatusDot status={status} aria-hidden />
          <span>{unitStatusLabels[status]}</span>
          <span className="tabular-nums text-muted-foreground">{counts[status]}</span>
        </li>
      ))}
    </ul>
  )
}
