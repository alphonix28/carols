import { Suspense } from "react"
import type { Metadata } from "next"

import { Skeleton } from "@/components/ui/skeleton"
import { PageContainer } from "@/components/layout/page-container"
import {
  PageHeader,
  PageHeaderActions,
  PageHeaderDescription,
  PageHeaderTitle,
} from "@/components/shared/page-header"
import { EmptyState } from "@/components/shared/empty-state"
import { FilterLinks } from "@/components/shared/filter-links"
import { ListPagination } from "@/components/shared/list-pagination"
import { SampleDataNotice } from "@/components/shared/sample-data-notice"
import { MoneyAmount } from "@/components/shared/money-amount"
import { MaintenanceList } from "@/components/maintenance/maintenance-list"
import { LogRepairSheet } from "@/components/maintenance/log-repair-sheet"
import { MaintenanceOverview } from "@/components/maintenance/maintenance-overview"
import { monthsEnding } from "@/lib/dates"
import { monthName } from "@/lib/format"
import {
  averageDaysToFix,
  countForMaintenanceFilter,
  countOpenByPriority,
  filterRequests,
  maintenanceCategoryLabels,
  maintenanceFilters,
  parseMaintenanceFilter,
  spendByMonth,
  summarizeRequests,
  withPropertyNames,
  type MaintenanceFilter,
  type MaintenanceSummary,
} from "@/lib/maintenance"
import { paginate, parsePage } from "@/lib/pagination"
import { TODAY } from "@/lib/sample-analytics"
import { SAMPLE_MONTH, maintenanceRequests } from "@/lib/sample-data"
import { findProperty, units } from "@/lib/units"

export const metadata: Metadata = { title: "Maintenance" }

const filterLabels: Record<MaintenanceFilter, string> = {
  open: "Open",
  new: "New",
  scheduled: "Scheduled",
  in_progress: "Being fixed",
  completed: "Fixed",
  all: "All",
}

const emptyText: Record<MaintenanceFilter, { title: string; description: string }> = {
  open: { title: "No open repairs", description: "Everything reported has been fixed. New requests from tenants and caretakers show up here." },
  new: { title: "No new requests", description: "Every repair has someone assigned to it." },
  scheduled: { title: "Nothing booked", description: "Repairs show here once a fixer has a date to come." },
  in_progress: { title: "Nothing being fixed right now", description: "Repairs show here once work has started." },
  completed: { title: "No fixed repairs yet", description: "Finished jobs and what they cost are kept here." },
  all: { title: "No repairs reported", description: "Requests from tenants and caretakers show up here." },
}

function maintenanceHref(filter: MaintenanceFilter) {
  return filter === "open" ? "/maintenance" : `/maintenance?show=${filter}`
}

async function FilteredRequests({ searchParams }: { searchParams: PageProps<"/maintenance">["searchParams"] }) {
  const { show, page: pageParam } = await searchParams
  const active = parseMaintenanceFilter(show)
  // Property names are looked up for the visible page only.
  const page = paginate(filterRequests(maintenanceRequests, active), parsePage(pageParam))

  return (
    <>
      <FilterLinks
        aria-label="Filter repairs"
        active={active}
        options={maintenanceFilters.map((filter) => ({
          value: filter,
          label: filterLabels[filter],
          count: countForMaintenanceFilter(maintenanceRequests, filter),
          href: maintenanceHref(filter),
        }))}
      />
      {page.total > 0 ? (
        <>
          <MaintenanceList requests={withPropertyNames(page.items)} today={TODAY} />
          <ListPagination page={page} href={maintenanceHref(active)} noun="repairs" />
        </>
      ) : (
        <EmptyState illustration="toolbox" {...emptyText[active]} />
      )}
    </>
  )
}

function ListSkeleton() {
  return (
    <div className="flex flex-col gap-3">
      <Skeleton className="h-9 w-full max-w-lg" />
      <Skeleton className="h-96 w-full rounded-xl" />
    </div>
  )
}

function Summary({ summary }: { summary: MaintenanceSummary }) {
  const parts = [`${summary.open} open`]
  if (summary.emergencies > 0) parts.push(`${summary.emergencies} ${summary.emergencies === 1 ? "emergency" : "emergencies"}`)
  if (summary.unassigned > 0) parts.push(`${summary.unassigned} with nobody assigned`)
  const month = monthName(SAMPLE_MONTH)
  return (
    <>
      {parts.join(", ")}.{" "}
      {summary.fixedThisMonth > 0 ? (
        <>
          <MoneyAmount amount={summary.spentThisMonth} /> spent on {summary.fixedThisMonth}{" "}
          {summary.fixedThisMonth === 1 ? "fix" : "fixes"} in {month}
        </>
      ) : (
        `Nothing fixed yet in ${month}`
      )}
    </>
  )
}

export default function MaintenancePage(props: PageProps<"/maintenance">) {
  const summary = summarizeRequests(maintenanceRequests, SAMPLE_MONTH)

  return (
    <PageContainer>
      <PageHeader>
        <div className="flex flex-col gap-1">
          <PageHeaderTitle>Maintenance</PageHeaderTitle>
          <PageHeaderDescription>
            <Summary summary={summary} />
          </PageHeaderDescription>
        </div>
        <PageHeaderActions>
          <LogRepairSheet
            units={units.map((unit) => ({
              value: unit.unitCode,
              label: `${unit.unitCode}, ${findProperty(unit.propertyId)?.name ?? ""}`,
            }))}
            categories={Object.entries(maintenanceCategoryLabels).map(([value, label]) => ({ value, label }))}
          />
        </PageHeaderActions>
      </PageHeader>

      <SampleDataNotice />

      <MaintenanceOverview
        openByPriority={countOpenByPriority(maintenanceRequests)}
        timeToFix={averageDaysToFix(maintenanceRequests)}
        spend={spendByMonth(maintenanceRequests, monthsEnding(SAMPLE_MONTH, 6))}
      />

      <Suspense fallback={<ListSkeleton />}>
        <FilteredRequests searchParams={props.searchParams} />
      </Suspense>
    </PageContainer>
  )
}
