import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"

export type ListSkeletonProps = React.ComponentProps<"div"> & {
  rows?: number
  /** Show the search and filter bar that sits above most lists. */
  toolbar?: boolean
}

/** Placeholder for tables and row lists (rent roll, tenant directory, inbox). */
export function ListSkeleton({ rows = 6, toolbar = true, className, ...props }: ListSkeletonProps) {
  return (
    <div className={cn("flex flex-col gap-3", className)} {...props}>
      {toolbar ? (
        <div className="flex flex-wrap gap-2">
          <Skeleton className="h-9 w-full max-w-sm" />
          <Skeleton className="h-9 w-48" />
        </div>
      ) : null}
      <div className="divide-y rounded-xl border">
        {Array.from({ length: rows }, (_, index) => (
          <div key={index} className="flex items-center gap-3 px-4 py-3">
            <Skeleton className="size-8 shrink-0 rounded-full" />
            <div className="flex min-w-0 flex-1 flex-col gap-1.5">
              <Skeleton className="h-4 w-40 max-w-full" />
              <Skeleton className="h-3 w-24" />
            </div>
            <Skeleton className="h-4 w-20 shrink-0" />
          </div>
        ))}
      </div>
    </div>
  )
}
