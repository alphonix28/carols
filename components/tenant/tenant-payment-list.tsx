import Link from "next/link"
import { ChevronRightIcon } from "lucide-react"

import { MoneyAmount } from "@/components/shared/money-amount"
import { PaymentMethodMark } from "@/components/payments/payment-method-mark"
import { methodLabels } from "@/lib/analytics"
import { formatDate, formatMonth } from "@/lib/format"
import type { TenantPayment } from "@/lib/sample-data"
import { cn } from "@/lib/utils"

export type TenantPaymentListProps = React.ComponentProps<"ul"> & {
  payments: TenantPayment[]
}

export function TenantPaymentList({ payments, className, ...props }: TenantPaymentListProps) {
  return (
    <ul className={cn("divide-y rounded-xl bg-card ring-1 ring-foreground/10", className)} {...props}>
      {payments.map((payment) => (
        <li key={payment.id}>
          <Link
            href={`/tenant/payments/${payment.id}`}
            className="flex min-h-14 items-center gap-3 px-4 py-2.5 text-sm outline-none hover:bg-muted/50 focus-visible:bg-muted"
          >
            <PaymentMethodMark method={payment.method} />
            <div className="flex min-w-0 flex-1 flex-col">
              <span>{formatDate(payment.paidAt, "long")}</span>
              <span className="text-xs text-muted-foreground">
                {methodLabels[payment.method]}, {formatMonth(payment.forMonth)} rent
              </span>
            </div>
            <MoneyAmount amount={payment.amount} className="font-medium" />
            <ChevronRightIcon className="size-4 shrink-0 text-muted-foreground" aria-hidden />
            <span className="sr-only">, view receipt</span>
          </Link>
        </li>
      ))}
    </ul>
  )
}
