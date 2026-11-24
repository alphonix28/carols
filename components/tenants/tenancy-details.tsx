import Link from "next/link"

import { DetailCard } from "@/components/shared/detail-card"
import { DetailList, DetailRow } from "@/components/shared/detail-list"
import { MoneyAmount } from "@/components/shared/money-amount"
import { formatDate } from "@/lib/format"
import type { Tenant, Unit } from "@/lib/types"
import { floorLabel, unitTypeLabels } from "@/lib/units"

export type TenancyDetailsProps = Omit<React.ComponentProps<typeof DetailCard>, "title" | "children"> & {
  tenant: Pick<Tenant, "unitCode" | "propertyId" | "propertyName" | "rent" | "movedInAt" | "moveOutDate">
  unit: Pick<Unit, "type" | "floor" | "deposit" | "waterDeposit">
  paybill: string
}

export function TenancyDetails({ tenant, unit, paybill, ...props }: TenancyDetailsProps) {
  return (
    <DetailCard title="Tenancy" {...props}>
      <DetailList>
        <DetailRow term="Unit">
          <Link href={`/properties/${tenant.propertyId}`} className="underline-offset-4 hover:underline">
            {tenant.unitCode}, {tenant.propertyName}
          </Link>
        </DetailRow>
        <DetailRow term="Type">
          {unitTypeLabels[unit.type]}, {floorLabel(unit.floor).toLowerCase()}
        </DetailRow>
        <DetailRow term="Rent">
          <MoneyAmount amount={tenant.rent} /> a month
        </DetailRow>
        <DetailRow term="Deposit held">
          <MoneyAmount amount={unit.deposit} />
        </DetailRow>
        <DetailRow term="Water deposit">
          <MoneyAmount amount={unit.waterDeposit} />
        </DetailRow>
        <DetailRow term="Moved in">{formatDate(tenant.movedInAt, "long")}</DetailRow>
        {tenant.moveOutDate ? (
          <DetailRow term="Moving out">{formatDate(tenant.moveOutDate, "long")}</DetailRow>
        ) : null}
        <DetailRow term="Pays to">
          Paybill <span className="font-medium tabular-nums">{paybill}</span>, account{" "}
          <span className="font-medium">{tenant.unitCode}</span>
        </DetailRow>
      </DetailList>
    </DetailCard>
  )
}
