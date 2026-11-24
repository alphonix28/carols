"use client"

import { ErrorState } from "@/components/shared/error-state"
import "./globals.css"

// Replaces the root layout when that layout itself fails, so it brings its own
// document and styles. It skips the Satoshi font on purpose: the fewer things
// this page depends on, the more likely it renders.
export default function GlobalError({ error, retry }: { error: unknown; retry: () => void }) {
  return (
    <html lang="en-KE" className="h-full antialiased">
      <body className="min-h-full">
        <title>Something went wrong | Carols</title>
        <main className="mx-auto flex min-h-svh max-w-md flex-col justify-center px-4 py-10">
          <ErrorState
            error={error}
            retry={retry}
            title="Carols did not load"
            description="Something went wrong on our side. Your data is safe. Try again, and if it keeps happening, come back in a few minutes."
            className="flex-none"
          />
        </main>
      </body>
    </html>
  )
}
