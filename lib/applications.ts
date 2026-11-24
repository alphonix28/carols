import type {
  Application,
  ApplicationStatus,
  IdType,
  IncomeSource,
  ScreeningCheckId,
} from "@/lib/types"
import { inWeek } from "@/lib/dates"
import { daysBetween } from "@/lib/units"

/** Most Kenyan landlords and agents ask for income of at least three times the rent. */
export const INCOME_TO_RENT_TARGET = 3

export function incomeToRent(application: Pick<Application, "monthlyIncome" | "monthlyRent">): number {
  if (application.monthlyRent <= 0) return 0
  return Math.round((application.monthlyIncome / application.monthlyRent) * 10) / 10
}

export function meetsIncomeTarget(ratio: number): boolean {
  return ratio >= INCOME_TO_RENT_TARGET
}

/** Whole years from one ISO date to another, e.g. an age. */
export function yearsBetween(fromIso: string, toIso: string): number {
  const [fy, fm, fd] = fromIso.split("-").map(Number)
  const [ty, tm, td] = toIso.split("-").map(Number)
  const beforeAnniversary = tm < fm || (tm === fm && td < fd)
  return ty - fy - (beforeAnniversary ? 1 : 0)
}

export function isOpen(application: Pick<Application, "status">): boolean {
  return application.status === "new" || application.status === "in_review"
}

export const idTypeLabels: Record<IdType, string> = {
  national_id: "National ID",
  alien_id: "Alien ID",
  passport: "Passport",
}

export const incomeSourceLabels: Record<IncomeSource, string> = {
  employed: "Employed",
  self_employed: "Self-employed",
  other: "Other",
}

export type ScreeningCheck = { id: ScreeningCheckId; label: string; hint: string }

// Manual checks for v1 (plan section 4.4). IPRS and M-Pesa statement checks come later.
export const screeningChecks: ScreeningCheck[] = [
  { id: "id", label: "ID matches the name and photo", hint: "Compare the ID scans with the details given" },
  { id: "income", label: "Income matches the documents", hint: "Pay slips or M-Pesa statement" },
  { id: "employer", label: "Called the employer", hint: "Confirm the job and how long they have worked there" },
  { id: "landlord", label: "Called the current landlord", hint: "Ask if rent was paid on time" },
  { id: "kin", label: "Called the next of kin", hint: "Confirm they know the applicant" },
]

export const applicationFilters = ["open", "new", "in_review", "approved", "declined", "all"] as const

export type ApplicationFilter = (typeof applicationFilters)[number]

export function parseApplicationFilter(value: string | string[] | undefined): ApplicationFilter {
  const first = Array.isArray(value) ? value[0] : value
  return applicationFilters.find((filter) => filter === first) ?? "open"
}

function matchesFilter(application: Application, filter: ApplicationFilter): boolean {
  if (filter === "all") return true
  if (filter === "open") return isOpen(application)
  return application.status === (filter satisfies ApplicationStatus)
}

// Oldest open application first: the person who has waited longest gets an answer first.
export function filterApplications(applications: Application[], filter: ApplicationFilter): Application[] {
  return applications
    .filter((application) => matchesFilter(application, filter))
    .toSorted((a, b) => {
      if (isOpen(a) !== isOpen(b)) return isOpen(a) ? -1 : 1
      return isOpen(a)
        ? a.submittedAt.localeCompare(b.submittedAt)
        : b.submittedAt.localeCompare(a.submittedAt)
    })
}

export function countForApplicationFilter(applications: Application[], filter: ApplicationFilter): number {
  return applications.filter((application) => matchesFilter(application, filter)).length
}

export function countByApplicationStatus(applications: Application[]): Record<ApplicationStatus, number> {
  const counts: Record<ApplicationStatus, number> = { new: 0, in_review: 0, approved: 0, declined: 0 }
  for (const application of applications) counts[application.status]++
  return counts
}

/** How many applications came in during each seven-day window starting on `weekStarts`. */
export function applicationsByWeek(applications: Application[], weekStarts: string[]): number[] {
  return weekStarts.map((start) => applications.filter((a) => inWeek(a.submittedAt, start)).length)
}

/** Average days from sending to a decision, or null before any decision. */
export function averageDaysToDecide(applications: Application[]): { days: number; decided: number } | null {
  const decided = applications.filter((a) => a.decidedAt)
  if (decided.length === 0) return null
  const total = decided.reduce((sum, a) => sum + daysBetween(a.submittedAt, a.decidedAt!), 0)
  return { days: total / decided.length, decided: decided.length }
}
