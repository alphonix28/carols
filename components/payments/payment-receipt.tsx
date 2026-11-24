import Link from "next/link"

import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card"
import { CopyButton } from "@/components/shared/copy-button"
import { DetailList, DetailRow } from "@/components/shared/detail-list"
import { MoneyAmount } from "@/components/shared/money-amount"
import { PhoneLink } from "@/components/shared/phone-link"
import { PaymentMethodMark } from "@/components/payments/payment-method-mark"
import { methodLabels } from "@/lib/analytics"
import { formatDate, formatMonth } from "@/lib/format"
import { referenceLabel, type PaymentReceipt as Receipt } from "@/lib/receipts"
import { cn } from "@/lib/utils"

export type PaymentReceiptProps = React.ComponentProps<typeof Card> & {
  receipt: Receipt
  /** Shown in the footer for M-Pesa payments so the tenant can check where the money went. */
  paybill: string
}

function BalanceAfter({ receipt }: { receipt: Receipt }) {
  const month = formatMonth(receipt.period)
  if (receipt.balanceAfter > 0) {
    return (
      <span>
        <MoneyAmount amount={receipt.balanceAfter} tone="owed" className="font-medium" /> still owed for {month}
      </span>
    )
  }
  if (receipt.balanceAfter < 0) {
    return (
      <span>
        <MoneyAmount amount={-receipt.balanceAfter} tone="settled" className="font-medium" /> paid ahead, carried to
        next month
      </span>
    )
  }
  return <span className="text-success">Nothing owed for {month}</span>
}

// Laid out as a paper receipt so the same markup prints cleanly: the card edge,
// copy button and links drop away on paper.
export function PaymentReceipt({ receipt, paybill, className, ...props }: PaymentReceiptProps) {
  const mpesa = receipt.method === "mpesa_prompt" || receipt.method === "paybill"

  return (
    <Card className={cn("w-full max-w-xl print:max-w-none print:ring-0", className)} {...props}>
      <CardHeader className="gap-3 border-b pb-4">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <h2 className="font-heading text-base font-semibold">Rent receipt</h2>
          <span className="text-sm text-muted-foreground">{receipt.propertyName}</span>
        </div>
        <div className="flex flex-col gap-0.5">
          <MoneyAmount amount={receipt.amount} className="font-heading text-3xl font-semibold tracking-tight" />
          <span className="text-sm text-muted-foreground">
            Received {formatDate(receipt.paidOn, "long")}
          </span>
        </div>
      </CardHeader>

      <CardContent>
        <DetailList className="gap-2.5">
          <DetailRow term="From">
            {receipt.tenantName ? (
              <span className="flex flex-col">
                {receipt.tenantId ? (
                  <Link
                    href={`/tenants/${receipt.tenantId}`}
                    className="font-medium underline-offset-4 hover:underline print:no-underline"
                  >
                    {receipt.tenantName}
                  </Link>
                ) : (
                  <span className="font-medium">{receipt.tenantName}</span>
                )}
                {receipt.tenantPhone ? (
                  <PhoneLink phone={receipt.tenantPhone} className="text-muted-foreground" />
                ) : null}
              </span>
            ) : (
              "Previous tenant"
            )}
          </DetailRow>
          <DetailRow term="Unit">
            {receipt.unitCode}, {receipt.propertyName}
          </DetailRow>
          <DetailRow term="Rent for">{formatMonth(receipt.period)}</DetailRow>
          <DetailRow term="Paid by">
            <span className="flex items-center gap-1.5">
              <PaymentMethodMark method={receipt.method} className="-ml-2" />
              {methodLabels[receipt.method]}
            </span>
          </DetailRow>
          {receipt.reference ? (
            <DetailRow term={referenceLabel(receipt.method)}>
              <span className="flex flex-wrap items-center gap-2">
                <span className="font-mono font-medium">{receipt.reference}</span>
                <CopyButton
                  value={receipt.reference}
                  label={referenceLabel(receipt.method)}
                  variant="ghost"
                  size="xs"
                  className="print:hidden"
                />
              </span>
            </DetailRow>
          ) : null}
          <DetailRow term="Monthly rent">
            <MoneyAmount amount={receipt.rent} />
          </DetailRow>
          <DetailRow term="Balance after">
            <BalanceAfter receipt={receipt} />
          </DetailRow>
        </DetailList>
      </CardContent>

      <CardFooter className="text-xs text-muted-foreground">
        {mpesa
          ? `Paid to Paybill ${paybill}, account number ${receipt.unitCode}.`
          : receipt.method === "bank"
            ? "Paid into the landlord's bank account."
            : "Paid in cash and recorded by the landlord."}
      </CardFooter>
    </Card>
  )
}
