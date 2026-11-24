import { DetailCard } from "@/components/shared/detail-card"
import { DetailList, DetailRow } from "@/components/shared/detail-list"
import { ApplicationStatusBadge } from "@/components/applications/application-status-badge"
import { screeningChecks } from "@/lib/applications"
import { formatDate } from "@/lib/format"
import type { Application } from "@/lib/types"

export type DecisionSummaryProps = Omit<React.ComponentProps<typeof DetailCard>, "title" | "children"> & {
  application: Pick<Application, "status" | "decidedAt" | "checksDone">
}

export function DecisionSummary({ application, ...props }: DecisionSummaryProps) {
  return (
    <DetailCard title="Decision" {...props}>
      <DetailList>
        <DetailRow term="Outcome">
          <ApplicationStatusBadge status={application.status} />
        </DetailRow>
        <DetailRow term="Decided">
          {application.decidedAt ? formatDate(application.decidedAt, "long") : null}
        </DetailRow>
        <DetailRow term="Checks done">
          {application.checksDone.length} of {screeningChecks.length}
        </DetailRow>
      </DetailList>
    </DetailCard>
  )
}
