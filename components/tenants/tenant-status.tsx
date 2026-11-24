import { RentStatusBadge } from "@/components/payments/rent-status-badge"
import { MoveOutBadge } from "@/components/tenants/move-out-badge"
import type { Tenant } from "@/lib/types"
import { cn } from "@/lib/utils"

export type TenantStatusProps = React.ComponentProps<"div"> & {
  tenant: Pick<Tenant, "rentStatus" | "daysLate" | "moveOutDate">
}

export function TenantStatus({ tenant, className, ...props }: TenantStatusProps) {
  return (
    <div className={cn("flex flex-wrap items-center gap-1.5", className)} {...props}>
      <RentStatusBadge status={tenant.rentStatus} daysLate={tenant.daysLate} />
      {tenant.moveOutDate ? <MoveOutBadge moveOutDate={tenant.moveOutDate} /> : null}
    </div>
  )
}
