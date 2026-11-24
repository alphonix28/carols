import { MoneyAmount } from "@/components/shared/money-amount"
import { Meter } from "@/components/shared/meter"
import { AffordabilityBadge } from "@/components/applications/affordability-badge"
import { INCOME_TO_RENT_TARGET, incomeToRent, meetsIncomeTarget } from "@/lib/applications"
import type { Application } from "@/lib/types"
import { cn } from "@/lib/utils"

export type AffordabilityCheckProps = React.ComponentProps<"section"> & {
  application: Pick<Application, "monthlyIncome" | "monthlyRent" | "incomeSource">
}

// The scale runs to 5x so the 3x line sits at 60%, matching left-3/5 below.
const SCALE_MAX = 5

export function AffordabilityCheck({ application, className, ...props }: AffordabilityCheckProps) {
  const ratio = incomeToRent(application)
  const meets = meetsIncomeTarget(ratio)
  const leftAfterRent = application.monthlyIncome - application.monthlyRent

  return (
    <section
      aria-labelledby="affordability-heading"
      className={cn("flex flex-col gap-4 rounded-xl border bg-card p-4", className)}
      {...props}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h2 id="affordability-heading" className="text-sm text-muted-foreground">
            Income compared with rent
          </h2>
          <p className="font-heading text-3xl font-semibold tracking-tight tabular-nums">
            {ratio}x <span className="text-base font-normal text-muted-foreground">the rent</span>
          </p>
        </div>
        <AffordabilityBadge ratio={ratio} />
      </div>

      <div className="flex flex-col gap-1.5">
        <div className="relative">
          <Meter
            value={ratio / SCALE_MAX}
            size="md"
            tone={meets ? "primary" : "warning"}
            label={`Income is ${ratio} times the rent`}
          />
          <span aria-hidden className="absolute -top-1 left-3/5 h-4 w-px bg-foreground" />
        </div>
        <div className="relative h-4 text-xs text-muted-foreground" aria-hidden>
          <span className="absolute left-0">0</span>
          <span className="absolute left-3/5 -translate-x-1/2">{INCOME_TO_RENT_TARGET}x</span>
          <span className="absolute right-0">{SCALE_MAX}x</span>
        </div>
      </div>

      <dl className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-3">
        <div className="flex flex-col gap-0.5">
          <dt className="text-muted-foreground">Income a month</dt>
          <dd className="font-medium">
            <MoneyAmount amount={application.monthlyIncome} />
          </dd>
        </div>
        <div className="flex flex-col gap-0.5">
          <dt className="text-muted-foreground">Rent a month</dt>
          <dd className="font-medium">
            <MoneyAmount amount={application.monthlyRent} />
          </dd>
        </div>
        <div className="flex flex-col gap-0.5">
          <dt className="text-muted-foreground">Left after rent</dt>
          <dd className="font-medium">
            <MoneyAmount amount={leftAfterRent} />
          </dd>
        </div>
      </dl>

      {application.incomeSource !== "employed" ? (
        <p className="text-sm text-muted-foreground">
          Not on a payslip, so check this against their M-Pesa or bank statement.
        </p>
      ) : null}
    </section>
  )
}
