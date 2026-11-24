import { PageHeaderSkeleton } from "@/components/shared/page-header-skeleton"
import { PageSkeleton } from "@/components/shared/page-skeleton"
import { PanelSkeleton } from "@/components/shared/panel-skeleton"
import { StatRowSkeleton } from "@/components/shared/stat-row-skeleton"
import { Skeleton } from "@/components/ui/skeleton"

export default function ReportsLoading() {
  return (
    <PageSkeleton label="Loading reports">
      <PageHeaderSkeleton />
      <Skeleton className="h-9 w-full max-w-md" />
      <StatRowSkeleton />
      <PanelSkeleton lines={8} />
    </PageSkeleton>
  )
}
