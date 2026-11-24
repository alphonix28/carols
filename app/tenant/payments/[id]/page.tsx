import { Suspense } from "react"
import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { Skeleton } from "@/components/ui/skeleton"
import { BackLink } from "@/components/shared/back-link"
import { PaymentReceipt } from "@/components/tenant/payment-receipt"
import { TenantPage } from "@/components/tenant/tenant-page"
import { TenantPageHeader } from "@/components/tenant/tenant-page-header"
import { formatDate } from "@/lib/format"
import { findTenantPayment, tenantAccount, tenantPayments } from "@/lib/sample-data"

export function generateStaticParams() {
  return tenantPayments.map((payment) => ({ id: payment.id }))
}

export async function generateMetadata(props: PageProps<"/tenant/payments/[id]">): Promise<Metadata> {
  const { id } = await props.params
  const payment = findTenantPayment(id)
  return { title: payment ? `Receipt, ${formatDate(payment.paidAt)}` : "Receipt" }
}

// Payments made in the app have ids the build never saw, so the receipt loads inside Suspense.
async function Receipt({ params }: { params: PageProps<"/tenant/payments/[id]">["params"] }) {
  const { id } = await params
  const payment = findTenantPayment(id)
  if (!payment) notFound()

  return (
    <PaymentReceipt
      payment={payment}
      tenantName={tenantAccount.tenantName}
      unitCode={tenantAccount.unitCode}
      propertyName={tenantAccount.propertyName}
      paybill={tenantAccount.paybill}
    />
  )
}

export default function PaymentReceiptPage(props: PageProps<"/tenant/payments/[id]">) {
  return (
    <TenantPage>
      <BackLink href="/tenant/payments">Payments</BackLink>
      <TenantPageHeader title="Receipt" />
      <Suspense fallback={<Skeleton className="h-96 w-full rounded-xl" />}>
        <Receipt params={props.params} />
      </Suspense>
    </TenantPage>
  )
}
