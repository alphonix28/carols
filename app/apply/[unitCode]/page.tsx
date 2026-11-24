import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { BrandHeader } from "@/components/layout/brand-header"
import { ApplicationWizard } from "@/components/applications/application-wizard"
import { formatDate, formatKES } from "@/lib/format"
import { findVacantUnit, vacantUnits } from "@/lib/sample-data"

export function generateStaticParams() {
  return vacantUnits.map((unit) => ({ unitCode: unit.unitCode }))
}

export async function generateMetadata(props: PageProps<"/apply/[unitCode]">): Promise<Metadata> {
  const { unitCode } = await props.params
  const unit = findVacantUnit(unitCode)
  if (!unit) return { title: `Apply for ${unitCode}` }

  const rooms = unit.bedrooms === 1 ? "1 bedroom" : `${unit.bedrooms} bedrooms`
  const title = `Apply for ${unit.unitCode}, ${unit.propertyName}`
  // WhatsApp shows this under the preview image, so lead with what renters scan for.
  const description = `${rooms} in ${unit.estate}. ${formatKES(unit.rent)} a month, available from ${formatDate(unit.availableFrom, "long")}.`
  return { title, description, openGraph: { title, description }, twitter: { card: "summary_large_image", title, description } }
}

export default async function ApplyPage(props: PageProps<"/apply/[unitCode]">) {
  const { unitCode } = await props.params
  const unit = findVacantUnit(unitCode)
  if (!unit) notFound()

  return (
    <>
      <BrandHeader subtitle={`Rental application, ${unit.propertyName}`} />
      <main className="mx-auto flex w-full max-w-xl flex-col px-4 pt-5 pb-8">
        <ApplicationWizard unit={unit} />
      </main>
    </>
  )
}
