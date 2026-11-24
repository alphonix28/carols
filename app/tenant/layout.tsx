import { TenantHeader } from "@/components/layout/tenant-header"
import { TenantTabBar } from "@/components/tenant/tenant-tab-bar"
import { tenantAccount } from "@/lib/sample-data"

export default function TenantLayout({ children }: LayoutProps<"/tenant">) {
  return (
    <>
      <TenantHeader propertyName={tenantAccount.propertyName} unitCode={tenantAccount.unitCode} />
      {children}
      <TenantTabBar />
    </>
  )
}
