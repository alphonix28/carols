import { Suspense } from "react"
import type { Metadata } from "next"
import { PlusIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { PageContainer } from "@/components/layout/page-container"
import {
  PageHeader,
  PageHeaderActions,
  PageHeaderDescription,
  PageHeaderTitle,
} from "@/components/shared/page-header"
import { ListPagination } from "@/components/shared/list-pagination"
import { PropertyList, type PropertyUnitSummary } from "@/components/properties/property-list"
import { UnitStatusLegend } from "@/components/properties/unit-status-legend"
import { paginate, parsePage } from "@/lib/pagination"
import { properties } from "@/lib/sample-data"
import { canAllocate, countUnits, units } from "@/lib/units"

export const metadata: Metadata = { title: "Properties" }

async function PagedProperties({ searchParams }: { searchParams: PageProps<"/properties">["searchParams"] }) {
  const { page: pageParam } = await searchParams
  const page = paginate(properties, parsePage(pageParam))
  const shown = new Set(page.items.map((property) => property.id))
  const unitsByProperty: Record<string, PropertyUnitSummary[]> = {}
  for (const unit of units) {
    if (!shown.has(unit.propertyId)) continue
    const list = unitsByProperty[unit.propertyId] ?? []
    list.push({ unitCode: unit.unitCode, status: unit.status })
    unitsByProperty[unit.propertyId] = list
  }

  return (
    <>
      <PropertyList properties={page.items} unitsByProperty={unitsByProperty} />
      <ListPagination page={page} href="/properties" noun="properties" />
    </>
  )
}

export default function PropertiesPage(props: PageProps<"/properties">) {
  const counts = countUnits(units)
  const free = units.filter(canAllocate).length

  return (
    <PageContainer>
      <PageHeader>
        <div className="flex flex-col gap-1">
          <PageHeaderTitle>Properties</PageHeaderTitle>
          <PageHeaderDescription>
            {properties.length} properties, {counts.occupied + counts.notice} of {counts.total} units let,{" "}
            {free} free to allocate
          </PageHeaderDescription>
        </div>
        <PageHeaderActions>
          <Button>
            <PlusIcon data-icon="inline-start" />
            Add property
          </Button>
        </PageHeaderActions>
      </PageHeader>

      <UnitStatusLegend counts={counts} hideEmpty aria-label="All units by status" />

      <Suspense fallback={<Skeleton className="h-72 w-full rounded-xl" />}>
        <PagedProperties searchParams={props.searchParams} />
      </Suspense>
    </PageContainer>
  )
}
