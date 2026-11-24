"use server"

import { formatKES } from "@/lib/format"
import { fixFields, formText, type FormState } from "@/lib/form-state"
import { properties } from "@/lib/sample-data"
import { propertySchema } from "@/lib/validations/property"
import { collectErrors } from "@/lib/validations/settings"

export async function addProperty(_previous: FormState, formData: FormData): Promise<FormState> {
  // Once sign-in exists, only owners and managers can add a property.
  const parsed = propertySchema.safeParse({
    name: formText(formData, "name"),
    county: formText(formData, "county"),
    estate: formText(formData, "estate"),
    units: formText(formData, "units"),
    rent: formText(formData, "rent"),
  })
  if (!parsed.success) return fixFields(collectErrors(parsed.error.issues))

  const { name, units, rent } = parsed.data
  if (properties.some((p) => p.name.toLowerCase() === name.toLowerCase())) {
    return fixFields({ name: `You already have a property called ${name}` })
  }
  return {
    status: "saved",
    message: `${name} added with ${units} ${units === 1 ? "unit" : "units"}`,
    detail: `Each unit starts vacant at ${formatKES(rent)} a month. Change single units from the property page.`,
  }
}
