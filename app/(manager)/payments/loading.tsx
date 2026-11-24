import { ListSkeleton } from "@/components/shared/list-skeleton"
import { PageHeaderSkeleton } from "@/components/shared/page-header-skeleton"
import { PageSkeleton } from "@/components/shared/page-skeleton"
import { StatRowSkeleton } from "@/components/shared/stat-row-skeleton"

export default function PaymentsLoading() {
  return (
    <PageSkeleton label="Loading rent roll">
      <PageHeaderSkeleton actions={2} />
      <StatRowSkeleton />
      <ListSkeleton rows={10} />
    </PageSkeleton>
  )
}
