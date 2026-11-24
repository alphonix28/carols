import { PageHeaderSkeleton } from "@/components/shared/page-header-skeleton"
import { PageSkeleton } from "@/components/shared/page-skeleton"
import { StatRowSkeleton } from "@/components/shared/stat-row-skeleton"
import { Skeleton } from "@/components/ui/skeleton"

export default function PropertyLoading() {
  return (
    <PageSkeleton label="Loading property">
      <PageHeaderSkeleton backLink />
      <StatRowSkeleton />
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-5 lg:grid-cols-8">
        {Array.from({ length: 24 }, (_, index) => (
          <Skeleton key={index} className="h-16 rounded-lg" />
        ))}
      </div>
    </PageSkeleton>
  )
}
