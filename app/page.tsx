import type { Metadata } from "next"

import { BrandHeader } from "@/components/layout/brand-header"
import { SignInFlow } from "@/components/auth/sign-in-flow"
import { ThemeToggle } from "@/components/shared/theme-toggle"
import { tenantAccount } from "@/lib/sample-data"

export const metadata: Metadata = { title: "Sign in" }

export default function SignInPage() {
  return (
    <>
      <BrandHeader subtitle="Rent, tenants and repairs">
        <ThemeToggle tone="onPrimary" />
      </BrandHeader>
      <main className="mx-auto flex w-full max-w-sm flex-col px-4 pt-6 pb-10">
        <SignInFlow tenantHome={`${tenantAccount.propertyName}, ${tenantAccount.unitCode}`} />
      </main>
    </>
  )
}
