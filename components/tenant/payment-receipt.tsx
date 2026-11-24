import { CircleCheckIcon } from "lucide-react"

import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { CopyButton } from "@/components/shared/copy-button"
import { DetailList, DetailRow } from "@/components/shared/detail-list"
import { MoneyAmount } from "@/components/shared/money-amount"
import { MpesaCode } from "@/components/tenant/mpesa-code"
import { methodLabels } from "@/lib/analytics"
import { formatDate, formatMonth, formatPhone } from "@/lib/format"
import type { TenantPayment } from "@/lib/sample-data"
import { cn } from "@/lib/utils"

export type PaymentReceiptProps = React.ComponentProps<typeof Card> & {
  payment: TenantPayment
  tenantName: string
  unitCode: string
  propertyName: string
  paybill: string
}

export function PaymentReceipt({
  payment,
  tenantName,
  unitCode,
  propertyName,
  paybill,
  className,
  ...props
}: PaymentReceiptProps) {
  const byMpesa = payment.method === "mpesa_prompt" || payment.method === "paybill"
  return (
    <Card className={cn(className)} {...props}>
      <CardHeader>
        <CardDescription className="flex items-center gap-1.5">
          <CircleCheckIcon className="size-4 text-success" aria-hidden />
          Payment received
        </CardDescription>
        <CardTitle>
          <h2>
            <MoneyAmount amount={payment.amount} className="font-heading text-3xl font-semibold tracking-tight" />
          </h2>
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <div className="flex items-center justify-between gap-3 rounded-lg bg-muted px-3 py-2">
          <div className="flex min-w-0 flex-col">
            <span className="text-xs text-muted-foreground">{byMpesa ? "M-Pesa confirmation code" : "Reference"}</span>
            <MpesaCode code={payment.reference} className="text-lg" />
          </div>
          <CopyButton value={payment.reference} label="confirmation code" className="h-10 px-3" />
        </div>
        <DetailList>
          <DetailRow term="Date">{formatDate(payment.paidAt, "long")}</DetailRow>
          <DetailRow term="Paid by">{tenantName}</DetailRow>
          {payment.phone ? <DetailRow term="From phone">{formatPhone(payment.phone)}</DetailRow> : null}
          <DetailRow term="How">{methodLabels[payment.method]}</DetailRow>
          {byMpesa ? (
            <DetailRow term="Paid to">
              Paybill {paybill}, account {unitCode}
            </DetailRow>
          ) : null}
          <DetailRow term="For">
            {formatMonth(payment.forMonth)} rent, {unitCode}, {propertyName}
          </DetailRow>
          <DetailRow term="Balance after">
            <MoneyAmount amount={payment.balanceAfter} tone={payment.balanceAfter > 0 ? "owed" : "settled"} />
          </DetailRow>
        </DetailList>
      </CardContent>
      {byMpesa ? (
        <CardFooter className="text-xs text-muted-foreground">
          M-Pesa also sent this code to you by SMS. Show it to your landlord if a payment is ever missing.
        </CardFooter>
      ) : null}
    </Card>
  )
}
