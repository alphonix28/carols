import { formatKES } from "@/lib/format"
import { properties, SAMPLE_PAYBILL } from "@/lib/sample-data"

export const settingsTabs = ["organisation", "billing", "payments", "reminders", "staff"] as const
export type SettingsTab = (typeof settingsTabs)[number]

export const settingsTabTitles: Record<SettingsTab, string> = {
  organisation: "Organisation",
  billing: "Rent and billing",
  payments: "Payments",
  reminders: "Reminders",
  staff: "Staff",
}

export function parseSettingsTab(value: string | string[] | undefined): SettingsTab {
  const tab = Array.isArray(value) ? value[0] : value
  return settingsTabs.includes(tab as SettingsTab) ? (tab as SettingsTab) : "organisation"
}

export type OrganisationSettings = {
  name: string
  kraPin: string
  phone: string
  email: string
  county: string
  address: string
}

export const lateFeeKinds = ["none", "flat", "percent"] as const
export type LateFeeKind = (typeof lateFeeKinds)[number]

export const chargeKinds = ["arrears", "water", "service", "rent"] as const
export type ChargeKind = (typeof chargeKinds)[number]

export const chargeLabels: Record<ChargeKind, string> = {
  arrears: "Arrears from past months",
  water: "Water",
  service: "Garbage and service charge",
  rent: "This month's rent",
}

export type BillingSettings = {
  rentDueDay: number
  graceDays: number
  lateFeeKind: LateFeeKind
  lateFeeAmount: number
  /** Whole percent of the month's rent, e.g. 5 for 5%. */
  lateFeePercent: number
  allocationOrder: ChargeKind[]
  depositMonths: number
  waterRate: number
  waterStandingCharge: number
  garbageFee: number
  serviceCharge: number
}

export const collectionKinds = ["paybill", "till"] as const
export type CollectionKind = (typeof collectionKinds)[number]

export const accountFormats = ["unit_code", "phone"] as const
export type AccountFormat = (typeof accountFormats)[number]

export const feeBearers = ["landlord", "tenant"] as const
export type FeeBearer = (typeof feeBearers)[number]

export type PaymentSettings = {
  collectionKind: CollectionKind
  shortcode: string
  accountFormat: AccountFormat
  bankName: string
  bankAccountName: string
  /** Only the last four digits ever leave the server. */
  bankAccountLast4: string
  feeBearer: FeeBearer
  gatewayConnected: boolean
  lastPayout: { amount: number; paidOn: string } | null
}

export const reminderMoments = ["before_3", "due_day", "after_grace", "after_7"] as const
export type ReminderMoment = (typeof reminderMoments)[number]

export const reminderChannels = ["sms", "whatsapp", "both"] as const
export type ReminderChannel = (typeof reminderChannels)[number]

export type ReminderSettings = {
  moments: ReminderMoment[]
  channel: ReminderChannel
  quietHours: boolean
  template: string
}

export const staffRoles = ["owner", "manager", "accountant", "caretaker"] as const
export type StaffRole = (typeof staffRoles)[number]

export const staffRoleLabels: Record<StaffRole, string> = {
  owner: "Owner",
  manager: "Manager",
  accountant: "Accountant",
  caretaker: "Caretaker",
}

export const staffRoleDescriptions: Record<StaffRole, string> = {
  owner: "Everything, including payouts and staff",
  manager: "Tenants, units, applications and maintenance",
  accountant: "Payments and reports, no changes to tenants",
  caretaker: "Meter readings and repairs at their properties",
}

export type StaffMember = {
  id: string
  name: string
  phone: string
  role: StaffRole
  /** Empty means every property. */
  propertyIds: string[]
  status: "active" | "invited"
}

export const placeholders = ["{name}", "{amount}", "{unit}", "{paybill}", "{account}", "{due_date}"] as const

export const sampleOrganisation: OrganisationSettings = {
  name: "Wanjiku Properties",
  kraPin: "P051234567X",
  phone: "0722410388",
  email: "accounts@wanjikuproperties.co.ke",
  county: "Nairobi",
  address: "Argwings Kodhek Rd, Kilimani",
}

export const sampleBilling: BillingSettings = {
  rentDueDay: 5,
  graceDays: 3,
  lateFeeKind: "flat",
  lateFeeAmount: 500,
  lateFeePercent: 5,
  allocationOrder: ["arrears", "water", "service", "rent"],
  depositMonths: 1,
  waterRate: 150,
  waterStandingCharge: 0,
  garbageFee: 300,
  serviceCharge: 0,
}

export const samplePayments: PaymentSettings = {
  collectionKind: "paybill",
  shortcode: SAMPLE_PAYBILL,
  accountFormat: "unit_code",
  bankName: "Equity Bank",
  bankAccountName: "Wanjiku Properties",
  bankAccountLast4: "4821",
  feeBearer: "landlord",
  gatewayConnected: true,
  lastPayout: { amount: 168000, paidOn: "2026-11-06" },
}

export const sampleReminders: ReminderSettings = {
  moments: ["before_3", "due_day", "after_grace"],
  channel: "sms",
  quietHours: true,
  template:
    "Hi {name}, rent of {amount} for {unit} is due on {due_date}. Pay via Paybill {paybill}, account {account}. Thank you.",
}

export const sampleStaff: StaffMember[] = [
  { id: "s1", name: "Grace Wanjiku", phone: "0722410388", role: "owner", propertyIds: [], status: "active" },
  { id: "s2", name: "Peter Kamau", phone: "0712556310", role: "manager", propertyIds: [], status: "active" },
  { id: "s3", name: "Mercy Achieng", phone: "0701223874", role: "accountant", propertyIds: [], status: "active" },
  {
    id: "s4",
    name: "Joseph Otieno",
    phone: "0745129067",
    role: "caretaker",
    propertyIds: ["kilimani-court"],
    status: "active",
  },
  {
    id: "s5",
    name: "Daniel Mwangi",
    phone: "0733904416",
    role: "caretaker",
    propertyIds: ["ruaka-heights"],
    status: "invited",
  },
]

export type PropertyOption = { id: string; name: string }

export function propertyOptions(): PropertyOption[] {
  return properties.map((p) => ({ id: p.id, name: p.name }))
}

/** "1st", "5th", "22nd": how people say the due day. */
export function ordinalDay(day: number): string {
  const tens = day % 100
  if (tens >= 11 && tens <= 13) return `${day}th`
  const suffix = ({ 1: "st", 2: "nd", 3: "rd" } as Record<number, string>)[day % 10] ?? "th"
  return `${day}${suffix}`
}

/** The day a late fee starts, given due day and grace. Due days stop at 28 so every month has one. */
export function lateFeeStartDay(billing: Pick<BillingSettings, "rentDueDay" | "graceDays">): number {
  return billing.rentDueDay + billing.graceDays + 1
}

export function lateFeeFor(billing: Pick<BillingSettings, "lateFeeKind" | "lateFeeAmount" | "lateFeePercent">, rent: number): number {
  if (billing.lateFeeKind === "flat") return billing.lateFeeAmount
  if (billing.lateFeeKind === "percent") return Math.round((rent * billing.lateFeePercent) / 100)
  return 0
}

/** Plain sentence the landlord can check the rule against. */
export function lateFeeExample(billing: BillingSettings, rent: number): string {
  const start = lateFeeStartDay(billing)
  const due = `Rent is due on the ${ordinalDay(billing.rentDueDay)}.`
  if (billing.lateFeeKind === "none") return `${due} Nobody is charged a late fee.`
  const grace =
    billing.graceDays === 0 ? "" : ` Paying up to the ${ordinalDay(start - 1)} is still on time.`
  return `${due}${grace} A tenant paying ${formatKES(rent)} on the ${ordinalDay(start)} or later is charged ${formatKES(lateFeeFor(billing, rent))} on top.`
}

export const reminderMomentLabels: Record<ReminderMoment, string> = {
  before_3: "3 days before rent is due",
  due_day: "On the due day",
  after_grace: "The day after the grace period ends",
  after_7: "7 days late",
}

export type SmsSample = { name: string; amount: number; unit: string; paybill: string; dueDate: string }

export function fillTemplate(template: string, sample: SmsSample, accountFormat: AccountFormat): string {
  const values: Record<string, string> = {
    "{name}": sample.name.split(" ")[0],
    "{amount}": formatKES(sample.amount),
    "{unit}": sample.unit,
    "{paybill}": sample.paybill,
    "{account}": accountFormat === "unit_code" ? sample.unit : "your phone number",
    "{due_date}": sample.dueDate,
  }
  return template.replace(/\{[a-z_]+\}/g, (key) => values[key] ?? key)
}

// One SMS carries 160 plain characters; longer texts split into 153 character parts, each billed.
export function smsParts(text: string): number {
  if (text.length <= 160) return 1
  return Math.ceil(text.length / 153)
}
