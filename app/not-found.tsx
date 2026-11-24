import type { Metadata } from "next"

import { NotFoundState } from "@/components/shared/not-found-state"

export const metadata: Metadata = { title: "Page not found" }

// Catches any URL no route matches, outside the manager shell, so it carries
// its own simple frame.
export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-svh max-w-md flex-col justify-center px-4 py-10">
      <NotFoundState
        title="We could not find that page"
        description="The link may be old or have a typing mistake. Check the address, or start again from the dashboard."
        href="/dashboard"
        linkLabel="Go to dashboard"
        className="flex-none"
      />
    </main>
  )
}
