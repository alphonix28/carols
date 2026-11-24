import { FileIcon } from "lucide-react"

import { DetailCard } from "@/components/shared/detail-card"
import { DetailList, DetailRow } from "@/components/shared/detail-list"
import { MoneyAmount } from "@/components/shared/money-amount"
import { PhoneLink } from "@/components/shared/phone-link"
import { idTypeLabels, incomeSourceLabels, yearsBetween } from "@/lib/applications"
import { formatDate } from "@/lib/format"
import type { Application } from "@/lib/types"
import { cn } from "@/lib/utils"

export type ApplicationDetailsProps = React.ComponentProps<"div"> & {
  application: Application
  /** ISO date used to work out the applicant's age. */
  today: string
}

export function ApplicationDetails({ application: a, today, className, ...props }: ApplicationDetailsProps) {
  return (
    <div className={cn("grid gap-4 sm:grid-cols-2", className)} {...props}>
      <DetailCard title="Applicant">
        <DetailList>
          <DetailRow term="Name">{a.applicantName}</DetailRow>
          <DetailRow term={idTypeLabels[a.idType]}>
            <span className="tabular-nums">{a.idNumber}</span>
          </DetailRow>
          <DetailRow term="Age">
            {yearsBetween(a.dateOfBirth, today)}, born {formatDate(a.dateOfBirth, "long")}
          </DetailRow>
          <DetailRow term="Phone">
            <PhoneLink phone={a.phone} />
          </DetailRow>
          <DetailRow term="Email">{a.email}</DetailRow>
        </DetailList>
      </DetailCard>

      <DetailCard title="Moving in">
        <DetailList>
          <DetailRow term="Unit">
            {a.unitCode}, {a.propertyName}
          </DetailRow>
          <DetailRow term="Rent">
            <MoneyAmount amount={a.monthlyRent} />
          </DetailRow>
          <DetailRow term="Move-in date">{formatDate(a.moveInDate, "long")}</DetailRow>
          <DetailRow term="People">{a.occupants}</DetailRow>
        </DetailList>
      </DetailCard>

      <DetailCard title="Income">
        <DetailList>
          <DetailRow term="Source">{incomeSourceLabels[a.incomeSource]}</DetailRow>
          <DetailRow term={a.incomeSource === "employed" ? "Employer" : "Work"}>{a.employer}</DetailRow>
          <DetailRow term="Per month">
            <MoneyAmount amount={a.monthlyIncome} />
          </DetailRow>
        </DetailList>
      </DetailCard>

      <DetailCard title="Where they live now">
        <DetailList>
          <DetailRow term="Area">
            {a.estate}, {a.county}
          </DetailRow>
          <DetailRow term="Landlord">{a.landlordName}</DetailRow>
          {a.landlordPhone ? (
            <DetailRow term="Landlord phone">
              <PhoneLink phone={a.landlordPhone} />
            </DetailRow>
          ) : null}
        </DetailList>
      </DetailCard>

      <DetailCard title="Next of kin">
        <DetailList>
          <DetailRow term="Name">{a.kinName}</DetailRow>
          <DetailRow term="Relationship">{a.kinRelationship}</DetailRow>
          <DetailRow term="Phone">
            <PhoneLink phone={a.kinPhone} />
          </DetailRow>
        </DetailList>
      </DetailCard>

      <DetailCard title="Documents">
        {a.documents.length > 0 ? (
          <ul className="flex flex-col gap-2 text-sm">
            {a.documents.map((document) => (
              <li key={document.fileName} className="flex items-start gap-2">
                <FileIcon className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden />
                <div className="flex min-w-0 flex-col">
                  <span>{document.label}</span>
                  <span className="truncate text-xs text-muted-foreground">
                    {document.fileName}, {document.size} KB
                  </span>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-muted-foreground">No documents added.</p>
        )}
      </DetailCard>
    </div>
  )
}
