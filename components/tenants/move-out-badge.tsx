import { StatusBadge } from "@/components/shared/status-badge"
import { formatDate } from "@/lib/format"

export type MoveOutBadgeProps = Omit<React.ComponentProps<typeof StatusBadge>, "tone" | "children"> & {
  moveOutDate: string
}

export function MoveOutBadge({ moveOutDate, ...props }: MoveOutBadgeProps) {
  return (
    <StatusBadge tone="info" {...props}>
      Leaving {formatDate(moveOutDate)}
    </StatusBadge>
  )
}
