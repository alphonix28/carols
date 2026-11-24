import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { MapPinIcon } from "lucide-react"

import { PageContainer } from "@/components/layout/page-container"
import { BackLink } from "@/components/shared/back-link"
import { Illustration } from "@/components/shared/illustration"
import {
  PageHeader,
  PageHeaderDescription,
  PageHeaderTitle,
} from "@/components/shared/page-header"
import { UnitBoard, type UnitCandidates } from "@/components/properties/unit-board"
import { TODAY } from "@/lib/sample-analytics"
import { properties } from "@/lib/sample-data"
import {
  allocationCandidates,
  canAllocate,
  findProperty,
  unitsForProperty,
} from "@/lib/units"

export function generateStaticParams() {
  return properties.map((property) => ({ id: property.id }))
}

export async function generateMetadata(props: PageProps<"/properties/[id]">): Promise<Metadata> {
  const { id } = await props.params
  return { title: findProperty(id)?.name ?? "Property" }
}

export default async function PropertyPage(props: PageProps<"/properties/[id]">) {
  const { id } = await props.params
  const property = findProperty(id)
  if (!property) notFound()

  const units = unitsForProperty(property.id)

  // Only what the allocate form shows goes to the browser.
  const candidates: UnitCandidates = Object.fromEntries(
    units.filter(canAllocate).map((unit) => {
      const { approved, waitingCount } = allocationCandidates(unit)
      return [
        unit.unitCode,
        {
          waitingCount,
          approved: approved.map((a) => ({
            id: a.id,
            name: a.applicantName,
            phone: a.phone,
            unitCode: a.unitCode,
            moveInDate: a.moveInDate,
          })),
        },
      ]
    })
  )

  return (
    <PageContainer>
      <BackLink href="/properties" className="-mb-4">
        Properties
      </BackLink>

      <PageHeader>
        <div className="flex items-center gap-4">
          <Illustration name={property.kind} size="lg" className="max-sm:size-16" priority />
          <div className="flex flex-col gap-1">
            <PageHeaderTitle>{property.name}</PageHeaderTitle>
            <PageHeaderDescription className="flex items-center gap-1">
              <MapPinIcon className="size-3.5 shrink-0" aria-hidden />
              {property.estate}, {property.county}
            </PageHeaderDescription>
          </div>
        </div>
      </PageHeader>

      <UnitBoard initialUnits={units} candidates={candidates} today={TODAY} />
    </PageContainer>
  )
}
