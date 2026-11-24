"use client"

import { BrandHeader } from "@/components/layout/brand-header"
import { ErrorState } from "@/components/shared/error-state"

export default function ApplyError({ error, retry }: { error: unknown; retry: () => void }) {
  return (
    <>
      <BrandHeader subtitle="Rental application" />
      <main className="mx-auto flex w-full max-w-xl flex-col px-4 pt-5 pb-8">
        <ErrorState
          error={error}
          retry={retry}
          title="The application form did not load"
          description="Something went wrong on our side. Nothing you typed has been sent yet. Try again in a few minutes."
        />
      </main>
    </>
  )
}
