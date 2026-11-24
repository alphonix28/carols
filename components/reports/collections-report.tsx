import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Meter } from "@/components/shared/meter"
import { MoneyAmount } from "@/components/shared/money-amount"
import { ReportFigure, ReportFigures } from "@/components/reports/report-figures"
import { MonthLabel } from "@/components/reports/month-label"
import { ReportPanel } from "@/components/reports/report-panel"
import { formatMonth, formatPercent } from "@/lib/format"
import { collectionRate, isCurrentMonth, type MonthCollection } from "@/lib/reports"
import { cn } from "@/lib/utils"

export type CollectionsReportProps = React.ComponentProps<"div"> & {
  /** Oldest month first. */
  months: MonthCollection[]
  downloadHref: string
}

export function CollectionsReport({ months, downloadHref, className, ...props }: CollectionsReportProps) {
  // The running month would drag the totals down, so the figures use finished months only.
  const finished = months.filter((m) => !isCurrentMonth(m.month))
  const expected = finished.reduce((sum, m) => sum + m.expected, 0)
  const collected = finished.reduce((sum, m) => sum + m.collected, 0)
  const worst = finished.reduce<MonthCollection | null>(
    (low, m) => (low === null || collectionRate(m) < collectionRate(low) ? m : low),
    null
  )
  const first = finished.at(0)
  const last = finished.at(-1)
  const span = first && last ? `${formatMonth(first.month)} to ${formatMonth(last.month)}` : null

  return (
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      <ReportFigures aria-label="Collection figures">
        <ReportFigure label="Collected" value={<MoneyAmount amount={collected} />} note={span} />
        <ReportFigure
          label="Never collected"
          value={<MoneyAmount amount={expected - collected} tone={expected > collected ? "owed" : "default"} />}
          note={`${formatPercent(expected ? collected / expected : 0)} of rent due came in`}
        />
        {worst ? (
          <ReportFigure
            label="Weakest month"
            value={formatMonth(worst.month)}
            note={`${formatPercent(collectionRate(worst))} collected`}
          />
        ) : null}
      </ReportFigures>

      <ReportPanel
        title="Month by month"
        description="All properties together, newest month first."
        downloadHref={downloadHref}
      >
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="pl-4">Month</TableHead>
              <TableHead className="hidden text-right sm:table-cell">Due</TableHead>
              <TableHead className="text-right">Collected</TableHead>
              <TableHead className="hidden text-right md:table-cell">Short</TableHead>
              <TableHead className="pr-4 sm:w-48">Rate</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {[...months].reverse().map((month) => {
              const rate = collectionRate(month)
              const short = month.expected - month.collected
              const running = isCurrentMonth(month.month)
              return (
                <TableRow key={month.month}>
                  <TableCell className="pl-4">
                    <MonthLabel month={month.month} />
                  </TableCell>
                  <TableCell className="hidden text-right sm:table-cell">
                    <MoneyAmount amount={month.expected} tone="muted" />
                  </TableCell>
                  <TableCell className="text-right font-medium">
                    <MoneyAmount amount={month.collected} />
                  </TableCell>
                  <TableCell className="hidden text-right md:table-cell">
                    {short > 0 ? <MoneyAmount amount={short} tone={running ? "muted" : "owed"} /> : null}
                  </TableCell>
                  <TableCell className="pr-4">
                    <div className="flex items-center gap-2">
                      <span className="w-9 text-right tabular-nums">{formatPercent(rate)}</span>
                      <Meter
                        value={rate}
                        tone={running ? "primary" : rate < 0.9 ? "warning" : "primary"}
                        className="hidden flex-1 sm:block"
                      />
                    </div>
                  </TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </ReportPanel>
    </div>
  )
}
