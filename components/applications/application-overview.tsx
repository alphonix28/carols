import { applicationStatusLabels } from "@/components/applications/application-status-badge"
import { BreakdownBar } from "@/components/shared/breakdown-bar"
import { ColumnChart } from "@/components/shared/column-chart"
import {
  Overview,
  OverviewHeading,
  OverviewItem,
  OverviewLabel,
  OverviewNote,
  OverviewValue,
} from "@/components/shared/overview"
import { formatDate } from "@/lib/format"
import type { ApplicationStatus } from "@/lib/types"

export type ApplicationOverviewProps = Omit<React.ComponentProps<typeof Overview>, "children"> & {
  byStatus: Record<ApplicationStatus, number>
  timeToDecide: { days: number; decided: number } | null
  /** Seven-day windows, oldest first, ending today. */
  weeks: { start: string; count: number }[]
}

function count(n: number, one: string, many: string) {
  return `${n} ${n === 1 ? one : many}`
}

export function ApplicationOverview({ byStatus, timeToDecide, weeks, ...props }: ApplicationOverviewProps) {
  const waiting = byStatus.new + byStatus.in_review
  const thisWeek = weeks.at(-1)?.count ?? 0

  return (
    <Overview aria-label="Applications at a glance" {...props}>
      <OverviewItem>
        <OverviewHeading>
          <OverviewLabel>Waiting for a decision</OverviewLabel>
          <OverviewValue>{waiting}</OverviewValue>
        </OverviewHeading>
        <BreakdownBar
          label="Applications by status"
          parts={(["new", "in_review", "approved", "declined"] as const).map((status) => ({
            key: status,
            label: applicationStatusLabels[status],
            value: byStatus[status],
            tone: ({ new: "info", in_review: "warning", approved: "success", declined: "neutral" } as const)[status],
            href: `/applications?show=${status}`,
          }))}
        />
      </OverviewItem>

      <OverviewItem>
        <OverviewHeading>
          <OverviewLabel>Time to a decision</OverviewLabel>
          <OverviewValue>
            {timeToDecide ? `${timeToDecide.days.toFixed(1)} days` : "No decisions yet"}
          </OverviewValue>
          <OverviewNote>
            {timeToDecide
              ? `Average from sending to approved or declined, over ${count(timeToDecide.decided, "application", "applications")}. Good applicants rent elsewhere if they wait long.`
              : "Shows once you approve or decline an application."}
          </OverviewNote>
        </OverviewHeading>
      </OverviewItem>

      <OverviewItem>
        <OverviewHeading>
          <OverviewLabel>Sent in the last 7 days</OverviewLabel>
          <OverviewValue>{thisWeek}</OverviewValue>
          <OverviewNote>Each column is one week.</OverviewNote>
        </OverviewHeading>
        <ColumnChart
          label="Applications sent each week"
          labels="ends"
          data={weeks.map((week) => ({
            key: week.start,
            label: formatDate(week.start),
            value: week.count,
            detail: `Week from ${formatDate(week.start)}: ${count(week.count, "application", "applications")}`,
            valueLabel: String(week.count),
          }))}
        />
      </OverviewItem>
    </Overview>
  )
}
