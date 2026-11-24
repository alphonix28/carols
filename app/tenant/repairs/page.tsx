import type { Metadata } from "next"
import Link from "next/link"
import { PlusIcon } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import { EmptyState } from "@/components/shared/empty-state"
import { RepairList } from "@/components/tenant/repair-list"
import { TenantPage } from "@/components/tenant/tenant-page"
import { TenantPageHeader } from "@/components/tenant/tenant-page-header"
import { TenantSection } from "@/components/tenant/tenant-section"
import { isOpenRequest } from "@/lib/maintenance"
import { tenantRepairs } from "@/lib/sample-data"
import { cn } from "@/lib/utils"

export const metadata: Metadata = { title: "Repairs" }

export default function TenantRepairsPage() {
  const open = tenantRepairs.filter(isOpenRequest)
  const fixed = tenantRepairs.filter((repair) => !isOpenRequest(repair))

  return (
    <TenantPage>
      <TenantPageHeader title="Repairs" description="Everything you have reported for your house." />
      <Link href="/tenant/repairs/new" className={cn(buttonVariants(), "h-11 w-full")}>
        <PlusIcon data-icon="inline-start" />
        Report a repair
      </Link>
      {tenantRepairs.length === 0 ? (
        <EmptyState
          illustration="toolbox"
          title="No repairs reported"
          description="If something in your house is broken, report it here and your landlord gets it at once."
        />
      ) : (
        <>
          <TenantSection id="open-repairs" title={`Waiting to be fixed (${open.length})`}>
            {open.length > 0 ? (
              <RepairList repairs={open} className="rounded-xl bg-card ring-1 ring-foreground/10" />
            ) : (
              <p className="text-sm text-muted-foreground">Nothing waiting. Everything you reported is fixed.</p>
            )}
          </TenantSection>
          {fixed.length > 0 ? (
            <TenantSection id="fixed-repairs" title={`Fixed (${fixed.length})`}>
              <RepairList repairs={fixed} className="rounded-xl bg-card ring-1 ring-foreground/10" />
            </TenantSection>
          ) : null}
        </>
      )}
    </TenantPage>
  )
}
