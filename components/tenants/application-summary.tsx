import Link from "next/link"

import { DetailCard } from "@/components/shared/detail-card"
import { DetailList, DetailRow } from "@/components/shared/detail-list"
import { MoneyAmount } from "@/components/shared/money-amount"
import { PhoneLink } from "@/components/shared/phone-link"
import { idTypeLabels } from "@/lib/applications"
import type { Application } from "@/lib/types"

export type ApplicationSummaryProps = Omit<React.ComponentProps<typeof DetailCard>, "title" | "children"> & {
  application: Application
}

// What the landlord reaches for after move-in: who to call if the tenant goes
// quiet, and where they work. The rest stays on the application itself.
export function ApplicationSummary({ application: a, ...props }: ApplicationSummaryProps) {
  return (
    <DetailCard title="From their application" {...props}>
      <div className="flex flex-col gap-3">
        <DetailList>
          <DetailRow term={idTypeLabels[a.idType]}>
            <span className="tabular-nums">{a.idNumber}</span>
          </DetailRow>
          <DetailRow term="Email">{a.email}</DetailRow>
          <DetailRow term="Works at">{a.employer}</DetailRow>
          <DetailRow term="Income">
            <MoneyAmount amount={a.monthlyIncome} /> a month
          </DetailRow>
          <DetailRow term="Next of kin">
            {a.kinName} ({a.kinRelationship.toLowerCase()})
          </DetailRow>
          <DetailRow term="Kin phone">
            <PhoneLink phone={a.kinPhone} />
          </DetailRow>
        </DetailList>
        <Link
          href={`/applications/${a.id}`}
          className="self-start text-sm font-medium underline underline-offset-4"
        >
          Open application {a.reference}
        </Link>
      </div>
    </DetailCard>
  )
}
