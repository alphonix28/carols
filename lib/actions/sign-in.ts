"use server"

import { redirect } from "next/navigation"

import { findAccountByPhone, SAMPLE_TENANT_ID_DIGITS } from "@/lib/accounts"
import { formatPhone } from "@/lib/format"
import { forgetAccount, rememberAccount } from "@/lib/remembered-account"
import { signInPhoneSchema, signInSchema, type SignInCheck } from "@/lib/validations/sign-in"

export type PhoneResult = { ok: true; phone: string; check: SignInCheck } | { ok: false; message: string }

/** smsOnly means the ID digits stopped working and the person has to use a texted code. */
export type SignInResult = { ok: false; message: string; smsOnly: boolean }

const MAX_ID_TRIES = 5
const TRIES_RESET_AFTER_MS = 15 * 60_000

// Four digits can be guessed, so wrong tries are counted per phone number. In
// memory until there is a database, where the count must live to survive a deploy.
const wrongTries = new Map<string, { count: number; since: number }>()

function triesUsed(phone: string): number {
  const entry = wrongTries.get(phone)
  if (!entry) return 0
  if (Date.now() - entry.since > TRIES_RESET_AFTER_MS) {
    wrongTries.delete(phone)
    return 0
  }
  return entry.count
}

export async function lookUpPhone(rawPhone: string): Promise<PhoneResult> {
  const parsed = signInPhoneSchema.safeParse(rawPhone)
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0].message }

  const phone = parsed.data
  const account = findAccountByPhone(phone)
  if (!account) {
    return {
      ok: false,
      message: `No account uses ${formatPhone(phone)}. Use the number you gave your landlord, or ask them to update it.`,
    }
  }
  return { ok: true, phone, check: triesUsed(phone) >= MAX_ID_TRIES ? "sms" : account.check }
}

export async function signIn(input: { phone: string; check: SignInCheck; digits: string }): Promise<SignInResult> {
  const parsed = signInSchema.safeParse(input)
  const account = parsed.success ? findAccountByPhone(parsed.data.phone) : undefined
  if (!parsed.success || !account) {
    return { ok: false, message: "Those digits are not right. Try again.", smsOnly: false }
  }

  const { phone, check, digits } = parsed.data
  if (check === "id") {
    const used = triesUsed(phone)
    if (account.check !== "id" || used >= MAX_ID_TRIES) {
      return { ok: false, message: "Use the code we text you to sign in.", smsOnly: true }
    }
    if (digits !== SAMPLE_TENANT_ID_DIGITS) {
      const left = MAX_ID_TRIES - used - 1
      wrongTries.set(phone, { count: used + 1, since: wrongTries.get(phone)?.since ?? Date.now() })
      return left > 0
        ? {
            ok: false,
            message: `Those digits do not match your ID. You have ${left} ${left === 1 ? "try" : "tries"} left.`,
            smsOnly: false,
          }
        : { ok: false, message: "Too many wrong tries. Use the code we text you instead.", smsOnly: true }
    }
  }
  // No SMS provider yet, so any 6 digits pass the "sms" check.

  wrongTries.delete(phone)
  await rememberAccount(account)
  redirect(account.home)
}

export async function signOut(): Promise<void> {
  await forgetAccount()
  redirect("/")
}
