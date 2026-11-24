import { PhoneIcon } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { MaintenancePriorityBadge } from "@/components/maintenance/maintenance-priority-badge"
import { MaintenanceStatusBadge } from "@/components/maintenance/maintenance-status-badge"
import { RequestFixer } from "@/components/maintenance/request-fixer"
import { formatDate, phoneHref } from "@/lib/format"
import { daysWaiting, isOpenRequest, maintenanceCategoryLabels, type MaintenanceListItem } from "@/lib/maintenance"
import { cn } from "@/lib/utils"

export type MaintenanceListProps = React.ComponentProps<"div"> & {
  requests: MaintenanceListItem[]
  /** ISO date used to say how long open jobs have waited. */
  today: string
}

function reportedText(request: MaintenanceListItem, today: string) {
  const by = request.reportedBy.role === "caretaker" ? `${request.reportedBy.name} (caretaker)` : request.reportedBy.name
  const base = `Reported ${formatDate(request.reportedAt)} by ${by}`
  if (!isOpenRequest(request)) return base
  const days = daysWaiting(request, today)
  return `${base}, ${days === 0 ? "today" : days === 1 ? "1 day ago" : `${days} days ago`}`
}

function Badges({ request }: { request: MaintenanceListItem }) {
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {isOpenRequest(request) ? <MaintenancePriorityBadge priority={request.priority} /> : null}
      <MaintenanceStatusBadge status={request.status} />
    </div>
  )
}

function CallFixer({ request }: { request: MaintenanceListItem }) {
  if (!request.fixer || !isOpenRequest(request)) return <span className="size-8 shrink-0" aria-hidden />
  return (
    <a
      href={phoneHref(request.fixer.phone)}
      className={cn(buttonVariants({ variant: "ghost", size: "icon-sm" }), "shrink-0")}
      aria-label={`Call ${request.fixer.name} about ${request.unitCode}`}
    >
      <PhoneIcon />
    </a>
  )
}

// Table from lg up; a stacked list below that so phones never scroll sideways.
export function MaintenanceList({ requests, today, className, ...props }: MaintenanceListProps) {
  return (
    <div className={cn("overflow-hidden rounded-xl border bg-card", className)} {...props}>
      <Table className="hidden lg:table">
        <TableHeader>
          <TableRow>
            <TableHead className="pl-4">Repair</TableHead>
            <TableHead>Unit</TableHead>
            <TableHead>Fixer</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="pr-4">
              <span className="sr-only">Call fixer</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {requests.map((request) => (
            <TableRow key={request.id}>
              <TableCell className="max-w-sm pl-4 whitespace-normal">
                <p className="font-medium break-words">{request.title}</p>
                <p className="text-xs text-muted-foreground">
                  {maintenanceCategoryLabels[request.category]}. {reportedText(request, today)}
                </p>
              </TableCell>
              <TableCell>
                {request.unitCode}
                <span className="block text-xs text-muted-foreground">{request.propertyName}</span>
              </TableCell>
              <TableCell className="max-w-56">
                <RequestFixer request={request} />
              </TableCell>
              <TableCell>
                <Badges request={request} />
              </TableCell>
              <TableCell className="pr-4 text-right">
                <CallFixer request={request} />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <ul className="divide-y lg:hidden">
        {requests.map((request) => (
          <li key={request.id} className="flex items-start gap-2 py-3 pr-2 pl-4">
            <div className="flex min-w-0 flex-1 flex-col gap-1.5">
              <p className="font-medium break-words">{request.title}</p>
              <p className="text-sm text-muted-foreground">
                {request.unitCode} {request.propertyName}, {maintenanceCategoryLabels[request.category].toLowerCase()}
              </p>
              <Badges request={request} />
              <RequestFixer request={request} />
              <p className="text-xs text-muted-foreground">{reportedText(request, today)}</p>
            </div>
            <CallFixer request={request} />
          </li>
        ))}
      </ul>
    </div>
  )
}
