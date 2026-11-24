import { NoticeCard } from "@/components/tenant/notice-card"
import type { Notice } from "@/lib/types"
import { cn } from "@/lib/utils"

export type NoticeListProps = React.ComponentProps<"ul"> & {
  notices: Notice[]
}

export function NoticeList({ notices, className, ...props }: NoticeListProps) {
  return (
    <ul className={cn("flex flex-col gap-3", className)} {...props}>
      {notices.map((notice) => (
        <li key={notice.id}>
          <NoticeCard notice={notice} size="sm" />
        </li>
      ))}
    </ul>
  )
}
