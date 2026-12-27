import type { Metadata } from "next"

import { SignOutButton } from "@/components/auth/sign-out-button"
import { BalanceCard } from "@/components/tenant/balance-card"
import { NoticeCard } from "@/components/tenant/notice-card"
import { PaybillCard } from "@/components/tenant/paybill-card"
import { RepairsCard } from "@/components/tenant/repairs-card"
import { TenantPage } from "@/components/tenant/tenant-page"
import { isOpenRequest } from "@/lib/maintenance"
import { tenantAccount, tenantNotices, tenantPhone, tenantRepairs } from "@/lib/sample-data"

export const metadata: Metadata = { title: "My home" }

// Four things only: balance, how to pay, repairs, latest notice
// (research/UX_PATTERNS.md section 5).
export default function TenantHomePage() {
  const account = tenantAccount
  const [latestNotice] = tenantNotices
  const firstName = account.tenantName.split(" ")[0]

  return (
    <TenantPage>
      <h1 className="font-heading text-xl font-semibold tracking-tight">Habari, {firstName}</h1>
      <BalanceCard account={account} phone={tenantPhone} />
      <PaybillCard paybill={account.paybill} accountNumber={account.accountNumber} />
      <RepairsCard requests={tenantRepairs.filter(isOpenRequest)} />
      {latestNotice ? <NoticeCard notice={latestNotice} href="/tenant/notices" /> : null}
      <SignOutButton />
    </TenantPage>
  )
}
