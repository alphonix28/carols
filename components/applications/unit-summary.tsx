import { MapPinIcon } from "lucide-react"

import { MoneyAmount } from "@/components/shared/money-amount"
import { formatDate } from "@/lib/format"
import type { VacantUnit } from "@/lib/types"
import { cn } from "@/lib/utils"

export type UnitSummaryProps = React.ComponentProps<"section"> & {
  unit: VacantUnit
}

export function UnitSummary({ unit, className, ...props }: UnitSummaryProps) {
  const moveInTotal = unit.rent + unit.deposit + unit.waterDeposit
  return (
    <section
      aria-label="The unit you are applying for"
      className={cn("flex flex-col gap-3 rounded-xl border bg-card p-4", className)}
      {...props}
    >
      <div className="flex flex-col gap-1">
        <p className="font-medium">
          {unit.bedrooms} bedroom at {unit.propertyName}, {unit.unitCode}
        </p>
        <p className="flex items-center gap-1 text-sm text-muted-foreground">
          <MapPinIcon className="size-3.5 shrink-0" aria-hidden />
          {unit.estate}, {unit.county}
        </p>
      </div>
      <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
        <div>
          <dt className="text-muted-foreground">Rent per month</dt>
          <dd className="font-medium">
            <MoneyAmount amount={unit.rent} />
          </dd>
        </div>
        <div>
          <dt className="text-muted-foreground">Available from</dt>
          <dd className="font-medium">{formatDate(unit.availableFrom, "long")}</dd>
        </div>
        <div className="col-span-2">
          <dt className="text-muted-foreground">To move in</dt>
          <dd>
            <MoneyAmount amount={moveInTotal} className="font-medium" />{" "}
            <span className="text-muted-foreground">
              (first month, deposit <MoneyAmount amount={unit.deposit} />, water deposit{" "}
              <MoneyAmount amount={unit.waterDeposit} />)
            </span>
          </dd>
        </div>
      </dl>
    </section>
  )
}
