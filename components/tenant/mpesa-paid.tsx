import Link from "next/link"
import { CircleCheckIcon } from "lucide-react"

import { Button, buttonVariants } from "@/components/ui/button"
import { DetailList, DetailRow } from "@/components/shared/detail-list"
import { MoneyAmount } from "@/components/shared/money-amount"
import { MpesaCode } from "@/components/tenant/mpesa-code"
import { StepHeading } from "@/components/tenant/step-heading"
import { formatDate } from "@/lib/format"
import type { TenantPayment } from "@/lib/sample-data"
import { cn } from "@/lib/utils"

export type MpesaPaidProps = React.ComponentProps<"div"> & {
  payment: TenantPayment
  onDone: () => void
}

export function MpesaPaid({ payment, onDone, className, ...props }: MpesaPaidProps) {
  return (
    <div className={cn("flex flex-col gap-4", className)} {...props}>
      <div className="flex items-start gap-3">
        <CircleCheckIcon className="mt-0.5 size-6 shrink-0 text-success" aria-hidden />
        <div className="flex flex-col gap-1">
          <StepHeading>Payment received</StepHeading>
          <p className="text-sm text-muted-foreground">M-Pesa will also send you an SMS with this code.</p>
        </div>
      </div>
      <DetailList>
        <DetailRow term="Amount">
          <MoneyAmount amount={payment.amount} className="font-medium" />
        </DetailRow>
        <DetailRow term="M-Pesa code">
          <MpesaCode code={payment.reference} />
        </DetailRow>
        <DetailRow term="Date">{formatDate(payment.paidAt, "long")}</DetailRow>
        <DetailRow term="You now owe">
          <MoneyAmount amount={payment.balanceAfter} tone={payment.balanceAfter > 0 ? "owed" : "settled"} className="font-medium" />
        </DetailRow>
      </DetailList>
      <div className="flex flex-col gap-2">
        <Button type="button" className="h-11 w-full" onClick={onDone}>
          Done
        </Button>
        <Link href={`/tenant/payments/${payment.id}`} className={cn(buttonVariants({ variant: "outline" }), "h-11 w-full")}>
          View receipt
        </Link>
      </div>
    </div>
  )
}
