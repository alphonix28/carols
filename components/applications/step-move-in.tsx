import { FieldGroup } from "@/components/ui/field"
import { TextField } from "@/components/shared/text-field"
import type { StepProps } from "@/components/applications/step-props"

export function StepMoveIn({ unit, draft, errors, update }: StepProps) {
  return (
    <FieldGroup>
      <TextField
        id="moveInDate"
        label="When do you want to move in?"
        type="date"
        min={unit.availableFrom}
        value={draft.moveInDate}
        onValueChange={(value) => update("moveInDate", value)}
        error={errors.moveInDate}
      />
      <TextField
        id="occupants"
        label="How many people will live here, including you?"
        inputMode="numeric"
        pattern="[0-9]*"
        value={draft.occupants}
        onValueChange={(value) => update("occupants", value)}
        error={errors.occupants}
      />
    </FieldGroup>
  )
}
