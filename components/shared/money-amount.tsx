import { cva, type VariantProps } from "class-variance-authority"

import { formatKES, formatKESCompact } from "@/lib/format"
import { cn } from "@/lib/utils"

const moneyAmountVariants = cva("tabular-nums whitespace-nowrap", {
  variants: {
    tone: {
      default: "",
      muted: "text-muted-foreground",
      owed: "text-destructive",
      settled: "text-success",
    },
  },
  defaultVariants: { tone: "default" },
})

export type MoneyAmountProps = React.ComponentProps<"span"> &
  VariantProps<typeof moneyAmountVariants> & {
    /** Whole shillings. */
    amount: number
    compact?: boolean
  }

export function MoneyAmount({ amount, compact, tone, className, ...props }: MoneyAmountProps) {
  return (
    <span
      className={cn(moneyAmountVariants({ tone }), className)}
      title={compact ? formatKES(amount) : undefined}
      {...props}
    >
      {compact ? `KES ${formatKESCompact(amount)}` : formatKES(amount)}
    </span>
  )
}
