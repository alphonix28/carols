import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"

export type PageHeaderSkeletonProps = React.ComponentProps<"div"> & {
  /** Number of action buttons on the right. */
  actions?: number
  /** Show a back link above the title, as on detail pages. */
  backLink?: boolean
}

export function PageHeaderSkeleton({ actions = 0, backLink = false, className, ...props }: PageHeaderSkeletonProps) {
  return (
    <div className={cn("flex flex-col gap-2", className)} {...props}>
      {backLink ? <Skeleton className="h-4 w-24" /> : null}
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
        <div className="flex flex-col gap-2">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-4 w-72 max-w-full" />
        </div>
        {actions > 0 ? (
          <div className="flex gap-2">
            {Array.from({ length: actions }, (_, index) => (
              <Skeleton key={index} className="h-9 w-32" />
            ))}
          </div>
        ) : null}
      </div>
    </div>
  )
}
