import { PageContainer } from "@/components/layout/page-container"
import { cn } from "@/lib/utils"

export type PageSkeletonProps = React.ComponentProps<typeof PageContainer> & {
  /** Read out by screen readers while the page loads, e.g. "Loading tenants". */
  label: string
}

/** Route-level loading frame. Matches PageContainer so content does not jump when it arrives. */
export function PageSkeleton({ label, className, children, ...props }: PageSkeletonProps) {
  return (
    <PageContainer aria-busy="true" className={cn(className)} {...props}>
      <p role="status" className="sr-only">
        {label}
      </p>
      {children}
    </PageContainer>
  )
}
