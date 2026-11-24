"use server"

import { randomBytes } from "node:crypto"

import { isOpen, screeningChecks } from "@/lib/applications"
import { findApplication, findVacantUnit } from "@/lib/sample-data"
import {
  applicationSchema,
  type ApplicationErrors,
  type ApplicationField,
  type ApplicationDraft,
} from "@/lib/validations/application"
import {
  decisionSchema,
  type Decision,
  type DecisionErrors,
  type DecisionField,
} from "@/lib/validations/decision"

export type SubmitApplicationResult =
  | { ok: true; reference: string }
  | { ok: false; message: string; errors: ApplicationErrors }

// No 0, O, 1 or I: people read these codes out over the phone.
const ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ"

function newReference() {
  const bytes = randomBytes(6)
  return `APP-${Array.from(bytes, (b) => ALPHABET[b % ALPHABET.length]).join("")}`
}

export async function submitApplication(
  input: ApplicationDraft & { unitCode: string }
): Promise<SubmitApplicationResult> {
  // Never trust the browser's checks: run the same schema again here.
  const parsed = applicationSchema.safeParse(input)
  if (!parsed.success) {
    const errors: ApplicationErrors = {}
    for (const issue of parsed.error.issues) {
      const field = issue.path[0] as ApplicationField | undefined
      if (field && !errors[field]) errors[field] = issue.message
    }
    return { ok: false, message: "Some answers need fixing. Go back to the steps marked below.", errors }
  }

  if (!findVacantUnit(parsed.data.unitCode)) {
    return { ok: false, message: "This unit is no longer taking applications.", errors: {} }
  }

  // Saving to the database, uploading documents and sending the SMS come with
  // Prisma, Blob storage and Africa's Talking. Until then the reference is all we return.
  return { ok: true, reference: newReference() }
}

export type DecideApplicationState =
  | { status: "idle" }
  | { status: "saved"; decision: Decision; message: string }
  | { status: "error"; message: string; errors: DecisionErrors }

export async function decideApplication(
  _previous: DecideApplicationState,
  formData: FormData
): Promise<DecideApplicationState> {
  // Once sign-in exists, check here that this manager owns the unit's property.
  const parsed = decisionSchema.safeParse({
    applicationId: formData.get("applicationId") ?? "",
    decision: formData.get("decision") ?? "",
    declineReason: formData.get("declineReason") ?? "",
    note: formData.get("note") ?? "",
    checks: formData.getAll("checks"),
  })
  if (!parsed.success) {
    const errors: DecisionErrors = {}
    for (const issue of parsed.error.issues) {
      const field = issue.path[0] as DecisionField | undefined
      if (field && !errors[field]) errors[field] = issue.message
    }
    return { status: "error", message: "Fix the marked fields and try again.", errors }
  }

  const application = findApplication(parsed.data.applicationId)
  if (!application) {
    return { status: "error", message: "This application no longer exists.", errors: {} }
  }
  if (!isOpen(application)) {
    return { status: "error", message: "A decision was already made on this application.", errors: {} }
  }

  const firstName = application.applicantName.split(" ")[0]
  // Saving and the SMS to the applicant come with Prisma and Africa's Talking.
  const messages: Record<Decision, string> = {
    keep: `Saved. ${parsed.data.checks.length} of ${screeningChecks.length} checks done.`,
    approve: `${firstName} is approved for ${application.unitCode}. Next, send the tenancy agreement and deposit details.`,
    decline: `${firstName} is declined. The reason is kept on record in case they ask for it.`,
  }
  return { status: "saved", decision: parsed.data.decision, message: messages[parsed.data.decision] }
}
