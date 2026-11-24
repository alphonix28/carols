import { FieldGroup } from "@/components/ui/field"
import { ChoiceField } from "@/components/shared/choice-field"
import { TextField } from "@/components/shared/text-field"
import type { StepProps } from "@/components/applications/step-props"
import { formatKES, parseAmount } from "@/lib/format"
import type { ApplicationDraft } from "@/lib/validations/application"

type IncomeSource = Exclude<ApplicationDraft["incomeSource"], "">

const sources = [
  { value: "employed", label: "Employed", description: "You get a salary or wages" },
  { value: "self_employed", label: "Self-employed", description: "You run a business or work for yourself" },
  { value: "other", label: "Other", description: "Pension, family support or something else" },
] satisfies { value: IncomeSource; label: string; description: string }[]

const employerLabel: Record<IncomeSource | "", string> = {
  "": "Employer or business",
  employed: "Employer",
  self_employed: "Business name and what it does",
  other: "Where the money comes from",
}

export function StepIncome({ unit, draft, errors, update }: StepProps) {
  const income = parseAmount(draft.monthlyIncome)
  const ratio = income ? income / unit.rent : null

  return (
    <FieldGroup>
      <ChoiceField
        id="incomeSource"
        legend="How do you earn your income?"
        value={draft.incomeSource}
        options={sources}
        onValueChange={(value) => update("incomeSource", value)}
        error={errors.incomeSource}
      />
      <TextField
        id="employer"
        label={employerLabel[draft.incomeSource]}
        autoComplete="organization"
        value={draft.employer}
        onValueChange={(value) => update("employer", value)}
        error={errors.employer}
      />
      <TextField
        id="monthlyIncome"
        label="Monthly income in KES, before deductions"
        inputMode="numeric"
        placeholder="80,000"
        value={draft.monthlyIncome}
        onValueChange={(value) => update("monthlyIncome", value)}
        error={errors.monthlyIncome}
        description={
          ratio && !errors.monthlyIncome
            ? `That is ${ratio.toFixed(1)} times the rent of ${formatKES(unit.rent)}. Landlords usually look for about 3 times.`
            : "Include all regular income. You will add a pay slip or M-Pesa statement later."
        }
      />
    </FieldGroup>
  )
}
