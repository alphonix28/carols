import { PageHeaderSkeleton } from "@/components/shared/page-header-skeleton"
import { PageSkeleton } from "@/components/shared/page-skeleton"
import { PanelSkeleton } from "@/components/shared/panel-skeleton"

export default function PropertiesLoading() {
  return (
    <PageSkeleton label="Loading properties">
      <PageHeaderSkeleton actions={1} />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }, (_, index) => (
          <PanelSkeleton key={index} lines={3} />
        ))}
      </div>
    </PageSkeleton>
  )
}
