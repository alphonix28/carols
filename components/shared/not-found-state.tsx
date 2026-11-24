import Link from "next/link"

import { buttonVariants } from "@/components/ui/button"
import { EmptyState, type EmptyStateProps } from "@/components/shared/empty-state"

export type NotFoundStateProps = Omit<EmptyStateProps, "illustration" | "children"> & {
  illustration?: EmptyStateProps["illustration"]
  /** Where to go instead, usually the list the missing record would be in. */
  href: string
  linkLabel: string
}

// Shared body for every not-found.tsx: what is missing and one way out.
export function NotFoundState({ illustration = "letterbox", href, linkLabel, ...props }: NotFoundStateProps) {
  return (
    <EmptyState illustration={illustration} {...props}>
      <Link href={href} className={buttonVariants()}>
        {linkLabel}
      </Link>
    </EmptyState>
  )
}
