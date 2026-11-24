import type { Metadata } from "next"

import { BackLink } from "@/components/shared/back-link"
import { RepairForm } from "@/components/tenant/repair-form"
import { TenantPage } from "@/components/tenant/tenant-page"
import { TenantPageHeader } from "@/components/tenant/tenant-page-header"
import { tenantAccount } from "@/lib/sample-data"

export const metadata: Metadata = { title: "Report a repair" }

export default function NewRepairPage() {
  return (
    <TenantPage>
      <BackLink href="/tenant/repairs">Repairs</BackLink>
      <TenantPageHeader
        title="Report a repair"
        description={`For ${tenantAccount.unitCode}, ${tenantAccount.propertyName}. For a fire or gas leak, call 999 first.`}
      />
      <RepairForm />
    </TenantPage>
  )
}
