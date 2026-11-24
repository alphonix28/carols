import { ListSkeleton } from "@/components/shared/list-skeleton"
import { PageHeaderSkeleton } from "@/components/shared/page-header-skeleton"
import { PageSkeleton } from "@/components/shared/page-skeleton"
import { StatRowSkeleton } from "@/components/shared/stat-row-skeleton"

export default function MaintenanceLoading() {
  return (
    <PageSkeleton label="Loading repairs">
      <PageHeaderSkeleton actions={1} />
      <StatRowSkeleton />
      <ListSkeleton rows={8} />
    </PageSkeleton>
  )
}
