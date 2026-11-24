import { Suspense } from "react"
import type { Metadata } from "next"
import Link from "next/link"

import { buttonVariants } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { PageContainer } from "@/components/layout/page-container"
import { PageHeader, PageHeaderDescription, PageHeaderTitle } from "@/components/shared/page-header"
import { EmptyState } from "@/components/shared/empty-state"
import { FilterLinks } from "@/components/shared/filter-links"
import { ListPagination } from "@/components/shared/list-pagination"
import { SampleDataNotice } from "@/components/shared/sample-data-notice"
import { SearchForm } from "@/components/shared/search-form"
import { TenantDirectory } from "@/components/tenants/tenant-directory"
import { TenantOverview } from "@/components/tenants/tenant-overview"
import { paginate, parsePage } from "@/lib/pagination"
import { TODAY } from "@/lib/sample-analytics"
import { properties } from "@/lib/sample-data"
import {
  countForTenantFilter,
  filterTenants,
  parseSearch,
  parseTenantFilter,
  tenantFilters,
  tenants,
  type TenantFilter,
} from "@/lib/tenants"

export const metadata: Metadata = { title: "Tenants" }

const filterLabels: Record<TenantFilter, string> = {
  all: "All tenants",
  owing: "Owe rent",
  paid: "Paid up",
  notice: "Moving out",
}

function tenantsHref(filter: TenantFilter, query: string) {
  const params = new URLSearchParams()
  if (filter !== "all") params.set("show", filter)
  if (query) params.set("q", query)
  const search = params.toString()
  return search ? `/tenants?${search}` : "/tenants"
}

async function FilteredTenants({ searchParams }: { searchParams: PageProps<"/tenants">["searchParams"] }) {
  const { show, q, page: pageParam } = await searchParams
  const active = parseTenantFilter(show)
  const query = parseSearch(q)
  const results = filterTenants(tenants, active, query)
  const page = paginate(results, parsePage(pageParam))

  return (
    <>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <FilterLinks
          aria-label="Filter tenants"
          active={active}
          options={tenantFilters.map((filter) => ({
            value: filter,
            label: filterLabels[filter],
            count: countForTenantFilter(tenants, filter, query),
            href: tenantsHref(filter, query),
          }))}
        />
        <SearchForm
          action="/tenants"
          label="Search tenants"
          placeholder="Name, unit or phone"
          defaultValue={query}
          keep={{ show: active === "all" ? undefined : active }}
        />
      </div>

      {results.length > 0 ? (
        <>
          <TenantDirectory tenants={page.items} />
          <ListPagination page={page} href={tenantsHref(active, query)} noun="tenants" />
        </>
      ) : (
        <EmptyState
          illustration="front-door"
          title="No tenants found"
          description={
            query
              ? `Nobody matches "${query}"${active === "all" ? "" : ` under ${filterLabels[active].toLowerCase()}`}. Check the spelling or search by unit code.`
              : `No tenants under ${filterLabels[active].toLowerCase()} right now.`
          }
        >
          <Link href="/tenants" className={buttonVariants({ variant: "outline" })}>
            Show all tenants
          </Link>
        </EmptyState>
      )}
    </>
  )
}

function DirectorySkeleton() {
  return (
    <div className="flex flex-col gap-3">
      <Skeleton className="h-9 w-full max-w-md" />
      <Skeleton className="h-96 w-full rounded-xl" />
    </div>
  )
}

export default function TenantsPage(props: PageProps<"/tenants">) {
  const owing = countForTenantFilter(tenants, "owing")
  const leaving = countForTenantFilter(tenants, "notice")

  return (
    <PageContainer>
      <PageHeader>
        <div className="flex flex-col gap-1">
          <PageHeaderTitle>Tenants</PageHeaderTitle>
          <PageHeaderDescription>
            {tenants.length} tenants in {properties.length} properties, {owing} owe rent
            {leaving > 0 ? `, ${leaving} moving out` : null}
          </PageHeaderDescription>
        </div>
      </PageHeader>

      <SampleDataNotice />

      <TenantOverview tenants={tenants} today={TODAY} />

      <Suspense fallback={<DirectorySkeleton />}>
        <FilteredTenants searchParams={props.searchParams} />
      </Suspense>
    </PageContainer>
  )
}
