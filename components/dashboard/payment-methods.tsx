import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { MoneyAmount } from "@/components/shared/money-amount"
import { PaymentMethodMark } from "@/components/payments/payment-method-mark"
import { SegmentedBar } from "@/components/shared/segmented-bar"
import type { MethodShare } from "@/lib/analytics"
import { formatKES, formatPercent } from "@/lib/format"
import { cn } from "@/lib/utils"

const swatch = ["bg-series-1", "bg-series-2", "bg-series-3", "bg-series-4"] as const

export type PaymentMethodsProps = React.ComponentProps<typeof Card> & {
  methods: MethodShare[]
  monthName: string
}

export function PaymentMethods({ methods, monthName, className, ...props }: PaymentMethodsProps) {
  const total = methods.reduce((sum, m) => sum + m.amount, 0)
  const top = methods.reduce((best, m) => (m.amount > best.amount ? m : best), methods[0])
  const cashShare = methods.find((m) => m.method === "cash")?.share ?? 0

  return (
    <Card className={cn(className)} {...props}>
      <CardHeader>
        <CardTitle>How tenants paid</CardTitle>
        <CardDescription>
          {total > 0
            ? `${top.label} brought in ${formatPercent(top.share)} of ${monthName}'s rent.`
            : `No payments yet in ${monthName}.`}
          {cashShare > 0 ? ` Cash was ${formatPercent(cashShare)}, which needs a receipt by hand.` : null}
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        {total > 0 ? (
          <SegmentedBar
            aria-label={`Payments by method in ${monthName}`}
            parts={methods.map((m, i) => ({
              key: m.method,
              label: m.label,
              value: m.amount,
              detail: `${formatKES(m.amount)} from ${m.count} ${m.count === 1 ? "payment" : "payments"}`,
              slot: (i + 1) as 1 | 2 | 3 | 4,
            }))}
          />
        ) : null}
        <ul className="flex flex-col gap-2 text-sm">
          {methods.map((m, i) => (
            <li key={m.method} className="flex items-center gap-2">
              <span aria-hidden className={cn("size-2.5 shrink-0 rounded-xs", swatch[i])} />
              <PaymentMethodMark method={m.method} />
              <span className="flex min-w-0 flex-1 flex-col">
                <span>{m.label}</span>
                <span className="text-xs text-muted-foreground tabular-nums">
                  {m.count} {m.count === 1 ? "payment" : "payments"}
                </span>
              </span>
              <MoneyAmount amount={m.amount} className="w-24 text-right font-medium" />
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  )
}
