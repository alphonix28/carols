import type { Metadata } from "next"

import { EmptyState } from "@/components/shared/empty-state"
import { BalanceCard } from "@/components/tenant/balance-card"
import { TenantPage } from "@/components/tenant/tenant-page"
import { TenantPageHeader } from "@/components/tenant/tenant-page-header"
import { TenantPaymentList } from "@/components/tenant/tenant-payment-list"
import { TenantSection } from "@/components/tenant/tenant-section"
import { tenantAccount, tenantPayments, tenantPhone } from "@/lib/sample-data"

export const metadata: Metadata = { title: "Payments" }

export default function TenantPaymentsPage() {
  return (
    <TenantPage>
      <TenantPageHeader title="Payments" description="Tap a payment to see its receipt." />
      <BalanceCard account={tenantAccount} phone={tenantPhone} />
      {tenantPayments.length === 0 ? (
        <EmptyState
          illustration="ledger"
          title="No payments yet"
          description="Your rent payments and their M-Pesa codes will show here once you pay."
        />
      ) : (
        <TenantSection id="payment-history" title="Payment history">
          <TenantPaymentList payments={tenantPayments} />
        </TenantSection>
      )}
    </TenantPage>
  )
}
