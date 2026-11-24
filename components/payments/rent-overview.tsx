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
import { formatKES, formatMonth, formatMonthAbbr, formatPercent, monthName } from "@/lib/format"
import { collectionRate, type MonthCollection } from "@/lib/reports"
import type { RentSummary } from "@/lib/rent"

export type RentOverviewProps = Omit<React.ComponentProps<typeof Overview>, "children"> & {
  summary: RentSummary
  /** Oldest first, ending with the running month. */
  months: MonthCollection[]
  month: string
}

export function RentOverview({ summary, months, month, ...props }: RentOverviewProps) {
  const rate = summary.expected ? summary.collected / summary.expected : 0
  const name = monthName(month)
  const finished = months.slice(0, -1)
  const average = finished.length
    ? finished.reduce((sum, m) => sum + collectionRate(m), 0) / finished.length
    : 0

  return (
    <Overview aria-label={`Rent for ${name}`} {...props}>
      <OverviewItem>
        <OverviewHeading>
          <OverviewLabel>Collected for {name}</OverviewLabel>
          <OverviewValue>
            <MoneyAmount amount={summary.collected} />
          </OverviewValue>
          <OverviewNote>
            {formatPercent(rate)} of {formatKES(summary.expected)} due. <MoneyAmount amount={summary.outstanding} />{" "}
            still to come in.
          </OverviewNote>
        </OverviewHeading>
        <Meter value={rate} size="md" label={`${formatPercent(rate)} of ${name}'s rent collected`} />
      </OverviewItem>

      <OverviewItem>
        <OverviewHeading>
          <OverviewLabel>Units by rent status</OverviewLabel>
          <OverviewValue>
            {summary.counts.paid} of {summary.occupiedUnits} paid
          </OverviewValue>
        </OverviewHeading>
        <BreakdownBar
          label="Units by rent status"
          parts={[
            { key: "paid", label: "Paid", value: summary.counts.paid, tone: "success", href: "/payments?show=paid" },
            {
              key: "short",
              label: "Partly or not paid",
              value: summary.counts.partial + summary.counts.unpaid,
              tone: "warning",
              href: "/payments?show=owing",
            },
            { key: "overdue", label: "Overdue", value: summary.counts.overdue, tone: "danger", href: "/payments?show=owing" },
            { key: "vacant", label: "Vacant", value: summary.counts.vacant, tone: "neutral", href: "/payments?show=vacant" },
          ]}
        />
      </OverviewItem>

      <OverviewItem>
        <OverviewHeading>
          <OverviewLabel>Collection rate</OverviewLabel>
          <OverviewValue>{formatPercent(average)}</OverviewValue>
          <OverviewNote>
            Average of the last {finished.length} full months. {name} is still running.
          </OverviewNote>
        </OverviewHeading>
        <ColumnChart
          label="Share of rent collected each month"
          data={months.map((m) => ({
            key: m.month,
            label: formatMonthAbbr(m.month),
            value: collectionRate(m),
            detail: `${formatMonth(m.month)}: ${formatPercent(collectionRate(m))} of ${formatKES(m.expected)} collected`,
          }))}
        />
      </OverviewItem>
    </Overview>
  )
}
