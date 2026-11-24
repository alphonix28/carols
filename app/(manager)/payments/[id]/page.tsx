import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { PageContainer } from "@/components/layout/page-container"
import { BackLink } from "@/components/shared/back-link"
import {
  PageHeader,
  PageHeaderActions,
  PageHeaderDescription,
  PageHeaderTitle,
} from "@/components/shared/page-header"
import { PaymentReceipt } from "@/components/payments/payment-receipt"
import { PrintReceiptButton } from "@/components/payments/print-receipt-button"
import { formatDate } from "@/lib/format"
import { allReceiptIds, findReceipt } from "@/lib/receipts"
import { SAMPLE_PAYBILL } from "@/lib/sample-data"

export function generateStaticParams() {
  return allReceiptIds().map((id) => ({ id }))
}

export async function generateMetadata(props: PageProps<"/payments/[id]">): Promise<Metadata> {
  const { id } = await props.params
  const receipt = findReceipt(id)
  return {
    title: receipt ? `Receipt, ${receipt.unitCode}, ${formatDate(receipt.paidOn)}` : "Receipt",
  }
}

export default async function PaymentReceiptPage(props: PageProps<"/payments/[id]">) {
  const { id } = await props.params
  const receipt = findReceipt(id)
  if (!receipt) notFound()

  return (
    <PageContainer className="print:max-w-none print:p-0">
      <div className="flex flex-col gap-2 print:hidden">
        <BackLink href="/payments">Payments</BackLink>
        <PageHeader>
          <div className="flex flex-col gap-1">
            <PageHeaderTitle>Payment from {receipt.tenantName ?? "previous tenant"}</PageHeaderTitle>
            <PageHeaderDescription>
              {receipt.unitCode}, {receipt.propertyName}. Received {formatDate(receipt.paidOn, "long")}
            </PageHeaderDescription>
          </div>
          <PageHeaderActions>
            <PrintReceiptButton />
          </PageHeaderActions>
        </PageHeader>
      </div>

      <PaymentReceipt receipt={receipt} paybill={SAMPLE_PAYBILL} />
    </PageContainer>
  )
}
