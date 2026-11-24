import { ListSkeleton } from "@/components/shared/list-skeleton"
import { PageHeaderSkeleton } from "@/components/shared/page-header-skeleton"
import { PageSkeleton } from "@/components/shared/page-skeleton"

export default function ApplicationsLoading() {
  return (
    <PageSkeleton label="Loading applications">
      <PageHeaderSkeleton />
      <ListSkeleton rows={8} />
    </PageSkeleton>
  )
}
