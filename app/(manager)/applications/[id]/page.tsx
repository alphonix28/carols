import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { PhoneIcon } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import { PageContainer } from "@/components/layout/page-container"
import { BackLink } from "@/components/shared/back-link"
import {
  PageHeader,
  PageHeaderActions,
  PageHeaderDescription,
  PageHeaderTitle,
} from "@/components/shared/page-header"
import { AffordabilityCheck } from "@/components/applications/affordability-check"
import { ApplicationDetails } from "@/components/applications/application-details"
import { ApplicationNotes } from "@/components/applications/application-notes"
import { ApplicationStatusBadge } from "@/components/applications/application-status-badge"
import { DecisionPanel } from "@/components/applications/decision-panel"
import { DecisionSummary } from "@/components/applications/decision-summary"
import { OtherApplicants } from "@/components/applications/other-applicants"
import { isOpen } from "@/lib/applications"
import { formatDate, phoneHref } from "@/lib/format"
import { TODAY } from "@/lib/sample-analytics"
import { applications, findApplication } from "@/lib/sample-data"

export function generateStaticParams() {
  return applications.map((application) => ({ id: application.id }))
}

export async function generateMetadata(props: PageProps<"/applications/[id]">): Promise<Metadata> {
  const { id } = await props.params
  const application = findApplication(id)
  return { title: application ? `${application.applicantName}, ${application.unitCode}` : "Application" }
}

export default async function ApplicationPage(props: PageProps<"/applications/[id]">) {
  const { id } = await props.params
  const application = findApplication(id)
  if (!application) notFound()

  const firstName = application.applicantName.split(" ")[0]
  const others = applications.filter(
    (other) => other.id !== application.id && other.unitCode === application.unitCode && isOpen(other)
  )

  return (
    <PageContainer>
      <div className="flex flex-col gap-2">
        <BackLink href="/applications">Applications</BackLink>
        <PageHeader>
          <div className="flex flex-col gap-1">
            <div className="flex flex-wrap items-center gap-2">
              <PageHeaderTitle>{application.applicantName}</PageHeaderTitle>
              <ApplicationStatusBadge status={application.status} />
            </div>
            <PageHeaderDescription>
              Applied for {application.unitCode}, {application.propertyName} on{" "}
              {formatDate(application.submittedAt, "long")}. Reference{" "}
              <span className="font-medium text-foreground">{application.reference}</span>
            </PageHeaderDescription>
          </div>
          <PageHeaderActions>
            <a href={phoneHref(application.phone)} className={buttonVariants({ variant: "outline" })}>
              <PhoneIcon data-icon="inline-start" />
              Call {firstName}
            </a>
          </PageHeaderActions>
        </PageHeader>
      </div>

      <div className="grid items-start gap-4 lg:grid-cols-3">
        <div className="flex flex-col gap-4 lg:col-span-2">
          <AffordabilityCheck application={application} />
          <ApplicationDetails application={application} today={TODAY} />
        </div>

        <aside aria-label="Decision" className="flex flex-col gap-4 lg:sticky lg:top-6">
          {isOpen(application) ? (
            <DecisionPanel
              applicationId={application.id}
              firstName={firstName}
              checksDone={application.checksDone}
            />
          ) : (
            <DecisionSummary application={application} />
          )}
          <ApplicationNotes notes={application.notes} />
          {others.length > 0 ? <OtherApplicants unitCode={application.unitCode} applications={others} /> : null}
        </aside>
      </div>
    </PageContainer>
  )
}
