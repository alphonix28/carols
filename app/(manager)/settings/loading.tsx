import { PageHeaderSkeleton } from "@/components/shared/page-header-skeleton"
import { PageSkeleton } from "@/components/shared/page-skeleton"
import { PanelSkeleton } from "@/components/shared/panel-skeleton"
import { Skeleton } from "@/components/ui/skeleton"

export default function SettingsLoading() {
  return (
    <PageSkeleton label="Loading settings">
      <PageHeaderSkeleton />
      <Skeleton className="h-9 w-full max-w-xl" />
      <PanelSkeleton lines={6} className="max-w-4xl" />
    </PageSkeleton>
  )
}
