import { UnitStatusBadge } from "@/components/properties/unit-status-badge"
import { MoneyAmount } from "@/components/shared/money-amount"
import { formatDate } from "@/lib/format"
import type { Unit } from "@/lib/types"
import { canAllocate, daysBetween, unitTypeLabels } from "@/lib/units"
import { cn } from "@/lib/utils"

export type UnitTileProps = Omit<React.ComponentProps<"button">, "children"> & {
  unit: Unit
  today: string
}

function statusLine(unit: Unit, today: string): string {
  switch (unit.status) {
    case "occupied":
      return unit.tenantName ?? "Tenant not recorded"
    case "notice":
      return `${unit.tenantName ?? "Tenant"} leaves ${formatDate(unit.moveOutDate!)}`
    case "reserved":
      return `Held for ${unit.allocation?.name ?? "someone"} until ${formatDate(unit.allocation!.holdUntil)}`
    case "vacant": {
      const days = unit.vacantSince ? daysBetween(unit.vacantSince, today) : 0
      return days > 0 ? `Empty for ${days} ${days === 1 ? "day" : "days"}` : "Empty from today"
    }
    case "maintenance":
      return unit.maintenanceNote ?? "Not ready to let"
  }
}

// The whole tile is one button that opens the unit. Free units get a stronger
// edge so a landlord scanning the block spots them first.
export function UnitTile({ unit, today, className, ...props }: UnitTileProps) {
  const free = canAllocate(unit)
  return (
    <button
      type="button"
      className={cn(
        "flex min-h-28 w-full flex-col gap-2 rounded-lg border bg-card p-3 text-left transition-colors outline-none hover:bg-accent focus-visible:ring-3 focus-visible:ring-ring/50",
        unit.status === "vacant" && "border-destructive/40",
        unit.status === "notice" && "border-warning/40",
        unit.status === "reserved" && "border-info/40",
        className
      )}
      {...props}
    >
      <span className="flex items-start justify-between gap-2">
        <span className="flex flex-col">
          <span className="font-heading text-base font-semibold">{unit.unitCode}</span>
          <span className="text-xs text-muted-foreground">{unitTypeLabels[unit.type]}</span>
        </span>
        <UnitStatusBadge status={unit.status} />
      </span>
      <span className="line-clamp-2 text-sm">{statusLine(unit, today)}</span>
      <span className="mt-auto flex items-baseline justify-between gap-2 text-xs text-muted-foreground">
        <span>
          <MoneyAmount amount={unit.rent} className="text-foreground" /> a month
        </span>
        {free ? <span className="font-medium text-primary">Allocate</span> : null}
      </span>
    </button>
  )
}
