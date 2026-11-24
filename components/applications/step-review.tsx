import { Button } from "@/components/ui/button"
import { FieldGroup, FieldSeparator } from "@/components/ui/field"
import { CheckboxField } from "@/components/shared/checkbox-field"
import { DetailList, DetailRow } from "@/components/shared/detail-list"
import type { ApplicationFiles, StepProps } from "@/components/applications/step-props"
import { idTypeLabels, incomeSourceLabels } from "@/lib/applications"
import { formatDate, formatKES, formatPhone, parseAmount } from "@/lib/format"

export type StepReviewProps = StepProps & {
  files: ApplicationFiles
  onEditStep: (step: number) => void
}


type ReviewSection = { step: number; title: string; rows: [string, string][] }

export function StepReview({ unit, draft, files, errors, update, onEditStep }: StepReviewProps) {
  const income = parseAmount(draft.monthlyIncome)
  const documents = [files.idFront, files.idBack, files.incomeProof].filter(Boolean).length

  const sections: ReviewSection[] = [
    {
      step: 0,
      title: "Moving in",
      rows: [
        ["Unit", unit.unitCode],
        ["Move-in date", draft.moveInDate ? formatDate(draft.moveInDate, "long") : ""],
        ["People", draft.occupants],
      ],
    },
    {
      step: 1,
      title: "About you",
      rows: [
        ["Name", draft.fullName],
        [draft.idType ? idTypeLabels[draft.idType] : "ID", draft.idNumber],
        ["Phone", formatPhone(draft.phone)],
        ...(draft.email ? ([["Email", draft.email]] as [string, string][]) : []),
      ],
    },
    {
      step: 2,
      title: "Where you live now",
      rows: [
        ["Area", [draft.estate, draft.county].filter(Boolean).join(", ")],
        ...(draft.landlordName
          ? ([["Landlord", [draft.landlordName, draft.landlordPhone && formatPhone(draft.landlordPhone)].filter(Boolean).join(", ")]] as [string, string][])
          : []),
      ],
    },
    {
      step: 3,
      title: "Income",
      rows: [
        [draft.incomeSource ? incomeSourceLabels[draft.incomeSource] : "Income", draft.employer],
        ["Per month", income ? formatKES(income) : ""],
      ],
    },
    {
      step: 4,
      title: "Next of kin",
      rows: [[draft.kinRelationship, `${draft.kinName}, ${formatPhone(draft.kinPhone)}`]],
    },
    {
      step: 5,
      title: "Documents",
      rows: [["Added", `${documents} ${documents === 1 ? "file" : "files"}`]],
    },
  ]

  return (
    <FieldGroup>
      <div className="flex flex-col divide-y rounded-xl border bg-card">
        {sections.map((section) => (
          <section key={section.title} className="flex flex-col gap-2 px-4 py-3">
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-sm font-medium">{section.title}</h3>
              <Button
                type="button"
                variant="link"
                size="sm"
                className="h-9 px-1"
                onClick={() => onEditStep(section.step)}
              >
                Change<span className="sr-only"> {section.title.toLowerCase()}</span>
              </Button>
            </div>
            <DetailList className="gap-1">
              {section.rows.map(([term, value]) => (
                <DetailRow key={term} term={term}>
                  {value}
                </DetailRow>
              ))}
            </DetailList>
          </section>
        ))}
      </div>

      <FieldSeparator />

      <CheckboxField
        id="consentData"
        checked={draft.consentData}
        onCheckedChange={(checked) => update("consentData", checked)}
        error={errors.consentData}
        label="I agree that Carols may store my details and documents and share them with the landlord of this unit, as the Data Protection Act 2019 allows."
        description="Your details are kept for 6 months if you are not offered the unit, then deleted. You can ask to see or delete them at any time."
      />
      <CheckboxField
        id="consentChecks"
        checked={draft.consentChecks}
        onCheckedChange={(checked) => update("consentChecks", checked)}
        error={errors.consentChecks}
        label="The landlord may call my employer, my current landlord and my next of kin to check what I have said."
      />
      <CheckboxField
        id="declaration"
        checked={draft.declaration}
        onCheckedChange={(checked) => update("declaration", checked)}
        error={errors.declaration}
        label="The details in this application are true."
      />
    </FieldGroup>
  )
}
