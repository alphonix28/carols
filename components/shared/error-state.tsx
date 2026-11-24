"use client"

import { useEffect } from "react"
import { RotateCwIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { EmptyState, type EmptyStateProps } from "@/components/shared/empty-state"

export type ErrorStateProps = Omit<EmptyStateProps, "illustration" | "title" | "description"> & {
  /** What the error boundary caught. Only its digest is shown, never the message. */
  error: unknown
  /** The boundary's retry(), which fetches and renders the segment again. */
  retry: () => void
  title?: string
  description?: React.ReactNode
}

// Server errors reach the browser with the message hidden and a digest that
// matches the server log. Showing it lets a landlord quote it when they call us.
function digestOf(error: unknown) {
  if (error instanceof Error && "digest" in error && typeof error.digest === "string") {
    return error.digest
  }
  return undefined
}

// Shared body for every error.tsx: what went wrong, a retry, and a reference.
// Extra actions (a link home, say) go in as children.
export function ErrorState({
  error,
  retry,
  title = "This page did not load",
  description = "Something went wrong on our side. Your data is safe. Try again, and if it keeps happening, come back in a few minutes.",
  children,
  ...props
}: ErrorStateProps) {
  useEffect(() => {
    console.error(error)
  }, [error])

  const digest = digestOf(error)

  return (
    <EmptyState
      role="alert"
      illustration="toolbox"
      title={title}
      description={
        <>
          {description}
          {digest ? (
            <span className="mt-2 block text-xs">
              Reference: <span className="font-mono">{digest}</span>
            </span>
          ) : null}
        </>
      }
      {...props}
    >
      <div className="flex flex-wrap justify-center gap-2">
        <Button onClick={() => retry()}>
          <RotateCwIcon aria-hidden />
          Try again
        </Button>
        {children}
      </div>
    </EmptyState>
  )
}
