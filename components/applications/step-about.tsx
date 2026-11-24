import { FieldGroup } from "@/components/ui/field"
import { SelectField } from "@/components/shared/select-field"
import { TextField } from "@/components/shared/text-field"
import type { StepProps } from "@/components/applications/step-props"
import type { ApplicationDraft } from "@/lib/validations/application"

const idTypes: { value: Exclude<ApplicationDraft["idType"], "">; label: string }[] = [
  { value: "national_id", label: "Kenyan National ID" },
  { value: "alien_id", label: "Alien ID" },
  { value: "passport", label: "Passport" },
]

export function StepAbout({ draft, errors, update }: StepProps) {
  const isNationalId = draft.idType === "national_id"
  return (
    <FieldGroup>
      <TextField
        id="fullName"
        label="Full name"
        description="As it is written on your ID"
        autoComplete="name"
        value={draft.fullName}
        onValueChange={(value) => update("fullName", value)}
        error={errors.fullName}
      />
      <SelectField
        id="idType"
        label="ID type"
        value={draft.idType}
        options={idTypes}
        onValueChange={(value) => update("idType", value as ApplicationDraft["idType"])}
        error={errors.idType}
      />
      <TextField
        id="idNumber"
        label={isNationalId ? "ID number" : "Document number"}
        inputMode={isNationalId ? "numeric" : "text"}
        autoComplete="off"
        value={draft.idNumber}
        onValueChange={(value) => update("idNumber", value)}
        error={errors.idNumber}
      />
      <TextField
        id="dateOfBirth"
        label="Date of birth"
        type="date"
        autoComplete="bday"
        value={draft.dateOfBirth}
        onValueChange={(value) => update("dateOfBirth", value)}
        error={errors.dateOfBirth}
      />
      <TextField
        id="phone"
        label="M-Pesa phone number"
        description="We send updates about your application to this number by SMS."
        type="tel"
        inputMode="tel"
        autoComplete="tel"
        placeholder="0712 345 678"
        value={draft.phone}
        onValueChange={(value) => update("phone", value)}
        error={errors.phone}
      />
      <TextField
        id="email"
        label="Email"
        optional
        type="email"
        inputMode="email"
        autoComplete="email"
        value={draft.email}
        onValueChange={(value) => update("email", value)}
        error={errors.email}
      />
    </FieldGroup>
  )
}
