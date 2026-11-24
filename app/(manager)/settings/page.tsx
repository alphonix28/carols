import { Suspense } from "react"
import type { Metadata } from "next"

import { Skeleton } from "@/components/ui/skeleton"
import { PageContainer } from "@/components/layout/page-container"
import { FilterLinks } from "@/components/shared/filter-links"
import { PageHeader, PageHeaderDescription, PageHeaderTitle } from "@/components/shared/page-header"
import { SampleDataNotice } from "@/components/shared/sample-data-notice"
import { BillingForm } from "@/components/settings/billing-form"
import { InviteStaffForm } from "@/components/settings/invite-staff-form"
import { OrganisationForm } from "@/components/settings/organisation-form"
import { PaymentsForm } from "@/components/settings/payments-form"
import { RemindersForm } from "@/components/settings/reminders-form"
import { SettingsSection } from "@/components/settings/settings-section"
import { StaffList } from "@/components/settings/staff-list"
import { formatDate } from "@/lib/format"
import { tenantAccount } from "@/lib/sample-data"
import {
  parseSettingsTab,
  propertyOptions,
  sampleBilling,
  sampleOrganisation,
  samplePayments,
  sampleReminders,
  sampleStaff,
  settingsTabs,
  settingsTabTitles,
  type SettingsTab,
} from "@/lib/settings"
import { TODAY } from "@/lib/sample-analytics"

export const metadata: Metadata = { title: "Settings" }

/** The next due date after today, for the reminder example. */
function nextDueDate(dueDay: number): string {
  const [year, month, day] = TODAY.split("-").map(Number)
  const next = day < dueDay ? new Date(Date.UTC(year, month - 1, dueDay)) : new Date(Date.UTC(year, month, dueDay))
  return next.toISOString().slice(0, 10)
}

function ActiveTab({ tab }: { tab: SettingsTab }) {
  if (tab === "billing") return <BillingForm settings={sampleBilling} exampleRent={tenantAccount.monthlyRent} />
  if (tab === "payments") {
    return <PaymentsForm settings={samplePayments} exampleUnit={tenantAccount.unitCode} examplePhone="0712345678" />
  }
  if (tab === "reminders") {
    return (
      <RemindersForm
        settings={sampleReminders}
        accountFormat={samplePayments.accountFormat}
        sample={{
          name: tenantAccount.tenantName,
          amount: tenantAccount.monthlyRent,
          unit: tenantAccount.unitCode,
          paybill: samplePayments.shortcode,
          dueDate: formatDate(nextDueDate(sampleBilling.rentDueDay)),
        }}
      />
    )
  }
  if (tab === "staff") {
    const properties = propertyOptions()
    return (
      <div className="flex flex-col">
        <SettingsSection
          title="Your team"
          description="Everyone who can sign in. Caretakers only see the properties they look after."
        >
          <StaffList staff={sampleStaff} properties={properties} />
        </SettingsSection>
        <InviteStaffForm properties={properties} />
      </div>
    )
  }
  return <OrganisationForm settings={sampleOrganisation} />
}

async function SettingsTabs({ searchParams }: { searchParams: PageProps<"/settings">["searchParams"] }) {
  const { tab } = await searchParams
  const active = parseSettingsTab(tab)

  return (
    <>
      <FilterLinks
        aria-label="Settings sections"
        active={active}
        options={settingsTabs.map((t) => ({
          value: t,
          label: settingsTabTitles[t],
          href: t === "organisation" ? "/settings" : `/settings?tab=${t}`,
        }))}
      />
      {/* Keyed so switching tabs starts each form from its saved values. */}
      <div key={active} className="max-w-4xl">
        <ActiveTab tab={active} />
      </div>
    </>
  )
}

function SettingsSkeleton() {
  return (
    <div className="flex flex-col gap-6">
      <Skeleton className="h-9 w-full max-w-xl" />
      <Skeleton className="h-96 w-full max-w-4xl rounded-xl" />
    </div>
  )
}

export default function SettingsPage(props: PageProps<"/settings">) {
  return (
    <PageContainer>
      <PageHeader>
        <div className="flex flex-col gap-1">
          <PageHeaderTitle>Settings</PageHeaderTitle>
          <PageHeaderDescription>Rules that apply across all your properties.</PageHeaderDescription>
        </div>
      </PageHeader>

      <SampleDataNotice />

      <Suspense fallback={<SettingsSkeleton />}>
        <SettingsTabs searchParams={props.searchParams} />
      </Suspense>
    </PageContainer>
  )
}
