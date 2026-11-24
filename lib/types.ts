export type RentStatus = "paid" | "partial" | "unpaid" | "overdue" | "vacant"

export type MaintenanceStatus = "new" | "scheduled" | "in_progress" | "completed"

export type MaintenancePriority = "emergency" | "high" | "normal"

export type RentRollRow = {
  unitCode: string
  propertyName: string
  tenantName: string | null
  phone: string | null
  /** Amounts are whole shillings. */
  due: number
  paid: number
  status: RentStatus
  daysLate: number
  lastPaymentAt: string | null
}

export type PropertyKind = "apartments" | "townhouses" | "house"

export type Property = {
  id: string
  name: string
  kind: PropertyKind
  estate: string
  county: string
  units: number
  occupied: number
  monthlyRent: number
  collectedThisMonth: number
}

export type MaintenanceCategory = "plumbing" | "electrical" | "water" | "doors_locks" | "painting" | "other"

export type MaintenanceFixer = {
  name: string
  /** What they do, e.g. "Plumber". Shown so the landlord knows who to call back. */
  trade: string
  phone: string
}

export type MaintenanceRequest = {
  id: string
  unitCode: string
  title: string
  category: MaintenanceCategory
  priority: MaintenancePriority
  status: MaintenanceStatus
  reportedAt: string
  reportedBy: { name: string; role: "tenant" | "caretaker" }
  fixer: MaintenanceFixer | null
  /** The day the fixer is booked to come. */
  scheduledFor: string | null
  completedAt: string | null
  /** What the job cost, whole shillings. Set once it is fixed. */
  cost: number | null
  /** What the tenant or caretaker wrote beyond the title. */
  description?: string
  /** A photo sent with the report, from the uploads store. */
  photo?: { src: string; alt: string }
}

export type ApplicationStatus = "new" | "in_review" | "approved" | "declined"

export type IdType = "national_id" | "alien_id" | "passport"

export type IncomeSource = "employed" | "self_employed" | "other"

export type ScreeningCheckId = "id" | "income" | "employer" | "landlord" | "kin"

export type ApplicationDocument = {
  label: string
  fileName: string
  /** Kilobytes. */
  size: number
}

export type ApplicationNote = {
  id: string
  author: string
  writtenAt: string
  body: string
}

export type Application = {
  id: string
  /** The code the applicant got by SMS, e.g. APP-7KQ2MX. */
  reference: string
  status: ApplicationStatus
  unitCode: string
  propertyName: string
  /** Rent when they applied, whole shillings. */
  monthlyRent: number
  submittedAt: string
  moveInDate: string
  occupants: number
  applicantName: string
  idType: IdType
  idNumber: string
  dateOfBirth: string
  phone: string
  email: string | null
  county: string
  estate: string
  landlordName: string | null
  landlordPhone: string | null
  incomeSource: IncomeSource
  employer: string
  /** Whole shillings. */
  monthlyIncome: number
  kinName: string
  kinRelationship: string
  kinPhone: string
  documents: ApplicationDocument[]
  checksDone: ScreeningCheckId[]
  notes: ApplicationNote[]
  decidedAt: string | null
}

export type TenantAccount = {
  tenantName: string
  unitCode: string
  propertyName: string
  balance: number
  dueDate: string
  monthlyRent: number
  paybill: string
  accountNumber: string
  lastPayment: { amount: number; paidAt: string; reference: string } | null
}

export type VacantUnit = {
  unitCode: string
  propertyName: string
  estate: string
  county: string
  bedrooms: number
  /** Whole shillings. */
  rent: number
  deposit: number
  waterDeposit: number
  availableFrom: string
}

export type Notice = {
  id: string
  title: string
  body: string
  postedAt: string
}

export type UnitStatus = "occupied" | "notice" | "reserved" | "vacant" | "maintenance"

export type UnitType = "single_room" | "bedsitter" | "one_bedroom" | "two_bedroom" | "three_bedroom" | "shop"

export type Allocation = {
  /** Set when the unit went to an approved applicant. */
  applicationId: string | null
  name: string
  phone: string
  moveInDate: string
  rent: number
  deposit: number
  /** The unit is held until this date for the deposit and first month to be paid. */
  holdUntil: string
}

export type Unit = {
  unitCode: string
  propertyId: string
  /** 0 is the ground floor. */
  floor: number
  type: UnitType
  /** Whole shillings. */
  rent: number
  deposit: number
  waterDeposit: number
  status: UnitStatus
  tenantName: string | null
  tenantPhone: string | null
  /** Vacant units: the day the last tenant left. */
  vacantSince: string | null
  /** Units on notice: the day the tenant leaves. */
  moveOutDate: string | null
  maintenanceNote: string | null
  allocation: Allocation | null
}

export type Tenant = {
  /** Lowercased unit code until tenants get their own ids from the database. */
  id: string
  name: string
  phone: string
  unitCode: string
  propertyId: string
  propertyName: string
  /** Whole shillings. */
  rent: number
  /** What they still owe this month, whole shillings. */
  balance: number
  rentStatus: RentStatus
  daysLate: number
  lastPaymentAt: string | null
  movedInAt: string
  /** Set once they have given notice. */
  moveOutDate: string | null
}
