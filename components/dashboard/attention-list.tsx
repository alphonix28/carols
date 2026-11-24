import Link from "next/link"
import { FileTextIcon, WrenchIcon } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { AffordabilityBadge } from "@/components/applications/affordability-badge"
import { MaintenanceStatusBadge } from "@/components/maintenance/maintenance-status-badge"
import { incomeToRent } from "@/lib/applications"
import { formatDate } from "@/lib/format"
import type { Application, MaintenanceRequest } from "@/lib/types"
import { cn } from "@/lib/utils"

export type AttentionListProps = React.ComponentProps<typeof Card> & {
  requests: MaintenanceRequest[]
  applications: Application[]
  /** How many there are in all, when only the first few are passed in. */
  requestCount?: number
  applicationCount?: number
}

export function AttentionList({
  requests,
  applications,
  requestCount = requests.length,
  applicationCount = applications.length,
  className,
  ...props
}: AttentionListProps) {
  const moreRequests = requestCount > requests.length
  const moreApplications = applicationCount > applications.length
  return (
    <Card className={cn(className)} {...props}>
      <CardHeader>
        <CardTitle>Needs your attention</CardTitle>
        <CardDescription>
          {requestCount} repairs open, {applicationCount} applications to review
        </CardDescription>
      </CardHeader>
      <CardContent className="px-0">
        <ul className="divide-y">
          {requests.map((request) => (
            <li key={request.id} className="flex items-start gap-3 px-4 py-2.5">
              <WrenchIcon className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden />
              <div className="flex min-w-0 flex-1 flex-col gap-1">
                <p className="text-sm break-words">{request.title}</p>
                <p className="text-xs text-muted-foreground">
                  {request.unitCode}, reported {formatDate(request.reportedAt)}
                </p>
              </div>
              <MaintenanceStatusBadge status={request.status} priority={request.priority} />
            </li>
          ))}
          {applications.map((application) => {
            const ratio = incomeToRent(application)
            return (
              <li key={application.id} className="relative flex items-start gap-3 px-4 py-2.5 hover:bg-accent/50">
                <FileTextIcon className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden />
                <div className="flex min-w-0 flex-1 flex-col gap-1">
                  <Link
                    href={`/applications/${application.id}`}
                    className="text-sm outline-none after:absolute after:inset-0 focus-visible:underline"
                  >
                    {application.applicantName} applied for {application.unitCode}
                  </Link>
                  <p className="text-xs text-muted-foreground">
                    Income {ratio}x rent, sent {formatDate(application.submittedAt)}
                  </p>
                </div>
                <AffordabilityBadge ratio={ratio} />
              </li>
            )
          })}
        </ul>
      </CardContent>
      {moreRequests || moreApplications ? (
        <CardFooter className="flex flex-wrap gap-2">
          {moreRequests ? (
            <Link href="/maintenance" className={buttonVariants({ variant: "outline", size: "sm" })}>
              See all {requestCount} repairs
            </Link>
          ) : null}
          {moreApplications ? (
            <Link href="/applications" className={buttonVariants({ variant: "outline", size: "sm" })}>
              See all {applicationCount} applications
            </Link>
          ) : null}
        </CardFooter>
      ) : null}
    </Card>
  )
}
