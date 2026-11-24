import { PhonePageSkeleton } from "@/components/shared/phone-page-skeleton"

export default function TenantLoading() {
  return <PhonePageSkeleton header={false} label="Loading your home" cards={["h-44", "h-36", "h-32", "h-24"]} />
}
