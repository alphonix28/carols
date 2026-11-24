import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"

export type StatRowSkeletonProps = React.ComponentProps<"div"> & {
  count?: number
}

/** Placeholder for a row of figures such as KpiStrip or the overview cards. */
export function StatRowSkeleton({ count = 4, className, ...props }: StatRowSkeletonProps) {
  return (
    <div className={cn("grid grid-cols-2 gap-3 lg:grid-cols-4", className)} {...props}>
      {Array.from({ length: count }, (_, index) => (
        <div key={index} className="flex flex-col gap-2 rounded-xl border p-4">
          <Skeleton className="h-4 w-20" />
          <Skeleton className="h-7 w-28" />
        </div>
      ))}
    </div>
  )
}
