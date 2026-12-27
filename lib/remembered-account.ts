import { cookies } from "next/headers"

import { findAccountById, type Account } from "@/lib/accounts"

// Only says whose door plate to show. It is not signed, so it must not guard
// data: replace it with a random session token kept in the database before any
// real tenant signs in.
const COOKIE = "carols-account"
const REMEMBER_FOR_SECONDS = 60 * 60 * 24 * 90

export async function readRememberedAccount(): Promise<Account | undefined> {
  const id = (await cookies()).get(COOKIE)?.value
  return id ? findAccountById(id) : undefined
}

export async function rememberAccount(account: Account): Promise<void> {
  const store = await cookies()
  store.set(COOKIE, account.id, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: REMEMBER_FOR_SECONDS,
  })
}

export async function forgetAccount(): Promise<void> {
  const store = await cookies()
  store.delete(COOKIE)
}
