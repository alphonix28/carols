import type { Metadata } from "next"

import { EmptyState } from "@/components/shared/empty-state"
import { NoticeList } from "@/components/tenant/notice-list"
import { TenantPage } from "@/components/tenant/tenant-page"
import { TenantPageHeader } from "@/components/tenant/tenant-page-header"
import { tenantNotices } from "@/lib/sample-data"

export const metadata: Metadata = { title: "Notices" }

export default function TenantNoticesPage() {
  return (
    <TenantPage>
      <TenantPageHeader title="Notices" description="Messages from your landlord, newest first. Each one also comes by SMS." />
      {tenantNotices.length === 0 ? (
        <EmptyState
          illustration="letterbox"
          title="No notices"
          description="When your landlord posts a notice, like a water shut off, it shows here and comes by SMS."
        />
      ) : (
        <NoticeList notices={tenantNotices} />
      )}
    </TenantPage>
  )
}
