import Link from "next/link"
import { ChevronRightIcon } from "lucide-react"

import { MaintenanceStatusBadge } from "@/components/maintenance/maintenance-status-badge"
import { formatDate } from "@/lib/format"
import type { MaintenanceRequest } from "@/lib/types"
import { cn } from "@/lib/utils"

export type RepairListProps = React.ComponentProps<"ul"> & {
  repairs: MaintenanceRequest[]
}

// Each row opens the repair's status page; the whole row is the tap target.
export function RepairList({ repairs, className, ...props }: RepairListProps) {
  return (
    <ul className={cn("divide-y", className)} {...props}>
      {repairs.map((repair) => (
        <li key={repair.id}>
          <Link
            href={`/tenant/repairs/${repair.id}`}
            className="flex min-h-14 items-center gap-3 px-4 py-2.5 outline-none hover:bg-muted/50 focus-visible:bg-muted"
          >
            <div className="flex min-w-0 flex-1 flex-col gap-1.5">
              <p className="text-sm">{repair.title}</p>
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <MaintenanceStatusBadge status={repair.status} priority={repair.priority} />
                <span className="text-xs text-muted-foreground">Reported {formatDate(repair.reportedAt)}</span>
              </div>
            </div>
            <ChevronRightIcon className="size-4 shrink-0 text-muted-foreground" aria-hidden />
          </Link>
        </li>
      ))}
    </ul>
  )
}
