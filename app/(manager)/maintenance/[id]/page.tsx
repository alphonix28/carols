import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { PhoneIcon } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import { PageContainer } from "@/components/layout/page-container"
import { BackLink } from "@/components/shared/back-link"
import {
  PageHeader,
  PageHeaderActions,
  PageHeaderDescription,
  PageHeaderTitle,
} from "@/components/shared/page-header"
import { MaintenancePriorityBadge } from "@/components/maintenance/maintenance-priority-badge"
import { MaintenanceStatusBadge } from "@/components/maintenance/maintenance-status-badge"
import { RequestJob } from "@/components/maintenance/request-job"
import { RequestReport } from "@/components/maintenance/request-report"
import { RequestSummary } from "@/components/maintenance/request-summary"
import { RequestTimeline } from "@/components/maintenance/request-timeline"
import { phoneHref } from "@/lib/format"
import { isOpenRequest, maintenanceCategoryLabels, withPropertyNames } from "@/lib/maintenance"
import { maintenanceRequests } from "@/lib/sample-data"
import { tenants } from "@/lib/tenants"

function findRequest(id: string) {
  const request = maintenanceRequests.find((r) => r.id === id)
  return request ? withPropertyNames([request])[0] : undefined
}

export function generateStaticParams() {
  return maintenanceRequests.map((request) => ({ id: request.id }))
}

export async function generateMetadata(props: PageProps<"/maintenance/[id]">): Promise<Metadata> {
  const { id } = await props.params
  const request = findRequest(id)
  return { title: request ? `${request.title}, ${request.unitCode}` : "Repair" }
}

export default async function MaintenanceRequestPage(props: PageProps<"/maintenance/[id]">) {
  const { id } = await props.params
  const request = findRequest(id)
  if (!request) notFound()

  const tenant = tenants.find((t) => t.unitCode === request.unitCode) ?? null
  const callFixer = request.fixer && isOpenRequest(request) ? request.fixer : null

  return (
    <PageContainer>
      <div className="flex flex-col gap-2">
        <BackLink href="/maintenance">Repairs</BackLink>
        <PageHeader>
          <div className="flex flex-col gap-1.5">
            <PageHeaderTitle className="break-words">{request.title}</PageHeaderTitle>
            <PageHeaderDescription>
              {request.unitCode}
              {request.propertyName ? `, ${request.propertyName}` : null}.{" "}
              {maintenanceCategoryLabels[request.category]}
            </PageHeaderDescription>
            <div className="flex flex-wrap items-center gap-1.5">
              {isOpenRequest(request) ? <MaintenancePriorityBadge priority={request.priority} /> : null}
              <MaintenanceStatusBadge status={request.status} />
            </div>
          </div>
          {callFixer ? (
            <PageHeaderActions>
              <a href={phoneHref(callFixer.phone)} className={buttonVariants({ variant: "outline" })}>
                <PhoneIcon data-icon="inline-start" />
                Call {callFixer.name}
              </a>
            </PageHeaderActions>
          ) : null}
        </PageHeader>
      </div>

      <div className="grid items-start gap-4 lg:grid-cols-3">
        <div className="flex flex-col gap-4 lg:col-span-2">
          <RequestReport request={request} />
          <RequestSummary request={request} tenant={tenant} />
        </div>

        <aside aria-label="Progress and fixer" className="flex flex-col gap-4">
          <RequestTimeline request={request} />
          <RequestJob request={request} />
        </aside>
      </div>
    </PageContainer>
  )
}
