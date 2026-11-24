import { DetailCard } from "@/components/shared/detail-card"
import { DetailList, DetailRow } from "@/components/shared/detail-list"
import { MoneyAmount } from "@/components/shared/money-amount"
import { PhoneLink } from "@/components/shared/phone-link"
import { RequestFixer } from "@/components/maintenance/request-fixer"
import type { MaintenanceRequest } from "@/lib/types"

export type RequestJobProps = Omit<React.ComponentProps<typeof DetailCard>, "title" | "children"> & {
  request: Pick<MaintenanceRequest, "status" | "fixer" | "scheduledFor" | "completedAt" | "cost">
}

export function RequestJob({ request, ...props }: RequestJobProps) {
  const done = request.status === "completed"

  return (
    <DetailCard title="Fixer" {...props}>
      <div className="flex flex-col gap-3">
        <RequestFixer request={{ ...request, cost: null }} />
        {request.fixer ? (
          <DetailList>
            <DetailRow term="Phone">
              <PhoneLink phone={request.fixer.phone} />
            </DetailRow>
            {done ? (
              <DetailRow term="Cost">
                {request.cost !== null ? <MoneyAmount amount={request.cost} className="font-medium" /> : null}
              </DetailRow>
            ) : null}
          </DetailList>
        ) : null}
      </div>
    </DetailCard>
  )
}
