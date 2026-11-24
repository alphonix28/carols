import Link from "next/link"

import { BreakdownBar } from "@/components/shared/breakdown-bar"
import { ColumnChart } from "@/components/shared/column-chart"
import { Meter } from "@/components/shared/meter"
import { MoneyAmount } from "@/components/shared/money-amount"
import {
  Overview,
  OverviewHeading,
  OverviewItem,
  OverviewLabel,
  OverviewNote,
  OverviewValue,
} from "@/components/shared/overview"
import { averageTenureYears, tenantHref, tenureBands } from "@/lib/tenants"
import type { Tenant } from "@/lib/types"

export type TenantOverviewProps = Omit<React.ComponentProps<typeof Overview>, "children"> & {
  tenants: Tenant[]
  today: string
}

function plural(count: number, one: string, many: string) {
  return `${count} ${count === 1 ? one : many}`
}

export function TenantOverview({ tenants, today, ...props }: TenantOverviewProps) {
  const owing = tenants.filter((t) => t.balance > 0).sort((a, b) => b.balance - a.balance)
  const paid = tenants.length - owing.length
  const leaving = tenants.filter((t) => t.moveOutDate).length
  const totalOwed = owing.reduce((sum, t) => sum + t.balance, 0)
  const top = owing.slice(0, 3)
  const bands = tenureBands(tenants, today)
  const average = averageTenureYears(tenants, today)

  return (
    <Overview aria-label="Tenants at a glance" {...props}>
      <OverviewItem>
        <OverviewHeading>
          <OverviewLabel>Paid up this month</OverviewLabel>
          <OverviewValue>
            {paid} of {tenants.length}
          </OverviewValue>
          {leaving > 0 ? <OverviewNote>{plural(leaving, "tenant is", "tenants are")} moving out.</OverviewNote> : null}
        </OverviewHeading>
        <BreakdownBar
          label="Tenants by rent this month"
          parts={[
            { key: "paid", label: "Paid up", value: paid, tone: "success", href: "/tenants?show=paid" },
            { key: "owing", label: "Owe rent", value: owing.length, tone: "warning", href: "/tenants?show=owing" },
          ]}
        />
      </OverviewItem>

      <OverviewItem>
        <OverviewHeading>
          <OverviewLabel>Owed by tenants</OverviewLabel>
          <OverviewValue>
            <MoneyAmount amount={totalOwed} tone={totalOwed > 0 ? "owed" : "default"} />
          </OverviewValue>
          {owing.length === 0 ? <OverviewNote>Nobody owes rent.</OverviewNote> : null}
        </OverviewHeading>
        {top.length > 0 ? (
          <ul className="flex flex-col gap-2" aria-label="Who owes the most">
            {top.map((tenant) => (
              <li key={tenant.id} className="flex flex-col gap-1">
                <div className="flex items-baseline justify-between gap-2 text-xs">
                  <Link href={tenantHref(tenant)} className="truncate outline-none hover:underline focus-visible:underline">
                    {tenant.name}
                  </Link>
                  <MoneyAmount amount={tenant.balance} className="shrink-0 font-medium" />
                </div>
                <Meter value={tenant.balance / top[0].balance} tone="owed" />
              </li>
            ))}
          </ul>
        ) : null}
      </OverviewItem>

      <OverviewItem>
        <OverviewHeading>
          <OverviewLabel>How long tenants stay</OverviewLabel>
          <OverviewValue>{average.toFixed(1)} years</OverviewValue>
          <OverviewNote>Average stay so far, grouped in years below.</OverviewNote>
        </OverviewHeading>
        <ColumnChart
          label="Tenants by years in the unit"
          highlight="none"
          data={bands.map((band) => ({
            key: band.label,
            label: band.label,
            value: band.count,
            detail: `${band.detail}: ${plural(band.count, "tenant", "tenants")}`,
            valueLabel: String(band.count),
          }))}
        />
      </OverviewItem>
    </Overview>
  )
}
