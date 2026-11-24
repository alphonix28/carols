import type { Metadata } from "next"

import { EmptyState } from "@/components/shared/empty-state"
import { ReloadButton } from "@/components/shared/reload-button"

export const metadata: Metadata = {
  title: "No connection",
  robots: { index: false },
}

// Shown by the service worker when a page cannot load. It must not depend on
// any data, since it is cached once and served with no network.
export default function OfflinePage() {
  return (
    <main className="mx-auto flex min-h-svh max-w-md flex-col justify-center px-4 py-10">
      <EmptyState
        illustration="phone-paid"
        title="You are offline"
        className="flex-none"
        description={
          <>
            Carols could not reach the internet. Check your data or Wi-Fi, then try again.{" "}
            <span className="whitespace-nowrap">M-Pesa</span> payments you made still go through.
          </>
        }
      >
        <ReloadButton />
      </EmptyState>
    </main>
  )
}
