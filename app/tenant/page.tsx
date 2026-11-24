import type { Metadata } from "next"

import { TenantHeader } from "@/components/layout/tenant-header"
import { BalanceCard } from "@/components/tenant/balance-card"
import { PaybillCard } from "@/components/tenant/paybill-card"
import { RepairsCard } from "@/components/tenant/repairs-card"
import { NoticeCard } from "@/components/tenant/notice-card"
import { tenantAccount, tenantNotices, tenantRequests } from "@/lib/sample-data"

export const metadata: Metadata = { title: "My home" }

// Four things only: balance, how to pay, repairs, latest notice
// (research/UX_PATTERNS.md section 5).
export default function TenantHomePage() {
  const account = tenantAccount
  const [latestNotice] = tenantNotices
  const firstName = account.tenantName.split(" ")[0]

  return (
    <>
      <TenantHeader propertyName={account.propertyName} unitCode={account.unitCode} />
      <main className="mx-auto flex max-w-md flex-col gap-4 px-4 py-5">
        <h1 className="font-heading text-xl font-semibold tracking-tight">Habari, {firstName}</h1>
        <BalanceCard account={account} />
        <PaybillCard paybill={account.paybill} accountNumber={account.accountNumber} />
        <RepairsCard requests={tenantRequests} />
        {latestNotice ? <NoticeCard notice={latestNotice} /> : null}
      </main>
    </>
  )
}
