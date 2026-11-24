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
import { FilterLinks } from "@/components/shared/filter-links"
import { SampleDataNotice } from "@/components/shared/sample-data-notice"
import { StatusBadge } from "@/components/shared/status-badge"
import { ArrearsAging } from "@/components/dashboard/arrears-aging"
import { AttentionList } from "@/components/dashboard/attention-list"
import { CollectionHero } from "@/components/dashboard/collection-hero"
import { CollectionTrend } from "@/components/dashboard/collection-trend"
import { KpiStrip } from "@/components/dashboard/kpi-strip"
import { OwingList } from "@/components/dashboard/owing-list"
import { PaymentMethods } from "@/components/dashboard/payment-methods"
import { SendRemindersSheet } from "@/components/dashboard/send-reminders-sheet"
import { PropertyPerformance } from "@/components/dashboard/property-performance"
import { RecordPaymentSheet } from "@/components/payments/record-payment-sheet"
import { ALL_PROPERTIES, getDashboardData, parseScope, scopeOptions } from "@/lib/analytics"
import { formatDate } from "@/lib/format"
import { paymentTenants, reminderPreview } from "@/lib/reminders"
import { TODAY } from "@/lib/sample-analytics"

export const metadata: Metadata = { title: "Dashboard" }

async function DashboardBody({ searchParams }: { searchParams: PageProps<"/dashboard">["searchParams"] }) {
  const { property } = await searchParams
  const scope = parseScope(property)
  const data = getDashboardData(scope)
  const monthName = data.monthLabel.split(" ")[0]

  return (
    <>
      <FilterLinks
        aria-label="Show one property"
        active={scope}
        options={scopeOptions().map((option) => ({
          value: option.value,
          label: option.label,
          count: option.units,
          href: option.value === ALL_PROPERTIES ? "/dashboard" : `/dashboard?property=${option.value}`,
        }))}
      />

      <CollectionHero data={data} />

      <KpiStrip kpis={data.kpis} />

      <div className="grid gap-6 lg:grid-cols-3">
        <CollectionTrend data={data.trend} className="lg:col-span-2" />
        <PaymentMethods methods={data.methods} monthName={monthName} />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <PropertyPerformance rows={data.properties} className="lg:col-span-2" />
        <ArrearsAging buckets={data.aging} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {data.owing.length > 0 ? <OwingList rows={data.owing} totalOwing={data.owingCount} /> : null}
        {data.requestCount + data.applicationCount > 0 ? (
          <AttentionList
            requests={data.requests}
            requestCount={data.requestCount}
            applications={data.applications}
            applicationCount={data.applicationCount}
          />
        ) : null}
      </div>
    </>
  )
}

function DashboardSkeleton() {
  return (
    <div className="flex flex-col gap-6" aria-busy="true" aria-label="Loading dashboard">
      <Skeleton className="h-9 w-96 max-w-full" />
      <Skeleton className="h-96 w-full rounded-xl" />
      <Skeleton className="h-32 w-full rounded-xl" />
      <div className="grid gap-6 lg:grid-cols-3">
        <Skeleton className="h-80 rounded-xl lg:col-span-2" />
        <Skeleton className="h-80 rounded-xl" />
      </div>
    </div>
  )
}

export default function DashboardPage(props: PageProps<"/dashboard">) {
  return (
    <PageContainer className="max-w-7xl">
      <PageHeader>
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2">
            <PageHeaderTitle>Dashboard</PageHeaderTitle>
            <StatusBadge tone="info">Sample data</StatusBadge>
          </div>
          <PageHeaderDescription>
            As of {formatDate(TODAY, "long")}. Rent is due on the 1st and late after the 5th.
          </PageHeaderDescription>
        </div>
        <PageHeaderActions>
          <SendRemindersSheet {...reminderPreview()} />
          <RecordPaymentSheet tenants={paymentTenants()} today={TODAY} />
        </PageHeaderActions>
      </PageHeader>

      <Suspense fallback={<DashboardSkeleton />}>
        <DashboardBody searchParams={props.searchParams} />
      </Suspense>

      <SampleDataNotice />
    </PageContainer>
  )
}
