import { Suspense } from "react"
import type { Metadata } from "next"

import { Skeleton } from "@/components/ui/skeleton"
import { PageContainer } from "@/components/layout/page-container"
import {
  PageHeader,
  PageHeaderDescription,
  PageHeaderTitle,
} from "@/components/shared/page-header"
import { FilterLinks } from "@/components/shared/filter-links"
import { ListPagination } from "@/components/shared/list-pagination"
import { SampleDataNotice } from "@/components/shared/sample-data-notice"
import { ApplicationInbox } from "@/components/applications/application-inbox"
import { ApplicationOverview } from "@/components/applications/application-overview"
import {
  applicationFilters,
  applicationsByWeek,
  averageDaysToDecide,
  countByApplicationStatus,
  countForApplicationFilter,
  filterApplications,
  parseApplicationFilter,
  type ApplicationFilter,
} from "@/lib/applications"
import { weeksEnding } from "@/lib/dates"
import { paginate, parsePage } from "@/lib/pagination"
import { TODAY } from "@/lib/sample-analytics"
import { applications } from "@/lib/sample-data"

export const metadata: Metadata = { title: "Applications" }

const filterLabels: Record<ApplicationFilter, string> = {
  open: "Waiting",
  new: "New",
  in_review: "Checking",
  approved: "Approved",
  declined: "Declined",
  all: "All",
}

function applicationsHref(filter: ApplicationFilter) {
  return filter === "open" ? "/applications" : `/applications?show=${filter}`
}

async function FilteredApplications({
  searchParams,
}: {
  searchParams: PageProps<"/applications">["searchParams"]
}) {
  const { show, page: pageParam } = await searchParams
  const active = parseApplicationFilter(show)
  const page = paginate(filterApplications(applications, active), parsePage(pageParam))

  return (
    <>
      <FilterLinks
        aria-label="Filter applications"
        active={active}
        options={applicationFilters.map((filter) => ({
          value: filter,
          label: filterLabels[filter],
          count: countForApplicationFilter(applications, filter),
          href: applicationsHref(filter),
        }))}
      />
      <ApplicationInbox applications={page.items} />
      <ListPagination page={page} href={applicationsHref(active)} noun="applications" />
    </>
  )
}

function InboxSkeleton() {
  return (
    <div className="flex flex-col gap-3">
      <Skeleton className="h-9 w-80" />
      <Skeleton className="h-72 w-full rounded-xl" />
    </div>
  )
}

export default function ApplicationsPage(props: PageProps<"/applications">) {
  const waiting = countForApplicationFilter(applications, "open")
  const weekStarts = weeksEnding(TODAY, 8)
  const perWeek = applicationsByWeek(applications, weekStarts)

  return (
    <PageContainer>
      <PageHeader>
        <div className="flex flex-col gap-1">
          <PageHeaderTitle>Applications</PageHeaderTitle>
          <PageHeaderDescription>
            {waiting} waiting for a decision, longest waiting first
          </PageHeaderDescription>
        </div>
      </PageHeader>

      <SampleDataNotice />

      <ApplicationOverview
        byStatus={countByApplicationStatus(applications)}
        timeToDecide={averageDaysToDecide(applications)}
        weeks={weekStarts.map((start, i) => ({ start, count: perWeek[i] }))}
      />

      <Suspense fallback={<InboxSkeleton />}>
        <FilteredApplications searchParams={props.searchParams} />
      </Suspense>
    </PageContainer>
  )
}
