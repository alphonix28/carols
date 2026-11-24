import Link from "next/link"

import { DetailCard } from "@/components/shared/detail-card"
import { AffordabilityBadge } from "@/components/applications/affordability-badge"
import { incomeToRent } from "@/lib/applications"
import { formatDate } from "@/lib/format"
import type { Application } from "@/lib/types"

export type OtherApplicantsProps = Omit<React.ComponentProps<typeof DetailCard>, "title" | "children"> & {
  unitCode: string
  applications: Application[]
}

// Several people often apply for one unit; seeing them side by side helps pick fairly.
export function OtherApplicants({ unitCode, applications, ...props }: OtherApplicantsProps) {
  return (
    <DetailCard title={`Also waiting for ${unitCode}`} {...props}>
      <ul className="-mx-2 flex flex-col">
        {applications.map((application) => {
          const ratio = incomeToRent(application)
          return (
            <li key={application.id} className="relative flex items-center justify-between gap-3 rounded-lg px-2 py-2 hover:bg-accent/50">
              <div className="flex min-w-0 flex-col">
                <Link
                  href={`/applications/${application.id}`}
                  className="truncate text-sm font-medium outline-none after:absolute after:inset-0 focus-visible:underline"
                >
                  {application.applicantName}
                </Link>
                <span className="text-xs text-muted-foreground tabular-nums">
                  {ratio}x rent, sent {formatDate(application.submittedAt)}
                </span>
              </div>
              <AffordabilityBadge ratio={ratio} />
            </li>
          )
        })}
      </ul>
    </DetailCard>
  )
}
