import Link from "next/link"

import { DetailCard } from "@/components/shared/detail-card"
import { DetailList, DetailRow } from "@/components/shared/detail-list"
import { PhoneLink } from "@/components/shared/phone-link"
import { formatDate } from "@/lib/format"
import { maintenanceCategoryLabels, type MaintenanceListItem } from "@/lib/maintenance"
import type { Tenant } from "@/lib/types"

const priorityLabels = { emergency: "Emergency", high: "High", normal: "Normal" } as const

export type RequestSummaryProps = Omit<React.ComponentProps<typeof DetailCard>, "title" | "children"> & {
  request: MaintenanceListItem
  /** Whoever rents the unit now. Null for a vacant unit. */
  tenant: Pick<Tenant, "id" | "name" | "phone"> | null
}

export function RequestSummary({ request, tenant, ...props }: RequestSummaryProps) {
  const reporter =
    request.reportedBy.role === "caretaker" ? `${request.reportedBy.name} (caretaker)` : request.reportedBy.name

  return (
    <DetailCard title="Request" {...props}>
      <DetailList>
        <DetailRow term="Unit">
          {request.unitCode}
          {request.propertyName ? `, ${request.propertyName}` : null}
        </DetailRow>
        <DetailRow term="Tenant">
          {tenant ? (
            <span className="flex flex-col">
              <Link href={`/tenants/${tenant.id}`} className="underline-offset-4 hover:underline">
                {tenant.name}
              </Link>
              <PhoneLink phone={tenant.phone} className="text-muted-foreground" />
            </span>
          ) : (
            <span className="text-muted-foreground">Unit is empty</span>
          )}
        </DetailRow>
        <DetailRow term="Category">{maintenanceCategoryLabels[request.category]}</DetailRow>
        <DetailRow term="Priority">{priorityLabels[request.priority]}</DetailRow>
        <DetailRow term="Reported">
          {formatDate(request.reportedAt, "long")} by {reporter}
        </DetailRow>
      </DetailList>
    </DetailCard>
  )
}
