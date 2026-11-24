import { SmartphoneIcon } from "lucide-react"

import { Spinner } from "@/components/ui/spinner"
import { MoneyAmount } from "@/components/shared/money-amount"
import { PaybillDetails } from "@/components/tenant/paybill-details"
import { StepHeading } from "@/components/tenant/step-heading"
import { cn } from "@/lib/utils"

export type MpesaWaitingProps = React.ComponentProps<"div"> & {
  amount: number
  phone: string
  paybill: string
  accountNumber: string
}

export function MpesaWaiting({ amount, phone, paybill, accountNumber, className, ...props }: MpesaWaitingProps) {
  return (
    <div className={cn("flex flex-col gap-4", className)} {...props}>
      <div className="flex items-start gap-3">
        <SmartphoneIcon className="mt-0.5 size-6 shrink-0 text-primary" aria-hidden />
        <div className="flex flex-col gap-1">
          <StepHeading>Check your phone and enter your M-Pesa PIN</StepHeading>
          <p className="text-sm text-muted-foreground">
            We sent a prompt for <MoneyAmount amount={amount} className="font-medium text-foreground" /> to{" "}
            <span className="whitespace-nowrap tabular-nums text-foreground">{phone}</span>. Keep this page open.
          </p>
        </div>
      </div>
      <p role="status" className="flex items-center gap-2 text-sm text-muted-foreground">
        <Spinner aria-hidden />
        Waiting for M-Pesa to confirm. This can take up to a minute.
      </p>
      <details className="rounded-lg border px-3 py-2 text-sm">
        <summary className="min-h-10 cursor-pointer content-center font-medium">No prompt? Pay by Paybill instead</summary>
        <PaybillDetails paybill={paybill} accountNumber={accountNumber} className="pt-2 pb-1" />
      </details>
    </div>
  )
}
