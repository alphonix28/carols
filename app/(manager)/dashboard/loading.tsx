import { PageHeaderSkeleton } from "@/components/shared/page-header-skeleton"
import { PageSkeleton } from "@/components/shared/page-skeleton"
import { PanelSkeleton } from "@/components/shared/panel-skeleton"
import { StatRowSkeleton } from "@/components/shared/stat-row-skeleton"
import { Skeleton } from "@/components/ui/skeleton"

export default function DashboardLoading() {
  return (
    <PageSkeleton label="Loading dashboard" className="max-w-7xl">
      <PageHeaderSkeleton actions={2} />
      <Skeleton className="h-72 w-full rounded-xl" />
      <StatRowSkeleton />
      <div className="grid gap-6 lg:grid-cols-3">
        <PanelSkeleton lines={6} className="lg:col-span-2" />
        <PanelSkeleton lines={6} />
      </div>
    </PageSkeleton>
  )
}
