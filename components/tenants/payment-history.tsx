import Link from "next/link"
import { ChevronRightIcon } from "lucide-react"

import { DetailCard } from "@/components/shared/detail-card"
import { MoneyAmount } from "@/components/shared/money-amount"
import { ShowMore } from "@/components/shared/show-more"
import { PaymentMethodMark } from "@/components/payments/payment-method-mark"
import { methodLabels } from "@/lib/analytics"
import { formatDate } from "@/lib/format"
import { receiptHref } from "@/lib/receipts"
import type { LedgerPayment } from "@/lib/sample-analytics"
import { cn } from "@/lib/utils"

export type PaymentHistoryProps = Omit<React.ComponentProps<typeof DetailCard>, "title" | "children"> & {
  payments: LedgerPayment[]
  /** Payments shown before "Show older". Six covers the last half year for most tenants. */
  visible?: number
}

function PaymentRows({ payments, className }: { payments: LedgerPayment[]; className?: string }) {
  return (
    <ul className={cn("divide-y", className)}>
      {payments.map((payment) => (
        <li key={`${payment.paidOn}-${payment.amount}-${payment.method}`}>
          <Link
            href={receiptHref(payment)}
            className="-mx-2 flex items-center gap-3 rounded-md px-2 py-2 outline-none hover:bg-muted/50 focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <PaymentMethodMark method={payment.method} />
            <div className="flex min-w-0 flex-1 flex-col">
              <span>{formatDate(payment.paidOn, "long")}</span>
              <span className="text-xs text-muted-foreground">{methodLabels[payment.method]}</span>
            </div>
            <MoneyAmount amount={payment.amount} className="font-medium" />
            <ChevronRightIcon className="size-4 shrink-0 text-muted-foreground" aria-hidden />
          </Link>
        </li>
      ))}
    </ul>
  )
}

// Long tenancies collect years of payments; the latest few answer most questions.
export function PaymentHistory({ payments, visible = 6, ...props }: PaymentHistoryProps) {
  const recent = payments.slice(0, visible)
  const older = payments.slice(visible)

  return (
    <DetailCard title="Payments" {...props}>
      {payments.length > 0 ? (
        <div className="-my-2 text-sm">
          <PaymentRows payments={recent} />
          {older.length > 0 ? (
            <ShowMore
              label={`${older.length} older ${older.length === 1 ? "payment" : "payments"}`}
              className="border-t pt-1"
            >
              <PaymentRows payments={older} className="border-t" />
            </ShowMore>
          ) : null}
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">No payments recorded since they moved in.</p>
      )}
    </DetailCard>
  )
}
