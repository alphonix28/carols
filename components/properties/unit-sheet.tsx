"use client"

import { CheckCircle2Icon } from "lucide-react"

import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { DetailList, DetailRow } from "@/components/shared/detail-list"
import { MoneyAmount } from "@/components/shared/money-amount"
import { PhoneLink } from "@/components/shared/phone-link"
import {
  AllocateUnitForm,
  type AllocationCandidate,
} from "@/components/properties/allocate-unit-form"
import { UnitStatusBadge } from "@/components/properties/unit-status-badge"
import { formatDate } from "@/lib/format"
import type { Allocation, Unit } from "@/lib/types"
import { canAllocate, floorLabel, unitTypeLabels } from "@/lib/units"

export type UnitSheetProps = {
  unit: Unit | null
  candidates: AllocationCandidate[]
  waitingCount: number
  today: string
  /** Confirmation of the last change to this unit. */
  message?: string
  onOpenChange: (open: boolean) => void
  onAllocated: (unitCode: string, allocation: Allocation, message: string) => void
  onRelease: (unitCode: string) => void
}

export function UnitSheet({
  unit,
  candidates,
  waitingCount,
  today,
  message,
  onOpenChange,
  onAllocated,
  onRelease,
}: UnitSheetProps) {
  return (
    <Sheet open={unit !== null} onOpenChange={onOpenChange}>
      <SheetContent className="w-full overflow-y-auto sm:max-w-md">
        {unit ? (
          <>
            <SheetHeader className="gap-1 border-b">
              <div className="flex items-center gap-2 pr-8">
                <SheetTitle className="font-heading text-xl font-semibold">{unit.unitCode}</SheetTitle>
                <UnitStatusBadge status={unit.status} />
              </div>
              <SheetDescription>
                {unitTypeLabels[unit.type]}, {floorLabel(unit.floor).toLowerCase()},{" "}
                <MoneyAmount amount={unit.rent} /> a month
              </SheetDescription>
            </SheetHeader>

            <div className="flex flex-col gap-6 px-4 pb-6">
              {message ? (
                <Alert>
                  <CheckCircle2Icon />
                  <AlertDescription>{message}</AlertDescription>
                </Alert>
              ) : null}

              {unit.status === "occupied" || unit.status === "notice" ? (
                <DetailList>
                  <DetailRow term="Tenant">{unit.tenantName}</DetailRow>
                  <DetailRow term="Phone">{unit.tenantPhone ? <PhoneLink phone={unit.tenantPhone} /> : null}</DetailRow>
                  {unit.moveOutDate ? (
                    <DetailRow term="Leaves on">{formatDate(unit.moveOutDate, "long")}</DetailRow>
                  ) : null}
                </DetailList>
              ) : null}

              {unit.status === "reserved" && unit.allocation ? (
                <>
                  <DetailList>
                    <DetailRow term="Held for">{unit.allocation.name}</DetailRow>
                    <DetailRow term="Phone">
                      <PhoneLink phone={unit.allocation.phone} />
                    </DetailRow>
                    <DetailRow term="Moves in">{formatDate(unit.allocation.moveInDate, "long")}</DetailRow>
                    <DetailRow term="Rent">
                      <MoneyAmount amount={unit.allocation.rent} />
                    </DetailRow>
                    <DetailRow term="Deposit">
                      <MoneyAmount amount={unit.allocation.deposit} />
                    </DetailRow>
                    <DetailRow term="Pay by">{formatDate(unit.allocation.holdUntil, "long")}</DetailRow>
                  </DetailList>
                  <p className="text-sm text-muted-foreground">
                    The unit stays held until the deposit and first month are paid. Recording that payment
                    turns it into a tenancy.
                  </p>
                  <Button
                    variant="outline"
                    className="h-11"
                    onClick={() => onRelease(unit.unitCode)}
                  >
                    Release the unit
                  </Button>
                </>
              ) : null}

              {unit.status === "maintenance" ? (
                <p className="text-sm">{unit.maintenanceNote ?? "This unit is not ready to let."}</p>
              ) : null}

              {canAllocate(unit) ? (
                <AllocateUnitForm
                  key={unit.unitCode}
                  unit={unit}
                  candidates={candidates}
                  waitingCount={waitingCount}
                  today={today}
                  onAllocated={onAllocated}
                />
              ) : null}
            </div>
          </>
        ) : null}
      </SheetContent>
    </Sheet>
  )
}
