import { BreakdownBar } from "@/components/shared/breakdown-bar"
import { ColumnChart } from "@/components/shared/column-chart"
import { MoneyAmount } from "@/components/shared/money-amount"
import {
  Overview,
  OverviewHeading,
  OverviewItem,
  OverviewLabel,
  OverviewNote,
  OverviewValue,
} from "@/components/shared/overview"
import { formatKES, formatMonth, formatMonthAbbr, monthName } from "@/lib/format"
import type { MaintenancePriority } from "@/lib/types"
import type { MonthSpend } from "@/lib/maintenance"

export type MaintenanceOverviewProps = Omit<React.ComponentProps<typeof Overview>, "children"> & {
  openByPriority: Record<MaintenancePriority, number>
  timeToFix: { days: number; jobs: number } | null
  /** Oldest first, ending with this month. */
  spend: MonthSpend[]
}

export function MaintenanceOverview({ openByPriority, timeToFix, spend, ...props }: MaintenanceOverviewProps) {
  const open = openByPriority.emergency + openByPriority.high + openByPriority.normal
  const current = spend.at(-1)

  return (
    <Overview aria-label="Repairs at a glance" {...props}>
      <OverviewItem>
        <OverviewHeading>
          <OverviewLabel>Open repairs</OverviewLabel>
          <OverviewValue>{open}</OverviewValue>
        </OverviewHeading>
        <BreakdownBar
          label="Open repairs by priority"
          parts={[
            { key: "emergency", label: "Emergency", value: openByPriority.emergency, tone: "danger" },
            { key: "high", label: "High", value: openByPriority.high, tone: "warning" },
            { key: "normal", label: "Normal", value: openByPriority.normal, tone: "neutral" },
          ]}
        />
      </OverviewItem>

      <OverviewItem>
        <OverviewHeading>
          <OverviewLabel>Time to fix</OverviewLabel>
          <OverviewValue>
            {timeToFix ? `${timeToFix.days.toFixed(1)} days` : "Nothing fixed yet"}
          </OverviewValue>
          <OverviewNote>
            {timeToFix
              ? `Average from report to fixed, over ${timeToFix.jobs} ${timeToFix.jobs === 1 ? "repair" : "repairs"}.`
              : "Shows once the first repair is marked fixed."}
          </OverviewNote>
        </OverviewHeading>
      </OverviewItem>

      <OverviewItem>
        <OverviewHeading>
          <OverviewLabel>Spent on repairs</OverviewLabel>
          <OverviewValue>
            <MoneyAmount amount={current?.amount ?? 0} />
          </OverviewValue>
          {current ? <OverviewNote>So far in {monthName(current.month)}</OverviewNote> : null}
        </OverviewHeading>
        <ColumnChart
          label="Repair spend by month"
          data={spend.map((m) => ({
            key: m.month,
            label: formatMonthAbbr(m.month),
            value: m.amount,
            detail: `${formatMonth(m.month)}: ${formatKES(m.amount)} on ${m.jobs} ${m.jobs === 1 ? "repair" : "repairs"}`,
          }))}
        />
      </OverviewItem>
    </Overview>
  )
}
