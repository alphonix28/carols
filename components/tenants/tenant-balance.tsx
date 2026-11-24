import { MoneyAmount } from "@/components/shared/money-amount"
import { cn } from "@/lib/utils"

export type TenantBalanceProps = React.ComponentProps<"span"> & {
  balance: number
}

// "Paid up" reads faster than KES 0 when scanning a long list.
export function TenantBalance({ balance, className, ...props }: TenantBalanceProps) {
  if (balance > 0) {
    return <MoneyAmount amount={balance} tone="owed" className={cn("font-medium", className)} {...props} />
  }
  return (
    <span className={cn("text-muted-foreground", className)} {...props}>
      Paid up
    </span>
  )
}
