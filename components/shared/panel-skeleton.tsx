import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"

export type PanelSkeletonProps = React.ComponentProps<"div"> & {
  /** Number of text lines inside the panel. */
  lines?: number
}

/** Placeholder for a titled card such as DetailCard or a dashboard panel. */
export function PanelSkeleton({ lines = 4, className, children, ...props }: PanelSkeletonProps) {
  return (
    <div className={cn("flex flex-col gap-4 rounded-xl border p-4", className)} {...props}>
      <Skeleton className="h-5 w-36" />
      {children ?? (
        <div className="flex flex-col gap-3">
          {Array.from({ length: lines }, (_, index) => (
            <div key={index} className="flex items-center justify-between gap-4">
              <Skeleton className="h-4 w-28" />
              <Skeleton className="h-4 w-32" />
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
