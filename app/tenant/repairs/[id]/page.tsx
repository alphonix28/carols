import { Suspense } from "react"
import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { Card, CardContent } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { BackLink } from "@/components/shared/back-link"
import { MaintenanceStatusBadge } from "@/components/maintenance/maintenance-status-badge"
import { RepairDetails } from "@/components/tenant/repair-details"
import { RepairReportedNotice } from "@/components/tenant/repair-reported-notice"
import { RepairTimeline } from "@/components/tenant/repair-timeline"
import { TenantPage } from "@/components/tenant/tenant-page"
import { TenantPageHeader } from "@/components/tenant/tenant-page-header"
import { findTenantRepair, tenantRepairs } from "@/lib/sample-data"

export function generateStaticParams() {
  return tenantRepairs.map((repair) => ({ id: repair.id }))
}

export async function generateMetadata(props: PageProps<"/tenant/repairs/[id]">): Promise<Metadata> {
  const { id } = await props.params
  return { title: findTenantRepair(id)?.title ?? "Repair" }
}

// New reports have ids the build never saw, so the repair loads inside Suspense
// while the back link shows at once.
async function RepairStatus({ params, searchParams }: PageProps<"/tenant/repairs/[id]">) {
  const [{ id }, query] = await Promise.all([params, searchParams])
  const repair = findTenantRepair(id)
  if (!repair) notFound()

  return (
    <>
      {query.reported ? <RepairReportedNotice /> : null}
      <TenantPageHeader title={repair.title} description={`Reported by ${repair.reportedBy.name}`}>
        <MaintenanceStatusBadge status={repair.status} priority={repair.priority} />
      </TenantPageHeader>
      <Card size="sm">
        <CardContent>
          <RepairTimeline repair={repair} />
        </CardContent>
      </Card>
      <RepairDetails repair={repair} />
    </>
  )
}

export default function RepairStatusPage(props: PageProps<"/tenant/repairs/[id]">) {
  return (
    <TenantPage>
      <BackLink href="/tenant/repairs">Repairs</BackLink>
      <Suspense fallback={<Skeleton className="h-80 w-full rounded-xl" />}>
        <RepairStatus {...props} />
      </Suspense>
    </TenantPage>
  )
}
