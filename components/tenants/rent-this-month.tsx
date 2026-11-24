import { DetailCard } from "@/components/shared/detail-card"
import { DetailList, DetailRow } from "@/components/shared/detail-list"
import { Meter } from "@/components/shared/meter"
import { MoneyAmount } from "@/components/shared/money-amount"
import { formatDate, formatMonth } from "@/lib/format"
import type { Tenant } from "@/lib/types"

export type RentThisMonthProps = Omit<React.ComponentProps<typeof DetailCard>, "title" | "children"> & {
  tenant: Pick<Tenant, "rent" | "balance">
  /** First day of the month being shown. */
  month: string
}

export function RentThisMonth({ tenant, month, ...props }: RentThisMonthProps) {
  const paid = tenant.rent - tenant.balance
  const owes = tenant.balance > 0

  return (
    <DetailCard title={`${formatMonth(month)} rent`} {...props}>
      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-0.5">
          <p className="text-sm text-muted-foreground">{owes ? "Still owes" : "Paid in full"}</p>
          <MoneyAmount
            amount={owes ? tenant.balance : paid}
            tone={owes ? "owed" : "default"}
            className="font-heading text-2xl font-semibold tracking-tight"
          />
        </div>

        <Meter value={tenant.rent ? paid / tenant.rent : 0} tone={owes ? "owed" : "primary"} size="md" />

        <DetailList>
          <DetailRow term="Rent">
            <MoneyAmount amount={tenant.rent} />, due {formatDate(month, "long")}
          </DetailRow>
          <DetailRow term="Paid so far">
            <MoneyAmount amount={paid} />
          </DetailRow>
        </DetailList>
      </div>
    </DetailCard>
  )
}
