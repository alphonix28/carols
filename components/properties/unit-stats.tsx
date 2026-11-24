import { MoneyAmount } from "@/components/shared/money-amount"
import type { Unit } from "@/lib/types"
import { canAllocate, countUnits, monthlyRentLost } from "@/lib/units"
import { cn } from "@/lib/utils"

export type UnitStatsProps = React.ComponentProps<"dl"> & {
  units: Pick<Unit, "status" | "rent">[]
}

export function UnitStats({ units, className, ...props }: UnitStatsProps) {
  const counts = countUnits(units)
  const free = units.filter(canAllocate).length
  return (
    <dl
      className={cn("grid grid-cols-2 gap-px overflow-hidden rounded-xl border bg-border sm:grid-cols-3", className)}
      {...props}
    >
      <div className="flex flex-col gap-1 bg-card p-4">
        <dt className="text-sm text-muted-foreground">Let</dt>
        <dd className="font-heading text-2xl font-semibold">
          {counts.occupied + counts.notice} of {counts.total}
        </dd>
      </div>
      <div className="flex flex-col gap-1 bg-card p-4">
        <dt className="text-sm text-muted-foreground">Free to allocate</dt>
        <dd className="font-heading text-2xl font-semibold">{free}</dd>
      </div>
      <div className="col-span-2 flex flex-col gap-1 bg-card p-4 sm:col-span-1">
        <dt className="text-sm text-muted-foreground">Rent lost to empty units</dt>
        <dd className="font-heading text-2xl font-semibold">
          <MoneyAmount amount={monthlyRentLost(units)} />
          <span className="ml-1 text-sm font-normal text-muted-foreground">a month</span>
        </dd>
      </div>
    </dl>
  )
}
