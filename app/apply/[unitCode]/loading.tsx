import { PhonePageSkeleton } from "@/components/shared/phone-page-skeleton"

export default function ApplyLoading() {
  return <PhonePageSkeleton label="Loading application form" cards={["h-12", "h-28", "h-72"]} width="xl" />
}
