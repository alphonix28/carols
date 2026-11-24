import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Meter } from "@/components/shared/meter"
import { MoneyAmount } from "@/components/shared/money-amount"
import type { AgingBucket } from "@/lib/analytics"
import { formatKES } from "@/lib/format"
import { cn } from "@/lib/utils"

export type ArrearsAgingProps = React.ComponentProps<typeof Card> & {
  buckets: AgingBucket[]
}

// A meter list: buckets keep their natural order (newest debt first), one hue,
// each bar measured against the total owed.
export function ArrearsAging({ buckets, className, ...props }: ArrearsAgingProps) {
  const total = buckets.reduce((sum, b) => sum + b.amount, 0)
  const old = buckets.slice(1).reduce((sum, b) => sum + b.amount, 0)

  return (
    <Card className={cn(className)} {...props}>
      <CardHeader>
        <CardTitle>How late the money is</CardTitle>
        <CardDescription>
          {total === 0
            ? "Nobody owes rent right now."
            : old > 0
              ? `${formatKES(old)} is more than a month late. Older debt is harder to collect.`
              : "All of it is less than a month late."}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ul className="flex flex-col gap-3">
          {buckets.map((bucket) => {
            const share = total ? bucket.amount / total : 0
            return (
              <li key={bucket.label} className="flex flex-col gap-1.5">
                <div className="flex items-baseline justify-between gap-2 text-sm">
                  <span>{bucket.label}</span>
                  <span className="flex items-baseline gap-2">
                    <span className="text-xs text-muted-foreground">
                      {bucket.tenants} {bucket.tenants === 1 ? "tenant" : "tenants"}
                    </span>
                    <MoneyAmount
                      amount={bucket.amount}
                      tone={bucket.amount ? "default" : "muted"}
                      className="font-medium"
                    />
                  </span>
                </div>
                <Meter value={share} tone="owed" />
              </li>
            )
          })}
        </ul>
      </CardContent>
    </Card>
  )
}
