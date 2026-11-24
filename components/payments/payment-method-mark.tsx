import { BanknoteIcon, LandmarkIcon } from "lucide-react"

import { MpesaLogo } from "@/components/shared/mpesa-logo"
import type { PaymentMethod } from "@/lib/sample-analytics"
import { cn } from "@/lib/utils"

export type PaymentMethodMarkProps = React.ComponentProps<"span"> & {
  method: PaymentMethod
}

// A fixed-width slot so method names line up in a list whether the mark is a
// logo or an icon. Bank and cash have no single brand, so they get plain icons.
export function PaymentMethodMark({ method, className, ...props }: PaymentMethodMarkProps) {
  return (
    <span
      aria-hidden
      className={cn("inline-flex h-5 w-9 shrink-0 items-center justify-center text-muted-foreground", className)}
      {...props}
    >
      {method === "mpesa_prompt" || method === "paybill" ? (
        <MpesaLogo size="md" alt="" />
      ) : method === "bank" ? (
        <LandmarkIcon className="size-4" />
      ) : (
        <BanknoteIcon className="size-4" />
      )}
    </span>
  )
}
