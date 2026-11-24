import type { FieldErrors } from "@/lib/validations/settings"

/** What a sheet form's server action hands back. */
export type FormState =
  | { status: "idle" }
  | { status: "saved"; message: string; detail?: string }
  | { status: "error"; message: string; errors: FieldErrors }

export const idleForm: FormState = { status: "idle" }

export function fixFields(errors: FieldErrors): FormState {
  return { status: "error", message: "Fix the marked fields and try again.", errors }
}

export function formText(formData: FormData, key: string): string {
  const value = formData.get(key)
  return typeof value === "string" ? value : ""
}
