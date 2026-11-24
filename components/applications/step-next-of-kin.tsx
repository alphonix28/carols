import { FieldGroup } from "@/components/ui/field"
import { TextField } from "@/components/shared/text-field"
import type { StepProps } from "@/components/applications/step-props"

export function StepNextOfKin({ draft, errors, update }: StepProps) {
  return (
    <FieldGroup>
      <p className="text-sm text-muted-foreground">
        Someone the landlord can call in an emergency. They are not a guarantor.
      </p>
      <TextField
        id="kinName"
        label="Full name"
        autoComplete="off"
        value={draft.kinName}
        onValueChange={(value) => update("kinName", value)}
        error={errors.kinName}
      />
      <TextField
        id="kinRelationship"
        label="How are you related?"
        placeholder="For example sister, father, friend"
        value={draft.kinRelationship}
        onValueChange={(value) => update("kinRelationship", value)}
        error={errors.kinRelationship}
      />
      <TextField
        id="kinPhone"
        label="Phone number"
        type="tel"
        inputMode="tel"
        autoComplete="off"
        placeholder="0712 345 678"
        value={draft.kinPhone}
        onValueChange={(value) => update("kinPhone", value)}
        error={errors.kinPhone}
      />
    </FieldGroup>
  )
}
