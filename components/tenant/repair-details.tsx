import { DetailCard } from "@/components/shared/detail-card"
import { DetailList, DetailRow } from "@/components/shared/detail-list"
import { PhoneLink } from "@/components/shared/phone-link"
import { maintenanceCategoryLabels } from "@/lib/maintenance"
import type { TenantRepair } from "@/lib/sample-data"
import { repairVisitTimeLabels } from "@/lib/validations/tenant"

export type RepairDetailsProps = Omit<React.ComponentProps<typeof DetailCard>, "title" | "children"> & {
  repair: TenantRepair
}

export function RepairDetails({ repair, ...props }: RepairDetailsProps) {
  const visit = repairVisitTimeLabels[repair.bestTime]
  return (
    <DetailCard title="Details" {...props}>
      <DetailList>
        <DetailRow term="Type">{maintenanceCategoryLabels[repair.category]}</DetailRow>
        <DetailRow term="Problem">{repair.description}</DetailRow>
        <DetailRow term="Best time">
          {visit.label}, {visit.description.charAt(0).toLowerCase() + visit.description.slice(1)}
        </DetailRow>
        <DetailRow term="Photo">{repair.photoName}</DetailRow>
        {repair.fixer ? (
          <DetailRow term="Fixer">
            {repair.fixer.name}, <PhoneLink phone={repair.fixer.phone} className="text-primary underline" />
          </DetailRow>
        ) : null}
      </DetailList>
    </DetailCard>
  )
}
