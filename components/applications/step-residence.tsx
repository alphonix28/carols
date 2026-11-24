import { FieldGroup, FieldSeparator } from "@/components/ui/field"
import { SelectField } from "@/components/shared/select-field"
import { TextField } from "@/components/shared/text-field"
import type { StepProps } from "@/components/applications/step-props"
import { kenyanCounties } from "@/lib/data/kenyan-counties"

export function StepResidence({ draft, errors, update }: StepProps) {
  return (
    <FieldGroup>
      <SelectField
        id="county"
        label="County"
        placeholder="Choose your county"
        value={draft.county}
        options={kenyanCounties}
        onValueChange={(value) => update("county", value)}
        error={errors.county}
      />
      <TextField
        id="estate"
        label="Estate or area"
        placeholder="For example Kilimani"
        value={draft.estate}
        onValueChange={(value) => update("estate", value)}
        error={errors.estate}
      />
      <FieldSeparator />
      <p className="text-sm text-muted-foreground">
        If you rent now, the landlord may call your current landlord to ask how renting went.
      </p>
      <TextField
        id="landlordName"
        label="Current landlord or agent"
        optional
        autoComplete="off"
        value={draft.landlordName}
        onValueChange={(value) => update("landlordName", value)}
        error={errors.landlordName}
      />
      <TextField
        id="landlordPhone"
        label="Their phone number"
        optional
        type="tel"
        inputMode="tel"
        autoComplete="off"
        placeholder="0712 345 678"
        value={draft.landlordPhone}
        onValueChange={(value) => update("landlordPhone", value)}
        error={errors.landlordPhone}
      />
    </FieldGroup>
  )
}
