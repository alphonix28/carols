import { StatusBadge, type StatusTone } from "@/components/shared/status-badge"
import type { MaintenancePriority, MaintenanceStatus } from "@/lib/types"

const statusTones: Record<MaintenanceStatus, StatusTone> = {
  new: "warning",
  scheduled: "info",
  in_progress: "info",
  completed: "success",
}

const statusLabels: Record<MaintenanceStatus, string> = {
  new: "New",
  scheduled: "Scheduled",
  in_progress: "Being fixed",
  completed: "Fixed",
}

export type MaintenanceStatusBadgeProps = Omit<React.ComponentProps<typeof StatusBadge>, "tone"> & {
  status: MaintenanceStatus
  priority?: MaintenancePriority
}

export function MaintenanceStatusBadge({ status, priority, ...props }: MaintenanceStatusBadgeProps) {
  // An emergency stays red until it is fixed, whatever stage it is at.
  const urgent = priority === "emergency" && status !== "completed"
  return (
    <StatusBadge tone={urgent ? "danger" : statusTones[status]} {...props}>
      {urgent ? `Emergency, ${statusLabels[status].toLowerCase()}` : statusLabels[status]}
    </StatusBadge>
  )
}
