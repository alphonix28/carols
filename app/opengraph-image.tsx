import { renderShareImage, shareImageSize } from "@/lib/share-image"

export const alt = "Carols: rent, tenants and repairs for Kenyan landlords"
export const size = shareImageSize
export const contentType = "image/png"

export default function Image() {
  return renderShareImage({
    context: "For landlords and tenants",
    heading: "Rent, tenants and repairs in one place",
    details: ["M-Pesa rent tracking, tenant applications and repair requests."],
  })
}
