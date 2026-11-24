// Sample portfolio shown to new landlords before they add their own units
// (the "use sample data" onboarding idea in research/COMPETITOR_RESEARCH.md 4.6).
// Replaced by Prisma queries once the database exists.

import type {
  Application,
  MaintenanceRequest,
  Notice,
  Property,
  RentRollRow,
  TenantAccount,
  VacantUnit,
} from "@/lib/types"
import type { PaymentMethod } from "@/lib/sample-analytics"
import type { RepairVisitTime } from "@/lib/validations/tenant"

export const SAMPLE_MONTH = "2026-11-01"

export const rentRoll: RentRollRow[] = [
  { unitCode: "KIL-A101", propertyName: "Kilimani Court", tenantName: "Wanjiku Kamau", phone: "0712345678", due: 25000, paid: 25000, status: "paid", daysLate: 0, lastPaymentAt: "2026-11-01" },
  { unitCode: "KIL-A102", propertyName: "Kilimani Court", tenantName: "Mohamed Ali", phone: "0722456789", due: 25000, paid: 10000, status: "partial", daysLate: 16, lastPaymentAt: "2026-11-03" },
  { unitCode: "KIL-A103", propertyName: "Kilimani Court", tenantName: null, phone: null, due: 0, paid: 0, status: "vacant", daysLate: 0, lastPaymentAt: null },
  { unitCode: "KIL-A201", propertyName: "Kilimani Court", tenantName: "Grace Njeri", phone: "0733112233", due: 27000, paid: 27000, status: "paid", daysLate: 0, lastPaymentAt: "2026-11-04" },
  { unitCode: "KIL-A202", propertyName: "Kilimani Court", tenantName: "Kevin Otieno", phone: "0798765432", due: 27000, paid: 0, status: "overdue", daysLate: 51, lastPaymentAt: "2026-10-02" },
  { unitCode: "KIL-A203", propertyName: "Kilimani Court", tenantName: "Faith Chebet", phone: "0711998877", due: 27000, paid: 27000, status: "paid", daysLate: 0, lastPaymentAt: "2026-11-01" },
  { unitCode: "RUA-01", propertyName: "Ruaka Heights", tenantName: "Brian Mutua", phone: "0745667788", due: 18500, paid: 0, status: "unpaid", daysLate: 16, lastPaymentAt: "2026-10-05" },
  { unitCode: "RUA-02", propertyName: "Ruaka Heights", tenantName: "Amina Hassan", phone: "0702334455", due: 18500, paid: 18500, status: "paid", daysLate: 0, lastPaymentAt: "2026-11-02" },
  { unitCode: "RUA-03", propertyName: "Ruaka Heights", tenantName: "Peter Mwangi", phone: "0721556677", due: 18500, paid: 9000, status: "partial", daysLate: 16, lastPaymentAt: "2026-11-06" },
  { unitCode: "RUA-04", propertyName: "Ruaka Heights", tenantName: "Lucy Wairimu", phone: "0790221144", due: 18500, paid: 18500, status: "paid", daysLate: 0, lastPaymentAt: "2026-11-01" },
  { unitCode: "RUA-05", propertyName: "Ruaka Heights", tenantName: null, phone: null, due: 0, paid: 0, status: "vacant", daysLate: 0, lastPaymentAt: null },
  { unitCode: "NKR-1", propertyName: "Milimani House", tenantName: "Joseph Kiprono", phone: "0727889900", due: 32000, paid: 32000, status: "paid", daysLate: 0, lastPaymentAt: "2026-11-05" },
]

export const properties: Property[] = [
  { id: "kilimani-court", name: "Kilimani Court", kind: "apartments", estate: "Kilimani, off Argwings Kodhek Rd", county: "Nairobi", units: 6, occupied: 5, monthlyRent: 131000, collectedThisMonth: 89000 },
  { id: "ruaka-heights", name: "Ruaka Heights", kind: "townhouses", estate: "Ruaka, near Two Rivers", county: "Kiambu", units: 5, occupied: 4, monthlyRent: 74000, collectedThisMonth: 46000 },
  { id: "milimani-house", name: "Milimani House", kind: "house", estate: "Milimani, Nakuru town", county: "Nakuru", units: 1, occupied: 1, monthlyRent: 32000, collectedThisMonth: 32000 },
]

const fixers = {
  plumber: { name: "Stephen Mutiso", trade: "Plumber", phone: "0722618834" },
  electrician: { name: "Josphat Kirui", trade: "Electrician", phone: "0711409652" },
  bowser: { name: "Maji Safi Bowsers", trade: "Water bowser", phone: "0733290017" },
  painter: { name: "Otieno Painters", trade: "Painter", phone: "0798554120" },
  fundi: { name: "Wycliffe Barasa", trade: "Fundi, doors and locks", phone: "0745873301" },
}

export const maintenanceRequests: MaintenanceRequest[] = [
  {
    id: "m1", unitCode: "KIL-A201", title: "Kitchen sink leaking under the cabinet", category: "plumbing",
    priority: "high", status: "new", reportedAt: "2026-11-20", reportedBy: { name: "Grace Njeri", role: "tenant" },
    fixer: null, scheduledFor: null, completedAt: null, cost: null,
    description: "Water drips from the pipe under the sink whenever the tap is on. I have put a basin under it but the cabinet floor is getting soft.",
  },
  {
    id: "m2", unitCode: "RUA-03", title: "Bedroom socket not working", category: "electrical",
    priority: "normal", status: "scheduled", reportedAt: "2026-11-17", reportedBy: { name: "Peter Mwangi", role: "tenant" },
    fixer: fixers.electrician, scheduledFor: "2026-11-24", completedAt: null, cost: null,
  },
  {
    id: "m3", unitCode: "KIL-A102", title: "Water tank empty since morning", category: "water",
    priority: "emergency", status: "in_progress", reportedAt: "2026-11-21", reportedBy: { name: "Juma Said", role: "caretaker" },
    fixer: fixers.bowser, scheduledFor: "2026-11-21", completedAt: null, cost: null,
    description: "Tank on the roof was empty at 6am. County supply has been off since Thursday. Ground and first floor have no water.",
  },
  {
    id: "m4", unitCode: "RUA-01", title: "Front door lock jams from outside", category: "doors_locks",
    priority: "normal", status: "new", reportedAt: "2026-11-15", reportedBy: { name: "Brian Mutua", role: "tenant" },
    fixer: null, scheduledFor: null, completedAt: null, cost: null,
    description: "The key turns from inside but from outside it sticks halfway. I have to call someone to open for me.",
  },
  {
    id: "m5", unitCode: "NKR-1", title: "Shower heater not heating", category: "electrical",
    priority: "high", status: "scheduled", reportedAt: "2026-11-18", reportedBy: { name: "Joseph Kiprono", role: "tenant" },
    fixer: fixers.electrician, scheduledFor: "2026-11-22", completedAt: null, cost: null,
  },
  {
    id: "m6", unitCode: "KIL-A103", title: "Repaint living room and bedrooms before next tenant", category: "painting",
    priority: "normal", status: "in_progress", reportedAt: "2026-11-02", reportedBy: { name: "Juma Said", role: "caretaker" },
    fixer: fixers.painter, scheduledFor: "2026-11-18", completedAt: null, cost: null,
  },
  {
    id: "m7", unitCode: "KIL-A203", title: "Bathroom tap dripping", category: "plumbing",
    priority: "normal", status: "completed", reportedAt: "2026-11-10", reportedBy: { name: "Faith Chebet", role: "tenant" },
    fixer: fixers.plumber, scheduledFor: "2026-11-12", completedAt: "2026-11-12", cost: 1500,
  },
  {
    id: "m8", unitCode: "RUA-04", title: "Kitchen drain blocked", category: "plumbing",
    priority: "high", status: "completed", reportedAt: "2026-11-05", reportedBy: { name: "Lucy Wairimu", role: "tenant" },
    fixer: fixers.plumber, scheduledFor: "2026-11-06", completedAt: "2026-11-06", cost: 3000,
  },
  {
    id: "m9", unitCode: "RUA-02", title: "Cracked window pane in the bedroom", category: "doors_locks",
    priority: "normal", status: "completed", reportedAt: "2026-10-24", reportedBy: { name: "Amina Hassan", role: "tenant" },
    fixer: fixers.fundi, scheduledFor: "2026-10-28", completedAt: "2026-10-28", cost: 4500,
  },
]

const idScans = (first: string) => [
  { label: "ID front", fileName: `${first}-id-front.jpg`, size: 412 },
  { label: "ID back", fileName: `${first}-id-back.jpg`, size: 398 },
]

export const applications: Application[] = [
  {
    id: "a1", reference: "APP-7KQ2MX", status: "new",
    unitCode: "KIL-A103", propertyName: "Kilimani Court", monthlyRent: 25000,
    submittedAt: "2026-11-19", moveInDate: "2026-12-01", occupants: 2,
    applicantName: "Daniel Kariuki", idType: "national_id", idNumber: "29384756", dateOfBirth: "1991-04-12",
    phone: "0714223344", email: "dkariuki@gmail.com", county: "Nairobi", estate: "South B",
    landlordName: "Jane Wambui", landlordPhone: "0722110099",
    incomeSource: "employed", employer: "Equity Bank, Upper Hill", monthlyIncome: 85000,
    kinName: "Ruth Kariuki", kinRelationship: "Sister", kinPhone: "0701887766",
    documents: [...idScans("daniel"), { label: "Pay slips, last 3 months", fileName: "payslips-aug-oct.pdf", size: 1260 }],
    checksDone: [], notes: [], decidedAt: null,
  },
  {
    id: "a2", reference: "APP-H4WNPT", status: "new",
    unitCode: "RUA-05", propertyName: "Ruaka Heights", monthlyRent: 18500,
    submittedAt: "2026-11-20", moveInDate: "2026-12-01", occupants: 1,
    applicantName: "Esther Akinyi", idType: "national_id", idNumber: "33019284", dateOfBirth: "1997-09-03",
    phone: "0745990011", email: null, county: "Kiambu", estate: "Ruaka",
    landlordName: null, landlordPhone: null,
    incomeSource: "self_employed", employer: "Salon, Ruaka town", monthlyIncome: 48000,
    kinName: "Paul Odhiambo", kinRelationship: "Father", kinPhone: "0733445566",
    documents: [...idScans("esther"), { label: "M-Pesa statement, 6 months", fileName: "mpesa-statement.pdf", size: 884 }],
    checksDone: [], notes: [], decidedAt: null,
  },
  {
    id: "a3", reference: "APP-9DRC3V", status: "in_review",
    unitCode: "KIL-A103", propertyName: "Kilimani Court", monthlyRent: 25000,
    submittedAt: "2026-11-14", moveInDate: "2026-12-01", occupants: 3,
    applicantName: "Mercy Wanjiru", idType: "national_id", idNumber: "27561093", dateOfBirth: "1988-01-27",
    phone: "0720556677", email: "mercy.wanjiru@outlook.com", county: "Nairobi", estate: "Kileleshwa",
    landlordName: "Kileleshwa Gardens Ltd", landlordPhone: "0709112233",
    incomeSource: "employed", employer: "Kenyatta National Hospital", monthlyIncome: 96000,
    kinName: "John Mwangi", kinRelationship: "Husband", kinPhone: "0712778899",
    documents: [...idScans("mercy"), { label: "Pay slips, last 3 months", fileName: "knh-payslips.pdf", size: 1104 }, { label: "Employer letter", fileName: "introduction-letter.pdf", size: 220 }],
    checksDone: ["id", "income", "employer"],
    notes: [{ id: "n1", author: "Carol", writtenAt: "2026-11-17", body: "HR at KNH confirmed she is a nurse there since 2019. Landlord did not pick up, will try again Monday." }],
    decidedAt: null,
  },
  {
    id: "a4", reference: "APP-M8TB6Q", status: "in_review",
    unitCode: "RUA-05", propertyName: "Ruaka Heights", monthlyRent: 18500,
    submittedAt: "2026-11-16", moveInDate: "2026-12-15", occupants: 1,
    applicantName: "Joyce Chepkoech", idType: "national_id", idNumber: "31846620", dateOfBirth: "1995-06-18",
    phone: "0791334455", email: "joycechep@gmail.com", county: "Nairobi", estate: "Roysambu",
    landlordName: "Mr Ochieng", landlordPhone: "0723667788",
    incomeSource: "employed", employer: "Safaricom, Two Rivers", monthlyIncome: 78000,
    kinName: "Ann Chepkoech", kinRelationship: "Mother", kinPhone: "0710223344",
    documents: [...idScans("joyce"), { label: "Pay slips, last 3 months", fileName: "payslips.pdf", size: 980 }],
    checksDone: ["id"], notes: [], decidedAt: null,
  },
  {
    id: "a5", reference: "APP-2XFJ8L", status: "declined",
    unitCode: "KIL-A103", propertyName: "Kilimani Court", monthlyRent: 25000,
    submittedAt: "2026-11-08", moveInDate: "2026-11-15", occupants: 4,
    applicantName: "Samuel Omondi", idType: "national_id", idNumber: "24901736", dateOfBirth: "1985-11-30",
    phone: "0728001122", email: null, county: "Nairobi", estate: "Lang'ata",
    landlordName: "Otiende Flats", landlordPhone: "0704556677",
    incomeSource: "other", employer: "Casual work, construction", monthlyIncome: 40000,
    kinName: "Grace Omondi", kinRelationship: "Wife", kinPhone: "0716889900",
    documents: idScans("samuel"),
    checksDone: ["id", "landlord"],
    notes: [{ id: "n2", author: "Carol", writtenAt: "2026-11-10", body: "Current landlord says he is 2 months behind. Income is 1.6x rent." }],
    decidedAt: "2026-11-10",
  },
  {
    id: "a6", reference: "APP-QW5ZR4", status: "approved",
    unitCode: "KIL-A203", propertyName: "Kilimani Court", monthlyRent: 27000,
    submittedAt: "2026-09-22", moveInDate: "2026-10-01", occupants: 1,
    applicantName: "Faith Chebet", idType: "national_id", idNumber: "30227481", dateOfBirth: "1993-02-14",
    phone: "0711998877", email: "faith.chebet@gmail.com", county: "Nairobi", estate: "Westlands",
    landlordName: "Mrs Kimani", landlordPhone: "0722889911",
    incomeSource: "employed", employer: "KPMG Kenya", monthlyIncome: 120000,
    kinName: "Daniel Chebet", kinRelationship: "Brother", kinPhone: "0790112233",
    documents: [...idScans("faith"), { label: "Pay slips, last 3 months", fileName: "kpmg-payslips.pdf", size: 1312 }],
    checksDone: ["id", "income", "employer", "landlord", "kin"], notes: [], decidedAt: "2026-09-25",
  },
  {
    id: "a7", reference: "APP-K3VN7D", status: "approved",
    unitCode: "RUA-05", propertyName: "Ruaka Heights", monthlyRent: 18500,
    submittedAt: "2026-11-12", moveInDate: "2026-12-01", occupants: 2,
    applicantName: "Kelvin Ouma", idType: "national_id", idNumber: "32557190", dateOfBirth: "1994-07-21",
    phone: "0757440022", email: null, county: "Kiambu", estate: "Banana",
    landlordName: "Mr Njoroge", landlordPhone: "0722300400",
    incomeSource: "employed", employer: "Twiga Foods", monthlyIncome: 68000,
    kinName: "Grace Ouma", kinRelationship: "Mother", kinPhone: "0711002003",
    documents: [...idScans("kelvin"), { label: "M-Pesa statement, 3 months", fileName: "mpesa-statement.pdf", size: 640 }],
    checksDone: ["id", "income", "employer", "landlord", "kin"], notes: [], decidedAt: "2026-11-18",
  },
]

export function findApplication(id: string): Application | undefined {
  return applications.find((application) => application.id === id)
}

export const vacantUnits: VacantUnit[] = [
  { unitCode: "KIL-A103", propertyName: "Kilimani Court", estate: "Kilimani, off Argwings Kodhek Rd", county: "Nairobi", bedrooms: 2, rent: 25000, deposit: 25000, waterDeposit: 2000, availableFrom: "2026-12-01" },
  { unitCode: "RUA-05", propertyName: "Ruaka Heights", estate: "Ruaka, near Two Rivers", county: "Kiambu", bedrooms: 1, rent: 18500, deposit: 18500, waterDeposit: 1500, availableFrom: "2026-12-01" },
]

export function findVacantUnit(unitCode: string): VacantUnit | undefined {
  return vacantUnits.find((unit) => unit.unitCode.toLowerCase() === unitCode.toLowerCase())
}

/** The landlord's M-Pesa Paybill. Tenants use their unit code as the account number. */
export const SAMPLE_PAYBILL = "522533"

export const tenantAccount: TenantAccount = {
  tenantName: "Mohamed Ali",
  unitCode: "KIL-A102",
  propertyName: "Kilimani Court",
  balance: 15000,
  dueDate: "2026-11-05",
  monthlyRent: 25000,
  paybill: SAMPLE_PAYBILL,
  accountNumber: "KIL-A102",
  lastPayment: { amount: 10000, paidAt: "2026-11-03", reference: "SKL3XYZ123" },
}

/** The number M-Pesa prompts go to unless the tenant types another one. */
export const tenantPhone = "0722456789"

/** One rent payment as the tenant sees it: what M-Pesa or the bank sent back. */
export type TenantPayment = {
  id: string
  /** Whole shillings. */
  amount: number
  /** ISO date and time, Africa/Nairobi. */
  paidAt: string
  method: PaymentMethod
  /** M-Pesa confirmation code or bank reference. */
  reference: string
  /** The phone that paid, for M-Pesa payments. */
  phone: string | null
  /** The month the payment counts towards, first day of the month. */
  forMonth: string
  /** What was still owed after this payment, whole shillings. */
  balanceAfter: number
}

// Newest first. Kept in memory until Prisma, so a simulated M-Pesa payment shows up here.
export const tenantPayments: TenantPayment[] = [
  { id: "skl3xyz123", amount: 10000, paidAt: "2026-11-03T19:42:00+03:00", method: "paybill", reference: "SKL3XYZ123", phone: tenantPhone, forMonth: "2026-11-01", balanceAfter: 15000 },
  { id: "sj4bq7kd2m", amount: 25000, paidAt: "2026-10-04T08:15:00+03:00", method: "paybill", reference: "SJ4BQ7KD2M", phone: tenantPhone, forMonth: "2026-10-01", balanceAfter: 0 },
  { id: "si2nw8vp5r", amount: 25000, paidAt: "2026-09-02T12:03:00+03:00", method: "mpesa_prompt", reference: "SI2NW8VP5R", phone: tenantPhone, forMonth: "2026-09-01", balanceAfter: 0 },
  { id: "sh1ka3tq9x", amount: 25000, paidAt: "2026-08-01T07:58:00+03:00", method: "mpesa_prompt", reference: "SH1KA3TQ9X", phone: tenantPhone, forMonth: "2026-08-01", balanceAfter: 0 },
]

export function findTenantPayment(id: string): TenantPayment | undefined {
  return tenantPayments.find((payment) => payment.id === id.toLowerCase())
}

/** A repair as the tenant reported it, with the details only they give. */
export type TenantRepair = MaintenanceRequest & {
  description: string
  bestTime: RepairVisitTime
  /** File name of the photo, when they added one. */
  photoName: string | null
}

// Newest first. Kept in memory until Prisma, so a new report shows up at once.
export const tenantRepairs: TenantRepair[] = [
  {
    ...maintenanceRequests[2],
    description: "No water from any tap since 6am. The caretaker says the tank on the roof is empty.",
    bestTime: "anytime",
    photoName: null,
  },
  {
    id: "m10", unitCode: "KIL-A102", title: "Bathroom light keeps going off", category: "electrical",
    priority: "normal", status: "completed", reportedAt: "2026-09-14", reportedBy: { name: "Mohamed Ali", role: "tenant" },
    fixer: { name: "Otieno Electricals", trade: "Electrician", phone: "0711223344" }, scheduledFor: "2026-09-16", completedAt: "2026-09-16", cost: 1200,
    description: "The bathroom bulb flickers and goes off after a few minutes. Changed the bulb, same problem.",
    bestTime: "evening",
    photoName: null,
  },
]

export function findTenantRepair(id: string): TenantRepair | undefined {
  return tenantRepairs.find((repair) => repair.id === id)
}

export const tenantNotices: Notice[] = [
  {
    id: "n1",
    title: "Water shut off on Saturday 29 November",
    body: "Nairobi Water will work on the main line from 8am to 2pm. Please store water on Friday evening.",
    postedAt: "2026-11-18",
  },
  {
    id: "n2",
    title: "December rent is due on Monday 1 December",
    body: "Pay by Paybill 522533 with your unit code as the account number, or pay with M-Pesa from this app.",
    postedAt: "2026-11-10",
  },
  {
    id: "n3",
    title: "Gate closes at 11pm from 1 November",
    body: "The night guard will open for residents after 11pm. Visitors after that time must be met at the gate.",
    postedAt: "2026-10-28",
  },
]
