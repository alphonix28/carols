import { StatusBadge, type StatusTone } from "@/components/shared/status-badge"
import { rentStatusLabels } from "@/lib/rent"
import type { RentStatus } from "@/lib/types"

const tones: Record<RentStatus, StatusTone> = {
  paid: "success",
  partial: "warning",
  unpaid: "warning",
  overdue: "danger",
  vacant: "neutral",
}

export type RentStatusBadgeProps = Omit<React.ComponentProps<typeof StatusBadge>, "tone"> & {
  status: RentStatus
  daysLate?: number
}

export function RentStatusBadge({ status, daysLate = 0, ...props }: RentStatusBadgeProps) {
  const showDays = daysLate > 0 && status !== "paid" && status !== "vacant"
  return (
    <StatusBadge tone={tones[status]} {...props}>
      {rentStatusLabels[status]}
      {showDays ? `, ${daysLate} days` : null}
    </StatusBadge>
  )
}
