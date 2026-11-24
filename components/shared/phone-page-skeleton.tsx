import { cva, type VariantProps } from "class-variance-authority"

import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"

const bodyVariants = cva("mx-auto flex w-full flex-col gap-4 px-4 py-5", {
  variants: { width: { md: "max-w-md", xl: "max-w-xl" } },
  defaultVariants: { width: "md" },
})

export type PhonePageSkeletonProps = React.ComponentProps<"div"> &
  VariantProps<typeof bodyVariants> & {
  label: string
  /** Draw a header bar. Off where a layout already renders the real header. */
  header?: boolean
  /** Height classes for each stacked card, top to bottom. */
  cards?: string[]
}

/** Loading frame for the narrow tenant and applicant screens: a header bar then stacked cards. */
export function PhonePageSkeleton({
  label,
  cards = ["h-40", "h-32", "h-32"],
  width,
  header = true,
  className,
  ...props
}: PhonePageSkeletonProps) {
  return (
    <div aria-busy="true" className={cn("flex flex-col", className)} {...props}>
      <p role="status" className="sr-only">
        {label}
      </p>
      {header ? (
        <div className="flex h-14 items-center gap-3 border-b px-4">
          <Skeleton className="size-8 rounded-full" />
          <Skeleton className="h-4 w-40" />
        </div>
      ) : null}
      <div className={bodyVariants({ width })}>
        <Skeleton className="h-7 w-36" />
        {cards.map((height, index) => (
          <Skeleton key={index} className={cn("w-full rounded-xl", height)} />
        ))}
      </div>
    </div>
  )
}
