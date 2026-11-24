import { TrendingDownIcon, TrendingUpIcon } from "lucide-react"

import { Meter } from "@/components/shared/meter"
import { MoneyAmount } from "@/components/shared/money-amount"
import { CollectionPaceChart } from "@/components/dashboard/collection-pace-chart"
import type { DashboardData } from "@/lib/analytics"
import { formatAmount, formatKES, formatPercent } from "@/lib/format"
import { cn } from "@/lib/utils"

export type CollectionHeroProps = React.ComponentProps<"section"> & {
  data: DashboardData
}

// The page leads with the one question a landlord opens it for: how much of this
// month's rent is in, and is that better or worse than usual by now?
export function CollectionHero({ data, className, ...props }: CollectionHeroProps) {
  const monthName = data.monthLabel.split(" ")[0]
  const rate = data.expected ? data.collected / data.expected : 0
  // Compare like with like: last month's collection rate by this day, applied to this month's rent.
  const lastMonthRateByNow = data.lastMonthExpected ? data.collectedByThisDayLastMonth / data.lastMonthExpected : 0
  const gap = Math.round(lastMonthRateByNow * data.expected - data.collected)
  const behind = gap > 0

  return (
    <section
      aria-labelledby="hero-heading"
      className={cn("grid gap-6 rounded-xl border bg-card p-4 sm:p-6 lg:grid-cols-5 lg:gap-10", className)}
      {...props}
    >
      <div className="flex flex-col gap-5 lg:col-span-2">
        <div className="flex flex-col gap-1">
          <h2 id="hero-heading" className="text-sm text-muted-foreground">
            Collected in {monthName}
          </h2>
          <p className="font-heading text-5xl font-semibold tracking-tight text-primary sm:text-6xl">
            {formatAmount(data.collected)}
            <span className="ml-2 align-top text-base font-medium text-muted-foreground">KES</span>
          </p>
          <p className="text-sm text-muted-foreground">
            of <MoneyAmount amount={data.expected} className="text-foreground" /> due,{" "}
            {formatPercent(rate)} in
          </p>
        </div>

        <Meter value={rate} size="md" label={`${monthName} rent collected`} />

        <dl className="grid grid-cols-2 gap-4 text-sm">
          <div className="flex flex-col gap-0.5">
            <dt className="text-muted-foreground">Still owed</dt>
            <dd className="text-lg font-semibold">
              <MoneyAmount amount={data.outstanding} />
            </dd>
          </div>
          <div className="flex flex-col gap-0.5">
            <dt className="text-muted-foreground">Tenants owing</dt>
            <dd className="text-lg font-semibold">{data.owingCount}</dd>
          </div>
        </dl>

        <p
          className={cn(
            "flex items-start gap-2 rounded-lg px-3 py-2.5 text-sm",
            behind ? "bg-warning/10 text-foreground" : "bg-success/10 text-foreground"
          )}
        >
          {behind ? (
            <TrendingDownIcon className="mt-0.5 size-4 shrink-0 text-warning" aria-hidden />
          ) : (
            <TrendingUpIcon className="mt-0.5 size-4 shrink-0 text-success" aria-hidden />
          )}
          <span>
            {behind ? (
              <>
                <strong className="font-semibold">{formatKES(gap)} behind</strong> where {data.lastMonthLabel} was
                by day {data.dayOfMonth}.
              </>
            ) : (
              <>
                <strong className="font-semibold">On pace or ahead</strong> of {data.lastMonthLabel} by day{" "}
                {data.dayOfMonth}.
              </>
            )}{" "}
            {formatPercent(lastMonthRateByNow)} of {data.lastMonthLabel}&apos;s rent was in by then.
          </span>
        </p>
      </div>

      <CollectionPaceChart
        className="lg:col-span-3"
        data={data.pace}
        expected={data.expected}
        today={data.dayOfMonth}
        monthName={monthName}
        lastMonthName={data.lastMonthLabel}
      />
    </section>
  )
}
