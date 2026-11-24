import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { MoneyAmount } from "@/components/shared/money-amount"
import { ReportFigure, ReportFigures } from "@/components/reports/report-figures"
import { MonthLabel } from "@/components/reports/month-label"
import { ReportPanel } from "@/components/reports/report-panel"
import { formatDate, formatKES, formatMonth, formatRate, monthName } from "@/lib/format"
import { isCurrentMonth, type TaxReport as TaxReportData } from "@/lib/reports"
import { MRI_BAND, MRI_RATE } from "@/lib/tax"
import { cn } from "@/lib/utils"

export type TaxReportProps = React.ComponentProps<"div"> & {
  report: TaxReportData
  downloadHref: string
}

const bandText: Record<TaxReportData["insideBand"], string> = {
  below: "So far this year is below that band. Keep an eye on it: MRI starts once the year passes the lower limit.",
  inside: "This year is inside that band, so MRI applies to every month's rent.",
  above: "This year is above that band, so rent is taxed under normal income tax instead of MRI. Talk to your tax advisor.",
}

export function TaxReport({ report, downloadHref, className, ...props }: TaxReportProps) {
  const [latest] = report.months
  const rate = formatRate(MRI_RATE)
  const latestIsRunning = latest ? isCurrentMonth(latest.month) : false
  const firstMonth = report.months.at(-1)

  return (
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      <ReportFigures aria-label="Rental income tax figures">
        {latest ? (
          <ReportFigure
            label={`${formatMonth(latest.month)} MRI${latestIsRunning ? " so far" : ""}`}
            value={<MoneyAmount amount={latest.mri} />}
            note={`File and pay on iTax by ${formatDate(latest.dueBy, "long")}`}
          />
        ) : null}
        <ReportFigure
          label={`Rent received in ${report.year}`}
          value={<MoneyAmount amount={report.receivedThisYear} />}
          note={
            firstMonth && latest
              ? `${monthName(firstMonth.month)} to ${monthName(latest.month)}`
              : null
          }
        />
        <ReportFigure
          label={`MRI for ${report.year}`}
          value={<MoneyAmount amount={report.mriThisYear} />}
          note={`${rate} of rent received`}
        />
      </ReportFigures>

      <div className="flex max-w-prose flex-col gap-2 text-sm">
        <p>
          Monthly rental income tax is {rate} of the residential rent you receive. It applies when a year&apos;s rent
          is between {formatKES(MRI_BAND.min)} and {formatKES(MRI_BAND.max)}. {bandText[report.insideBand]}
        </p>
        <p className="text-muted-foreground">
          Carols does not file returns for you. Copy these figures into iTax, and check the rate with KRA or your tax
          advisor, since it changes with each Finance Act.
        </p>
      </div>

      <ReportPanel title="Month by month" description="Rent received counts the month it was paid in." downloadHref={downloadHref}>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="pl-4">Month</TableHead>
              <TableHead className="text-right">Received</TableHead>
              <TableHead className="text-right">MRI</TableHead>
              <TableHead className="hidden pr-4 sm:table-cell">File by</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {report.months.map((month) => (
              <TableRow key={month.month}>
                <TableCell className="pl-4">
                  <MonthLabel month={month.month} />
                </TableCell>
                <TableCell className="text-right">
                  <MoneyAmount amount={month.received} tone="muted" />
                </TableCell>
                <TableCell className="text-right font-medium">
                  <MoneyAmount amount={month.mri} />
                </TableCell>
                <TableCell className="hidden pr-4 text-muted-foreground sm:table-cell">
                  {formatDate(month.dueBy)}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
          <TableFooter>
            <TableRow>
              <TableCell className="pl-4 font-medium">{report.year}</TableCell>
              <TableCell className="text-right">
                <MoneyAmount amount={report.receivedThisYear} />
              </TableCell>
              <TableCell className="text-right font-medium">
                <MoneyAmount amount={report.mriThisYear} />
              </TableCell>
              <TableCell className="hidden pr-4 sm:table-cell" />
            </TableRow>
          </TableFooter>
        </Table>
      </ReportPanel>
    </div>
  )
}
