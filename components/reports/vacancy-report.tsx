import Link from "next/link"

import { MoneyAmount } from "@/components/shared/money-amount"
import { UnitStatusBadge } from "@/components/properties/unit-status-badge"
import { ReportFigure, ReportFigures } from "@/components/reports/report-figures"
import { ReportPanel } from "@/components/reports/report-panel"
import { formatDate, formatPercent } from "@/lib/format"
import type { OccupancySummary, VacancyRow } from "@/lib/reports"
import { cn } from "@/lib/utils"

export type VacancyReportProps = React.ComponentProps<"div"> & {
  rows: VacancyRow[]
  occupancy: OccupancySummary
  downloadHref: string
}

function days(n: number) {
  return n === 1 ? "1 day" : `${n} days`
}

function whenText(row: VacancyRow) {
  if (row.status === "notice") return `Tenant leaves ${formatDate(row.date)}, in ${days(row.days)}`
  return `Empty since ${formatDate(row.date)}, ${days(row.days)}`
}

function Applicants({ row }: { row: VacancyRow }) {
  if (row.approved === 0 && row.waiting === 0) {
    return <p className="text-sm text-warning">Nobody has applied yet</p>
  }
  return (
    <p className="flex flex-wrap gap-x-3 text-sm">
      {row.approved > 0 ? (
        <Link href="/applications?show=approved" className="underline underline-offset-4">
          {row.approved} approved for this property
        </Link>
      ) : null}
      {row.waiting > 0 ? (
        <Link href="/applications" className="underline underline-offset-4">
          {row.waiting} {row.waiting === 1 ? "application" : "applications"} waiting
        </Link>
      ) : null}
    </p>
  )
}

export function VacancyReport({ rows, occupancy, downloadHref, className, ...props }: VacancyReportProps) {
  const lost = rows.reduce((sum, row) => sum + row.rentLost, 0)
  const empty = rows.filter((row) => row.status !== "notice").length

  return (
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      <ReportFigures aria-label="Occupancy figures">
        <ReportFigure
          label="Let now"
          value={`${occupancy.let} of ${occupancy.total}`}
          note={`${formatPercent(occupancy.total ? occupancy.let / occupancy.total : 0)} of units have a tenant`}
        />
        <ReportFigure
          label="Average over 12 months"
          value={formatPercent(occupancy.averageRate)}
          note="Share of units let, month by month"
        />
        <ReportFigure
          label="Rent lost to empty units"
          value={<MoneyAmount amount={lost} tone={lost > 0 ? "owed" : "default"} />}
          note={`Across ${empty} empty ${empty === 1 ? "unit" : "units"}, counted per day`}
        />
      </ReportFigures>

      <ReportPanel
        title="Empty and emptying units"
        description="Biggest loss first. Units with a tenant on notice show how long you have to find the next one."
        downloadHref={downloadHref}
      >
        {rows.length > 0 ? (
          <ul className="divide-y">
            {rows.map((row) => (
              <li key={row.unitCode} className="flex flex-col gap-2 px-4 py-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="flex min-w-0 flex-col gap-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-medium">
                      {row.unitCode} <span className="font-normal text-muted-foreground">{row.propertyName}</span>
                    </p>
                    <UnitStatusBadge status={row.status} />
                  </div>
                  <p className="text-sm text-muted-foreground">{whenText(row)}</p>
                  <Applicants row={row} />
                </div>
                <div className="flex shrink-0 flex-row items-baseline gap-2 text-sm sm:flex-col sm:items-end sm:gap-0">
                  {row.rentLost > 0 ? (
                    <>
                      <MoneyAmount amount={row.rentLost} tone="owed" className="font-medium" />
                      <span className="text-xs text-muted-foreground">
                        lost so far, <MoneyAmount amount={row.rent} /> a month
                      </span>
                    </>
                  ) : (
                    <span className="text-xs text-muted-foreground">
                      <MoneyAmount amount={row.rent} /> a month
                    </span>
                  )}
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="px-4 py-6 text-sm text-muted-foreground">Every unit is let and nobody has given notice.</p>
        )}
      </ReportPanel>
    </div>
  )
}
