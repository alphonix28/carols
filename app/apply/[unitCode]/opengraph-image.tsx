import { formatDate, formatKES } from "@/lib/format"
import { findVacantUnit, vacantUnits } from "@/lib/sample-data"
import { renderShareImage, shareImageSize } from "@/lib/share-image"

export const alt = "Unit to rent, with the monthly rent in KES"
export const size = shareImageSize
export const contentType = "image/png"

export function generateStaticParams() {
  return vacantUnits.map((unit) => ({ unitCode: unit.unitCode }))
}

export default async function Image({ params }: { params: Promise<{ unitCode: string }> }) {
  const { unitCode } = await params
  const unit = findVacantUnit(unitCode)

  // A stale or mistyped link still gets a branded card rather than a broken image.
  if (!unit) {
    return renderShareImage({ context: "Rental application", heading: "This unit is no longer listed" })
  }

  const bedrooms = unit.bedrooms === 1 ? "1 bedroom" : `${unit.bedrooms} bedrooms`
  return renderShareImage({
    context: "Rental application",
    heading: `${unit.propertyName}, ${unit.unitCode}`,
    details: [`${bedrooms}, ${unit.estate}`, `Available from ${formatDate(unit.availableFrom, "long")}`],
    highlight: `${formatKES(unit.rent)} a month`,
  })
}
