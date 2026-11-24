import { CircleAlertIcon, RotateCwIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { PaybillDetails } from "@/components/tenant/paybill-details"
import { StepHeading } from "@/components/tenant/step-heading"
import { cn } from "@/lib/utils"

export type MpesaFailedProps = React.ComponentProps<"div"> & {
  title: string
  message: string
  paybill: string
  accountNumber: string
  onRetry: () => void
}

export function MpesaFailed({ title, message, paybill, accountNumber, onRetry, className, ...props }: MpesaFailedProps) {
  return (
    <div className={cn("flex flex-col gap-4", className)} {...props}>
      <div className="flex items-start gap-3">
        <CircleAlertIcon className="mt-0.5 size-6 shrink-0 text-destructive" aria-hidden />
        <div className="flex flex-col gap-1">
          <StepHeading>{title}</StepHeading>
          <p className="text-sm text-muted-foreground">{message}</p>
        </div>
      </div>
      <Button type="button" className="h-11 w-full" onClick={onRetry}>
        <RotateCwIcon data-icon="inline-start" />
        Try again
      </Button>
      <div className="flex flex-col gap-3 rounded-lg border p-3">
        <p className="text-sm">Or pay from the M-Pesa menu: Lipa na M-Pesa, then Pay Bill.</p>
        <PaybillDetails paybill={paybill} accountNumber={accountNumber} />
      </div>
    </div>
  )
}
