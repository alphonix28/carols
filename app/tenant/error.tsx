"use client"

import { ErrorState } from "@/components/shared/error-state"

export default function TenantError({ error, retry }: { error: unknown; retry: () => void }) {
  return (
    <main className="mx-auto flex max-w-md flex-col px-4 py-5">
      <ErrorState
        error={error}
        retry={retry}
        title="Your home page did not load"
        description="Something went wrong on our side. You can still pay rent through M-Pesa as usual. Try again in a few minutes."
      />
    </main>
  )
}
