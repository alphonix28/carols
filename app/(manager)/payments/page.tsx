import { Suspense } from "react"
import type { Metadata } from "next"
import { DownloadIcon } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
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
import type { IllustrationName } from "@/components/shared/illustration"
import { SampleDataNotice } from "@/components/shared/sample-data-notice"
import { SendRemindersSheet } from "@/components/dashboard/send-reminders-sheet"
import { RecordPaymentSheet } from "@/components/payments/record-payment-sheet"
import { RentOverview } from "@/components/payments/rent-overview"
import { RentRoll } from "@/components/payments/rent-roll"
import { formatMonth } from "@/lib/format"
import { monthlyCollections } from "@/lib/reports"
import { paginate, parsePage } from "@/lib/pagination"
import { paymentTenants, reminderPreview } from "@/lib/reminders"
import {
  countForFilter,
  filterRentRoll,
  parseRentFilter,
  rentFilters,
  summarizeRentRoll,
  type RentFilter,
} from "@/lib/rent"
import { TODAY } from "@/lib/sample-analytics"
import { SAMPLE_MONTH, rentRoll } from "@/lib/sample-data"

export const metadata: Metadata = { title: "Payments" }

const filterLabels: Record<RentFilter, string> = {
  all: "All units",
  owing: "Owing",
  paid: "Paid",
  vacant: "Vacant",
}

const emptyRentRoll: Record<RentFilter, { illustration: IllustrationName; title: string; description: string }> = {
  all: {
    illustration: "apartments",
    title: "No units yet",
    description: "Add a property and its units, and each one gets a line here every month.",
  },
  owing: {
    illustration: "phone-paid",
    title: "Nobody owes rent",
    description: "Every tenant has paid in full this month.",
  },
  paid: {
    illustration: "ledger",
    title: "Nobody has paid in full yet",
    description: "Payments show up here as tenants pay by M-Pesa, bank or cash.",
  },
  vacant: {
    illustration: "front-door",
    title: "Every unit is let",
    description: "When a tenant moves out, the empty unit shows up here so you can allocate it.",
  },
}

function paymentsHref(filter: RentFilter) {
  return filter === "all" ? "/payments" : `/payments?show=${filter}`
}

async function FilteredRentRoll({ searchParams }: { searchParams: PageProps<"/payments">["searchParams"] }) {
  const { show, page: pageParam } = await searchParams
  const active = parseRentFilter(show)
  const owingCount = countForFilter(rentRoll, "owing")
  const rows = filterRentRoll(rentRoll, active)
  const page = paginate(rows, parsePage(pageParam))

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <FilterLinks
          aria-label="Filter units"
          active={active}
          options={rentFilters.map((filter) => ({
            value: filter,
            label: filterLabels[filter],
            count: countForFilter(rentRoll, filter),
            href: paymentsHref(filter),
          }))}
        />
        {owingCount > 0 ? (
          <SendRemindersSheet
            {...reminderPreview()}
            label={`SMS reminder to ${owingCount} ${owingCount === 1 ? "tenant" : "tenants"}`}
          />
        ) : null}
      </div>
      {rows.length > 0 ? (
        <>
          <RentRoll rows={page.items} />
          <ListPagination page={page} href={paymentsHref(active)} noun="units" />
        </>
      ) : (
        <EmptyState
          illustration={emptyRentRoll[active].illustration}
          title={emptyRentRoll[active].title}
          description={emptyRentRoll[active].description}
        />
      )}
    </>
  )
}

function RentRollSkeleton() {
  return (
    <div className="flex flex-col gap-3">
      <Skeleton className="h-9 w-72" />
      <Skeleton className="h-96 w-full rounded-xl" />
    </div>
  )
}

export default function PaymentsPage(props: PageProps<"/payments">) {
  return (
    <PageContainer>
      <PageHeader>
        <div className="flex flex-col gap-1">
          <PageHeaderTitle>Rent roll</PageHeaderTitle>
          <PageHeaderDescription>{formatMonth(SAMPLE_MONTH)}, longest overdue first</PageHeaderDescription>
        </div>
        <PageHeaderActions>
          {/* A plain link: the browser downloads the file, no JavaScript needed. */}
          <a href="/payments/export" download className={buttonVariants({ variant: "outline" })}>
            <DownloadIcon data-icon="inline-start" />
            Export
          </a>
          <RecordPaymentSheet tenants={paymentTenants()} today={TODAY} />
        </PageHeaderActions>
      </PageHeader>

      <SampleDataNotice />

      <RentOverview summary={summarizeRentRoll(rentRoll)} months={monthlyCollections().slice(-6)} month={SAMPLE_MONTH} />

      <Suspense fallback={<RentRollSkeleton />}>
        <FilteredRentRoll searchParams={props.searchParams} />
      </Suspense>
    </PageContainer>
  )
}
