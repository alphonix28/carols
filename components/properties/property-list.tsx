import Link from "next/link"
import { ChevronRightIcon, MapPinIcon } from "lucide-react"

import { Illustration } from "@/components/shared/illustration"
import { Meter } from "@/components/shared/meter"
import { MoneyAmount } from "@/components/shared/money-amount"
import { UnitStatusDot } from "@/components/properties/unit-status-dot"
import type { Property, UnitStatus } from "@/lib/types"
import { unitStatusLabels } from "@/lib/units"
import { cn } from "@/lib/utils"

export type PropertyUnitSummary = { unitCode: string; status: UnitStatus }

export type PropertyListProps = React.ComponentProps<"ul"> & {
  properties: Property[]
  unitsByProperty: Record<string, PropertyUnitSummary[]>
}

// Enough dots to read a block at a glance; a large estate gets a count instead
// of hundreds of dots pushing everything else down.
const MAX_DOTS = 40

export function PropertyList({ properties, unitsByProperty, className, ...props }: PropertyListProps) {
  return (
    <ul className={cn("divide-y overflow-hidden rounded-xl border bg-card", className)} {...props}>
      {properties.map((property) => {
        const units = unitsByProperty[property.id] ?? []
        const free = units.filter((u) => u.status === "vacant" || u.status === "notice").length
        const rate = property.monthlyRent ? property.collectedThisMonth / property.monthlyRent : 0
        const extraUnits = Math.max(0, units.length - MAX_DOTS)
        return (
          <li key={property.id}>
            <Link
              href={`/properties/${property.id}`}
              className="grid gap-3 px-4 py-4 outline-none hover:bg-accent/50 focus-visible:bg-accent sm:grid-cols-12 sm:items-center sm:gap-6"
            >
              <div className="flex min-w-0 items-center gap-3 sm:col-span-4">
                <Illustration name={property.kind} size="md" />
                <div className="flex min-w-0 flex-col gap-1">
                  <h2 className="truncate font-medium">{property.name}</h2>
                  <p className="flex items-center gap-1 text-sm text-muted-foreground">
                    <MapPinIcon className="size-3.5 shrink-0" aria-hidden />
                    <span className="truncate">
                      {property.estate}, {property.county}
                    </span>
                  </p>
                </div>
              </div>

              <div className="flex flex-col gap-1.5 sm:col-span-4">
                <ul className="flex flex-wrap items-center gap-1" aria-label={`Units in ${property.name}`}>
                  {units.slice(0, MAX_DOTS).map((unit) => (
                    <li key={unit.unitCode} className="flex">
                      <UnitStatusDot
                        status={unit.status}
                        size="md"
                        role="img"
                        aria-label={`${unit.unitCode}: ${unitStatusLabels[unit.status]}`}
                        title={`${unit.unitCode}: ${unitStatusLabels[unit.status]}`}
                      />
                    </li>
                  ))}
                  {extraUnits > 0 ? (
                    <li className="text-xs leading-none text-muted-foreground tabular-nums">and {extraUnits} more</li>
                  ) : null}
                </ul>
                <p className="text-sm">
                  <span className="font-medium tabular-nums">
                    {property.occupied} of {property.units}
                  </span>{" "}
                  <span className="text-muted-foreground">
                    let{free > 0 ? `, ${free} free to allocate` : ""}
                  </span>
                </p>
              </div>

              <div className="flex items-center gap-3 sm:col-span-4">
                <div className="flex flex-1 flex-col gap-1.5">
                  <p className="flex items-baseline justify-between gap-2 text-sm">
                    <MoneyAmount amount={property.collectedThisMonth} className="font-medium" />
                    <span className="text-muted-foreground">
                      of <MoneyAmount amount={property.monthlyRent} compact />
                    </span>
                  </p>
                  <Meter value={rate} label={`${property.name}: ${Math.round(rate * 100)}% of this month's rent collected`} />
                </div>
                <ChevronRightIcon className="size-4 shrink-0 text-muted-foreground" aria-hidden />
              </div>
            </Link>
          </li>
        )
      })}
    </ul>
  )
}
