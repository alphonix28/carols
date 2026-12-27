import { Suspense } from "react"
import type { Metadata } from "next"

import { BrandHeader } from "@/components/layout/brand-header"
import { SignInFlow } from "@/components/auth/sign-in-flow"
import { WelcomeBack } from "@/components/auth/welcome-back"
import { ThemeToggle } from "@/components/shared/theme-toggle"
import { Skeleton } from "@/components/ui/skeleton"
import { SAMPLE_TENANT_ID_DIGITS } from "@/lib/accounts"
import { readRememberedAccount } from "@/lib/remembered-account"
import { tenantPhone } from "@/lib/sample-data"
import { sampleOrganisation } from "@/lib/settings"

export const metadata: Metadata = { title: "Sign in" }

const sampleNumbers = [
  { label: "I am a tenant", phone: tenantPhone },
  { label: "I am a landlord", phone: sampleOrganisation.phone },
]

async function SignInPanel() {
  const account = await readRememberedAccount()
  if (account) return <WelcomeBack account={account} />
  return <SignInFlow sampleNumbers={sampleNumbers} sampleIdDigits={SAMPLE_TENANT_ID_DIGITS} />
}

export default function SignInPage() {
  return (
    <>
      <BrandHeader subtitle="Rent, tenants and repairs">
        <ThemeToggle tone="onPrimary" />
      </BrandHeader>
      <main className="mx-auto flex w-full max-w-sm flex-col px-4 pt-6 pb-10">
        <Suspense fallback={<Skeleton className="h-64 w-full" />}>
          <SignInPanel />
        </Suspense>
      </main>
    </>
  )
}
