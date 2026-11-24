"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"

import { formatPhone } from "@/lib/format"
import {
  SAMPLE_MONTH,
  tenantAccount,
  tenantPayments,
  tenantRepairs,
  type TenantPayment,
} from "@/lib/sample-data"
import {
  mpesaPaymentSchema,
  repairSchema,
  type MpesaPaymentErrors,
  type MpesaPaymentField,
  type RepairErrors,
  type RepairField,
} from "@/lib/validations/tenant"

// Until sign-in exists every action acts for the sample tenant. Once it does,
// look the tenant up from the session here, never from the form.

export type MpesaPromptState =
  | { status: "idle" }
  | { status: "sent"; checkoutId: string; amount: number; phone: string }
  | { status: "error"; message: string; errors: MpesaPaymentErrors }

export type MpesaPaymentResult =
  | { status: "pending" }
  | { status: "paid"; payment: TenantPayment }
  | { status: "failed"; reason: "cancelled" | "timeout" | "lost"; message: string }

type Checkout = {
  amount: number
  phone: string
  startedAt: number
  result: MpesaPaymentResult | null
}

// Stands in for Daraja's STK push and its callback. Numbers ending 0000 never
// answer the prompt and 1111 cancel it, so the failure screens can be tried.
const checkouts = new Map<string, Checkout>()
const ANSWER_AFTER_MS = 6_000
const GIVE_UP_AFTER_MS = 20_000

function randomCode(length: number): string {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ0123456789"
  return Array.from({ length }, () => alphabet[Math.floor(Math.random() * alphabet.length)]).join("")
}

export async function requestMpesaPrompt(_previous: MpesaPromptState, formData: FormData): Promise<MpesaPromptState> {
  const parsed = mpesaPaymentSchema(tenantAccount.balance).safeParse({
    amount: formData.get("amount") ?? "",
    phone: formData.get("phone") ?? "",
  })
  if (!parsed.success) {
    const errors: MpesaPaymentErrors = {}
    for (const issue of parsed.error.issues) {
      const field = issue.path[0] as MpesaPaymentField | undefined
      if (field && !errors[field]) errors[field] = issue.message
    }
    return { status: "error", message: "Fix the marked fields and try again.", errors }
  }

  const checkoutId = randomCode(12)
  checkouts.set(checkoutId, { ...parsed.data, startedAt: Date.now(), result: null })
  return { status: "sent", checkoutId, amount: parsed.data.amount, phone: formatPhone(parsed.data.phone) }
}

export async function checkMpesaPayment(checkoutId: string): Promise<MpesaPaymentResult> {
  const checkout = checkouts.get(checkoutId)
  if (!checkout) {
    return {
      status: "failed",
      reason: "lost",
      message: "We lost track of this payment. If M-Pesa took the money, you will get an SMS and it will show in your payments.",
    }
  }
  if (checkout.result) return checkout.result

  const waited = Date.now() - checkout.startedAt
  if (checkout.phone.endsWith("0000")) {
    if (waited < GIVE_UP_AFTER_MS) return { status: "pending" }
    checkout.result = {
      status: "failed",
      reason: "timeout",
      message: "The M-Pesa prompt was not answered in time. No money was taken.",
    }
    return checkout.result
  }
  if (waited < ANSWER_AFTER_MS) return { status: "pending" }
  if (checkout.phone.endsWith("1111")) {
    checkout.result = {
      status: "failed",
      reason: "cancelled",
      message: "The payment was cancelled on the phone. No money was taken.",
    }
    return checkout.result
  }

  // The balance may have changed since the prompt went out, for example a Paybill payment.
  const amount = Math.min(checkout.amount, tenantAccount.balance)
  const reference = `SK${randomCode(8)}`
  const payment: TenantPayment = {
    id: reference.toLowerCase(),
    amount,
    paidAt: new Date().toISOString(),
    method: "mpesa_prompt",
    reference,
    phone: checkout.phone,
    forMonth: SAMPLE_MONTH,
    balanceAfter: tenantAccount.balance - amount,
  }
  tenantPayments.unshift(payment)
  tenantAccount.balance = payment.balanceAfter
  tenantAccount.lastPayment = { amount, paidAt: payment.paidAt, reference }
  checkout.result = { status: "paid", payment }

  revalidatePath("/tenant")
  revalidatePath("/tenant/payments")
  return checkout.result
}

export type ReportRepairState =
  | { status: "idle" }
  | { status: "error"; message: string; errors: RepairErrors }

function titleFrom(description: string): string {
  const [firstSentence] = description.split(/(?<=[.!?])\s/)
  return firstSentence.length > 70 ? `${firstSentence.slice(0, 67).trimEnd()}...` : firstSentence.replace(/[.!?]$/, "")
}

export async function reportRepair(_previous: ReportRepairState, formData: FormData): Promise<ReportRepairState> {
  const photo = formData.get("photo")
  const parsed = repairSchema.safeParse({
    category: formData.get("category") ?? "",
    description: formData.get("description") ?? "",
    bestTime: formData.get("bestTime") ?? "",
    photo: photo instanceof File && photo.size > 0 ? photo : null,
  })
  if (!parsed.success) {
    const errors: RepairErrors = {}
    for (const issue of parsed.error.issues) {
      const field = issue.path[0] as RepairField | undefined
      if (field && !errors[field]) errors[field] = issue.message
    }
    return { status: "error", message: "Fix the marked fields and try again.", errors }
  }

  const input = parsed.data
  const id = `r${Date.now().toString(36)}`
  // The photo itself is dropped until file storage exists; only its name is kept.
  tenantRepairs.unshift({
    id,
    unitCode: tenantAccount.unitCode,
    title: titleFrom(input.description),
    category: input.category,
    priority: "normal",
    status: "new",
    reportedAt: new Date().toISOString().slice(0, 10),
    reportedBy: { name: tenantAccount.tenantName, role: "tenant" },
    fixer: null,
    scheduledFor: null,
    completedAt: null,
    cost: null,
    description: input.description,
    bestTime: input.bestTime,
    photoName: input.photo?.name ?? null,
  })

  revalidatePath("/tenant")
  revalidatePath("/tenant/repairs")
  redirect(`/tenant/repairs/${id}?reported=1`)
}
