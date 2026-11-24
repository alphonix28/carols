import Link from "next/link"
import { ChevronRightIcon } from "lucide-react"

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { EmptyState } from "@/components/shared/empty-state"
import { AffordabilityBadge } from "@/components/applications/affordability-badge"
import { ApplicationStatusBadge } from "@/components/applications/application-status-badge"
import { incomeToRent, isOpen, screeningChecks } from "@/lib/applications"
import { formatDate } from "@/lib/format"
import type { Application } from "@/lib/types"
import { cn } from "@/lib/utils"

export type ApplicationInboxProps = React.ComponentProps<"div"> & {
  applications: Application[]
}

function hrefFor(application: Application) {
  return `/applications/${application.id}`
}

function checksText(application: Application) {
  return `${application.checksDone.length} of ${screeningChecks.length} checks`
}

// Table from lg up: below that the sidebar leaves too little room for seven columns.
// The name is the link; its ::after stretches over the row so the whole row is a
// tap target without nesting interactive elements.
const rowLink = "outline-none after:absolute after:inset-0 focus-visible:underline"

export function ApplicationInbox({ applications, className, ...props }: ApplicationInboxProps) {
  if (applications.length === 0) {
    return (
      <EmptyState
        illustration="letterbox"
        title="No applications here"
        description="Share a unit's apply link on WhatsApp or your listing and new applications show up here."
        className={className}
        {...props}
      />
    )
  }

  return (
    <div className={cn("overflow-hidden rounded-xl border bg-card", className)} {...props}>
      <Table className="hidden lg:table">
        <TableHeader>
          <TableRow>
            <TableHead className="pl-4">Applicant</TableHead>
            <TableHead>Unit</TableHead>
            <TableHead className="text-right">Income to rent</TableHead>
            <TableHead className="hidden xl:table-cell">Move in</TableHead>
            <TableHead>Sent</TableHead>
            <TableHead>Checks</TableHead>
            <TableHead className="pr-4">Status</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {applications.map((application) => {
            const ratio = incomeToRent(application)
            return (
              <TableRow key={application.id} className="relative">
                <TableCell className="pl-4">
                  <Link href={hrefFor(application)} className={cn("font-medium", rowLink)}>
                    {application.applicantName}
                  </Link>
                </TableCell>
                <TableCell>
                  {application.unitCode}
                  <span className="text-muted-foreground"> {application.propertyName}</span>
                </TableCell>
                <TableCell className="text-right">
                  <span className="inline-flex items-center gap-2">
                    <span className="tabular-nums">{ratio}x</span>
                    <AffordabilityBadge ratio={ratio} />
                  </span>
                </TableCell>
                <TableCell className="hidden text-muted-foreground xl:table-cell">{formatDate(application.moveInDate)}</TableCell>
                <TableCell className="text-muted-foreground">{formatDate(application.submittedAt)}</TableCell>
                <TableCell className="text-muted-foreground tabular-nums">
                  {isOpen(application) ? checksText(application) : null}
                </TableCell>
                <TableCell className="pr-4">
                  <ApplicationStatusBadge status={application.status} />
                </TableCell>
              </TableRow>
            )
          })}
        </TableBody>
      </Table>

      <ul className="divide-y lg:hidden">
        {applications.map((application) => {
          const ratio = incomeToRent(application)
          return (
            <li key={application.id} className="relative flex items-center gap-3 px-4 py-3">
              <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                <div className="flex items-center justify-between gap-2">
                  <Link href={hrefFor(application)} className={cn("truncate font-medium", rowLink)}>
                    {application.applicantName}
                  </Link>
                  <ApplicationStatusBadge status={application.status} />
                </div>
                <p className="text-sm text-muted-foreground">
                  {application.unitCode}, sent {formatDate(application.submittedAt)}
                </p>
                <div className="flex items-center gap-2 text-sm">
                  <span className="tabular-nums">Income {ratio}x rent</span>
                  <AffordabilityBadge ratio={ratio} />
                </div>
              </div>
              <ChevronRightIcon className="size-4 shrink-0 text-muted-foreground" aria-hidden />
            </li>
          )
        })}
      </ul>
    </div>
  )
}
