import { Suspense } from "react"
import type { Metadata } from "next"

import { Skeleton } from "@/components/ui/skeleton"
import { PageContainer } from "@/components/layout/page-container"
import { PageHeader, PageHeaderDescription, PageHeaderTitle } from "@/components/shared/page-header"
import { FilterLinks } from "@/components/shared/filter-links"
import { SampleDataNotice } from "@/components/shared/sample-data-notice"
import { CollectionsReport } from "@/components/reports/collections-report"
import { TaxReport } from "@/components/reports/tax-report"
import { VacancyReport } from "@/components/reports/vacancy-report"
import { formatDate } from "@/lib/format"
import {
  monthlyCollections,
  occupancySummary,
  parseReportKind,
  rentalIncomeTax,
  reportKinds,
  reportTitles,
  vacancyReport,
  type ReportKind,
} from "@/lib/reports"
import { TODAY } from "@/lib/sample-analytics"

export const metadata: Metadata = { title: "Reports" }

function downloadHref(kind: ReportKind) {
  return `/reports/download/${kind}`
}

async function ActiveReport({ searchParams }: { searchParams: PageProps<"/reports">["searchParams"] }) {
  const { report } = await searchParams
  const active = parseReportKind(report)

  return (
    <>
      <FilterLinks
        aria-label="Choose a report"
        active={active}
        options={reportKinds.map((kind) => ({
          value: kind,
          label: reportTitles[kind],
          href: kind === "tax" ? "/reports" : `/reports?report=${kind}`,
        }))}
      />
      {active === "tax" ? <TaxReport report={rentalIncomeTax()} downloadHref={downloadHref("tax")} /> : null}
      {active === "collections" ? (
        <CollectionsReport months={monthlyCollections()} downloadHref={downloadHref("collections")} />
      ) : null}
      {active === "vacancies" ? (
        <VacancyReport rows={vacancyReport()} occupancy={occupancySummary()} downloadHref={downloadHref("vacancies")} />
      ) : null}
    </>
  )
}

function ReportSkeleton() {
  return (
    <div className="flex flex-col gap-6">
      <Skeleton className="h-9 w-96 max-w-full" />
      <Skeleton className="h-28 w-full rounded-xl" />
      <Skeleton className="h-96 w-full rounded-xl" />
    </div>
  )
}

export default function ReportsPage(props: PageProps<"/reports">) {
  return (
    <PageContainer>
      <PageHeader>
        <div className="flex flex-col gap-1">
          <PageHeaderTitle>Reports</PageHeaderTitle>
          <PageHeaderDescription>
            Figures to file, keep or share, as of {formatDate(TODAY, "long")}. Each one downloads as a CSV for Excel or
            Google Sheets.
          </PageHeaderDescription>
        </div>
      </PageHeader>

      <SampleDataNotice />

      <Suspense fallback={<ReportSkeleton />}>
        <ActiveReport searchParams={props.searchParams} />
      </Suspense>
    </PageContainer>
  )
}
