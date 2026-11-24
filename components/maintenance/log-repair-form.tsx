"use client"

import { useState } from "react"

import { FieldGroup } from "@/components/ui/field"
import { ChoiceField } from "@/components/shared/choice-field"
import { FileField } from "@/components/shared/file-field"
import { FormSubmit } from "@/components/shared/form-submit"
import { SelectField } from "@/components/shared/select-field"
import { TextareaField } from "@/components/shared/textarea-field"
import { useSheetForm } from "@/hooks/use-sheet-form"
import { logRepair } from "@/lib/actions/maintenance"
import type { MaintenancePriority } from "@/lib/types"
import { MAX_PHOTO_BYTES } from "@/lib/validations/repair"

export type RepairOption = { value: string; label: string }

export type LogRepairFormProps = {
  units: RepairOption[]
  categories: RepairOption[]
}

const priorityOptions: { value: MaintenancePriority; label: string; description: string }[] = [
  { value: "emergency", label: "Emergency", description: "No water or power, flooding, a door that will not lock. Fix today." },
  { value: "high", label: "High", description: "Fix within 2 days" },
  { value: "normal", label: "Normal", description: "Book when a fixer is free" },
]

// The photo is checked and named here but not sent: server actions take 1 MB and phone photos
// are bigger. Once storage exists the browser uploads it straight there.
function dropPhoto(formData: FormData) {
  const photo = formData.get("photo")
  formData.delete("photo")
  if (photo instanceof File && photo.size > 0) {
    formData.set("photoName", photo.name)
    formData.set("photoSize", String(photo.size))
  }
}

export function LogRepairForm({ units, categories }: LogRepairFormProps) {
  const { state, errors, isPending, onSubmit } = useSheetForm(logRepair, dropPhoto)
  const [unitCode, setUnitCode] = useState("")
  const [category, setCategory] = useState("")
  const [priority, setPriority] = useState<MaintenancePriority>("normal")
  const [description, setDescription] = useState("")
  const [photo, setPhoto] = useState<File | null>(null)
  const photoTooBig = photo !== null && photo.size > MAX_PHOTO_BYTES

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-6" noValidate>
      <input type="hidden" name="priority" value={priority} />
      <FieldGroup>
        <SelectField
          id="unitCode"
          label="Unit"
          placeholder="Choose the unit"
          value={unitCode}
          onValueChange={setUnitCode}
          options={units}
          error={errors.unitCode}
        />
        <SelectField
          id="category"
          label="Kind of repair"
          value={category}
          onValueChange={setCategory}
          options={categories}
          error={errors.category}
        />
        <ChoiceField
          id="priority"
          legend="How urgent is it?"
          value={priority}
          onValueChange={setPriority}
          options={priorityOptions}
          error={errors.priority}
        />
        <TextareaField
          id="description"
          label="What is wrong"
          placeholder="Kitchen sink leaks under the cabinet"
          rows={3}
          maxLength={500}
          value={description}
          onValueChange={setDescription}
          error={errors.description}
        />
        <FileField
          id="photo"
          label="Photo"
          optional
          accept="image/*"
          file={photo}
          onFileChange={setPhoto}
          description="Helps the fixer bring the right parts."
          error={photoTooBig ? "Choose a photo smaller than 5 MB" : errors.photo}
        />
      </FieldGroup>

      <FormSubmit state={state} isPending={isPending} label="Log repair" pendingLabel="Logging" />
    </form>
  )
}
