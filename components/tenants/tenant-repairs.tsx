import Link from "next/link"

import { DetailCard } from "@/components/shared/detail-card"
import { ShowMore } from "@/components/shared/show-more"
import { MaintenanceStatusBadge } from "@/components/maintenance/maintenance-status-badge"
import { formatDate } from "@/lib/format"
import type { MaintenanceRequest } from "@/lib/types"

export type TenantRepairsProps = Omit<React.ComponentProps<typeof DetailCard>, "title" | "children"> & {
  requests: MaintenanceRequest[]
  /** Repairs shown before "Show older". */
  visible?: number
}

function RepairRows({ requests }: { requests: MaintenanceRequest[] }) {
  return (
    <ul className="flex flex-col gap-3">
      {requests.map((request) => (
        <li key={request.id} className="flex flex-col gap-1">
          <Link
            href={`/maintenance/${request.id}`}
            className="break-words underline-offset-4 hover:underline focus-visible:underline"
          >
            {request.title}
          </Link>
          <div className="flex flex-wrap items-center gap-2">
            <MaintenanceStatusBadge status={request.status} priority={request.priority} />
            <span className="text-xs text-muted-foreground">Reported {formatDate(request.reportedAt)}</span>
          </div>
        </li>
      ))}
    </ul>
  )
}

export function TenantRepairs({ requests, visible = 3, ...props }: TenantRepairsProps) {
  const recent = requests.slice(0, visible)
  const older = requests.slice(visible)

  return (
    <DetailCard title="Repairs" {...props}>
      {requests.length > 0 ? (
        <div className="flex flex-col gap-2 text-sm">
          <RepairRows requests={recent} />
          {older.length > 0 ? (
            <ShowMore label={`${older.length} older ${older.length === 1 ? "repair" : "repairs"}`}>
              <div className="pt-2">
                <RepairRows requests={older} />
              </div>
            </ShowMore>
          ) : null}
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">No repairs reported for this unit.</p>
      )}
    </DetailCard>
  )
}
