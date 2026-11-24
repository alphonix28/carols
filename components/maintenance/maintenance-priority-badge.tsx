import { StatusBadge } from "@/components/shared/status-badge"
import type { MaintenancePriority } from "@/lib/types"

export type MaintenancePriorityBadgeProps = Omit<React.ComponentProps<typeof StatusBadge>, "tone" | "children"> & {
  priority: MaintenancePriority
}

// Normal jobs get no badge: marking everything makes nothing stand out.
export function MaintenancePriorityBadge({ priority, ...props }: MaintenancePriorityBadgeProps) {
  if (priority === "normal") return null
  return (
    <StatusBadge tone={priority === "emergency" ? "danger" : "warning"} {...props}>
      {priority === "emergency" ? "Emergency" : "High priority"}
    </StatusBadge>
  )
}
