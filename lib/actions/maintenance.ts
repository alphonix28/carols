"use server"

import { fixFields, formText, type FormState } from "@/lib/form-state"
import { maintenanceCategoryLabels } from "@/lib/maintenance"
import { findUnit } from "@/lib/units"
import { repairSchema } from "@/lib/validations/repair"
import { collectErrors } from "@/lib/validations/settings"

export async function logRepair(_previous: FormState, formData: FormData): Promise<FormState> {
  // Once sign-in exists, check here that this manager or caretaker looks after the unit.
  const parsed = repairSchema.safeParse({
    unitCode: formText(formData, "unitCode"),
    category: formText(formData, "category"),
    priority: formText(formData, "priority"),
    description: formText(formData, "description"),
    photoName: formText(formData, "photoName"),
    photoSize: formText(formData, "photoSize") || "0",
  })
  const errors = parsed.success ? {} : collectErrors(parsed.error.issues)
  const unit = findUnit(formText(formData, "unitCode"))
  if (!errors.unitCode && !unit) errors.unitCode = "This unit no longer exists. Choose another one"
  if (errors.photoSize) errors.photo = errors.photoSize
  if (!parsed.success || !unit || Object.keys(errors).length > 0) return fixFields(errors)

  const { category, priority, photoName } = parsed.data
  const photo = photoName ? " Photo attached." : ""
  const detail =
    priority === "emergency"
      ? `Marked as an emergency. Call a fixer today.${photo}`
      : `${maintenanceCategoryLabels[category]}, waiting for a fixer.${photo}`
  return { status: "saved", message: `Repair logged for ${unit.unitCode}`, detail }
}
