import { formatMonthShort } from "@/lib/format"
import { isCurrentMonth } from "@/lib/reports"
import { cn } from "@/lib/utils"

export type MonthLabelProps = Omit<React.ComponentProps<"span">, "children"> & {
  /** First day of the month. */
  month: string
}

// The running month is marked "so far" because its figures will still grow.
// On phones that note drops to its own line to keep money columns from overflowing.
export function MonthLabel({ month, className, ...props }: MonthLabelProps) {
  return (
    <span className={cn("whitespace-nowrap", className)} {...props}>
      {formatMonthShort(month)}
      {isCurrentMonth(month) ? (
        <span className="block text-xs text-muted-foreground sm:inline sm:text-sm"> so far</span>
      ) : null}
    </span>
  )
}
