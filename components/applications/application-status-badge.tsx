import { StatusBadge, type StatusTone } from "@/components/shared/status-badge"
import type { ApplicationStatus } from "@/lib/types"

const tones: Record<ApplicationStatus, StatusTone> = {
  new: "info",
  in_review: "warning",
  approved: "success",
  declined: "neutral",
}

export const applicationStatusLabels: Record<ApplicationStatus, string> = {
  new: "New",
  in_review: "Checking",
  approved: "Approved",
  declined: "Declined",
}

export type ApplicationStatusBadgeProps = Omit<React.ComponentProps<typeof StatusBadge>, "tone"> & {
  status: ApplicationStatus
}

export function ApplicationStatusBadge({ status, ...props }: ApplicationStatusBadgeProps) {
  return (
    <StatusBadge tone={tones[status]} {...props}>
      {applicationStatusLabels[status]}
    </StatusBadge>
  )
}
