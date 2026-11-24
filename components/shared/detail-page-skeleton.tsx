import { PageHeaderSkeleton } from "@/components/shared/page-header-skeleton"
import { PageSkeleton } from "@/components/shared/page-skeleton"
import { PanelSkeleton } from "@/components/shared/panel-skeleton"

export type DetailPageSkeletonProps = {
  label: string
  actions?: number
  className?: string
}

/** Back link, header, then a main column and a side column, as on tenant and application pages. */
export function DetailPageSkeleton({ label, actions = 0, className }: DetailPageSkeletonProps) {
  return (
    <PageSkeleton label={label} className={className}>
      <PageHeaderSkeleton backLink actions={actions} />
      <div className="grid items-start gap-4 lg:grid-cols-3">
        <div className="flex flex-col gap-4 lg:col-span-2">
          <PanelSkeleton lines={5} />
          <PanelSkeleton lines={4} />
        </div>
        <PanelSkeleton lines={4} />
      </div>
    </PageSkeleton>
  )
}
