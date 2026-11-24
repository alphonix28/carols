import { StatusBadge, type StatusTone } from "@/components/shared/status-badge"
import type { UnitStatus } from "@/lib/types"
import { unitStatusLabels } from "@/lib/units"

export const unitStatusTones: Record<UnitStatus, StatusTone> = {
  occupied: "success",
  notice: "warning",
  reserved: "info",
  vacant: "danger",
  maintenance: "neutral",
}

export type UnitStatusBadgeProps = Omit<React.ComponentProps<typeof StatusBadge>, "tone"> & {
  status: UnitStatus
}

export function UnitStatusBadge({ status, ...props }: UnitStatusBadgeProps) {
  return (
    <StatusBadge tone={unitStatusTones[status]} {...props}>
      {unitStatusLabels[status]}
    </StatusBadge>
  )
}
