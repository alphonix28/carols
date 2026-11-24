"use server"

import { formatDate, formatKES, formatPhone } from "@/lib/format"
import { TODAY } from "@/lib/sample-analytics"
import { applications } from "@/lib/sample-data"
import type { Allocation } from "@/lib/types"
import { addDays, allocationCandidates, canAllocate, earliestMoveIn, findUnit } from "@/lib/units"
import {
  allocationSchema,
  type AllocationErrors,
  type AllocationField,
} from "@/lib/validations/allocation"

export type AllocateUnitState =
  | { status: "idle" }
  | { status: "saved"; unitCode: string; allocation: Allocation; message: string }
  | { status: "error"; message: string; errors: AllocationErrors }

export async function allocateUnit(_previous: AllocateUnitState, formData: FormData): Promise<AllocateUnitState> {
  // Once sign-in exists, check here that this manager looks after the unit's property.
  const parsed = allocationSchema.safeParse({
    unitCode: formData.get("unitCode") ?? "",
    applicationId: formData.get("applicationId") ?? "",
    name: formData.get("name") ?? "",
    phone: formData.get("phone") ?? "",
    moveInDate: formData.get("moveInDate") ?? "",
    rent: formData.get("rent") ?? "",
    deposit: formData.get("deposit") ?? "",
    holdDays: formData.get("holdDays") ?? "",
    sendSms: formData.get("sendSms") === "on",
  })
  const unit = findUnit(String(formData.get("unitCode") ?? ""))
  if (!unit) return { status: "error", message: "This unit no longer exists.", errors: {} }
  if (!canAllocate(unit)) {
    return { status: "error", message: `${unit.unitCode} is not free to allocate.`, errors: {} }
  }

  // Collect every problem in one pass so the form is fixed in one go, not one error per submit.
  const errors: AllocationErrors = {}
  if (!parsed.success) {
    for (const issue of parsed.error.issues) {
      const field = issue.path[0] as AllocationField | undefined
      if (field && !errors[field]) errors[field] = issue.message
    }
  }
  const moveInDate = String(formData.get("moveInDate") ?? "")
  const earliest = earliestMoveIn(unit, TODAY)
  if (!errors.moveInDate && moveInDate && moveInDate < earliest) {
    errors.moveInDate =
      unit.status === "notice" && unit.moveOutDate
        ? `The current tenant leaves on ${formatDate(unit.moveOutDate, "long")}. Choose ${formatDate(earliest, "long")} or later.`
        : "Choose today or a later date"
  }
  if (!parsed.success || Object.keys(errors).length > 0) {
    return { status: "error", message: "Fix the marked fields and try again.", errors }
  }
  const input = parsed.data

  let name = input.name
  let phone = input.phone
  if (input.applicationId) {
    const application = applications.find((a) => a.id === input.applicationId)
    const allowed = allocationCandidates(unit).approved.some((a) => a.id === input.applicationId)
    if (!application || !allowed) {
      return {
        status: "error",
        message: "Fix the marked fields and try again.",
        errors: { applicationId: "This applicant is not approved for this property" },
      }
    }
    name = application.applicantName
    phone = application.phone
  }

  const allocation: Allocation = {
    applicationId: input.applicationId || null,
    name,
    phone: formatPhone(phone),
    moveInDate: input.moveInDate,
    rent: input.rent,
    deposit: input.deposit,
    holdUntil: addDays(TODAY, Number(input.holdDays)),
  }

  const firstName = name.split(" ")[0]
  const toPay = formatKES(input.rent + input.deposit + unit.waterDeposit)
  // Saving, the SMS and telling the other applicants come with Prisma and Africa's Talking.
  const sms = input.sendSms
    ? ` ${firstName} gets an SMS to pay ${toPay} by ${formatDate(allocation.holdUntil)}.`
    : ""
  return {
    status: "saved",
    unitCode: unit.unitCode,
    allocation,
    message: `${unit.unitCode} is held for ${firstName}.${sms}`,
  }
}
