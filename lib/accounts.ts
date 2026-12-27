import { normalizePhone } from "@/lib/format"
import { tenantAccount, tenantPhone } from "@/lib/sample-data"
import { sampleOrganisation, sampleStaff } from "@/lib/settings"
import type { SignInCheck } from "@/lib/validations/sign-in"

/** Someone who can sign in. The phone number alone says who they are and where they go. */
export type Account = {
  id: string
  firstName: string
  phone: string
  home: "/tenant" | "/dashboard"
  /** The big line on their door plate: a unit code or the organisation. */
  plateTitle: string
  plateDetail: string
  check: SignInCheck
}

/** Sample ID digits. With a database, compare on the server and never send these to the browser. */
export const SAMPLE_TENANT_ID_DIGITS = "5820"

const accounts: Account[] = [
  {
    id: `tenant-${tenantAccount.unitCode}`,
    firstName: tenantAccount.tenantName.split(" ")[0],
    phone: tenantPhone,
    home: "/tenant",
    plateTitle: tenantAccount.unitCode,
    plateDetail: tenantAccount.propertyName,
    check: "id",
  },
  // Staff can move money and see every tenant, so ID digits are not enough for them.
  ...sampleStaff
    .filter((member) => member.status === "active")
    .map((member): Account => ({
      id: `staff-${member.id}`,
      firstName: member.name.split(" ")[0],
      phone: member.phone,
      home: "/dashboard",
      plateTitle: sampleOrganisation.name,
      plateDetail: "Rent, tenants and repairs",
      check: "sms",
    })),
]

export function findAccountByPhone(phone: string): Account | undefined {
  const wanted = normalizePhone(phone)
  return wanted ? accounts.find((account) => normalizePhone(account.phone) === wanted) : undefined
}

export function findAccountById(id: string): Account | undefined {
  return accounts.find((account) => account.id === id)
}
