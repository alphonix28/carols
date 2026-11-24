import { Suspense } from "react"
import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { MessageSquareIcon, PhoneIcon } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { PageContainer } from "@/components/layout/page-container"
import { BackLink } from "@/components/shared/back-link"
import {
  PageHeader,
  PageHeaderActions,
  PageHeaderDescription,
  PageHeaderTitle,
} from "@/components/shared/page-header"
import { ApplicationSummary } from "@/components/tenants/application-summary"
import { PaymentHistory } from "@/components/tenants/payment-history"
import { RentThisMonth } from "@/components/tenants/rent-this-month"
import { TenancyDetails } from "@/components/tenants/tenancy-details"
import { TenantRepairs } from "@/components/tenants/tenant-repairs"
import { TenantStatus } from "@/components/tenants/tenant-status"
import { formatMonth, phoneHref, smsHref } from "@/lib/format"
import { SAMPLE_MONTH, SAMPLE_PAYBILL } from "@/lib/sample-data"
import { applicationFor, findTenant, paymentsFor, repairsFor, tenants } from "@/lib/tenants"
import { findUnit } from "@/lib/units"

export function generateStaticParams() {
  return tenants.map((tenant) => ({ id: tenant.id }))
}

export async function generateMetadata(props: PageProps<"/tenants/[id]">): Promise<Metadata> {
  const { id } = await props.params
  const tenant = findTenant(id)
  return { title: tenant ? `${tenant.name}, ${tenant.unitCode}` : "Tenant" }
}

// The back link renders at once; everything that depends on which tenant waits
// for params inside Suspense, so navigating here never blocks.
async function TenantProfile({ params }: { params: PageProps<"/tenants/[id]">["params"] }) {
  const { id } = await params
  const tenant = findTenant(id)
  const unit = tenant ? findUnit(tenant.unitCode) : undefined
  if (!tenant || !unit) notFound()

  const firstName = tenant.name.split(" ")[0]
  const application = applicationFor(tenant)

  return (
    <>
      <PageHeader>
        <div className="flex flex-col gap-1.5">
          <PageHeaderTitle>{tenant.name}</PageHeaderTitle>
          <PageHeaderDescription>
            {tenant.unitCode}, {tenant.propertyName}. Tenant since {formatMonth(tenant.movedInAt)}
          </PageHeaderDescription>
          <TenantStatus tenant={tenant} />
        </div>
        <PageHeaderActions>
          <a href={smsHref(tenant.phone)} className={buttonVariants({ variant: "outline" })}>
            <MessageSquareIcon data-icon="inline-start" />
            Send SMS
          </a>
          <a href={phoneHref(tenant.phone)} className={buttonVariants({ variant: "outline" })}>
            <PhoneIcon data-icon="inline-start" />
            Call {firstName}
          </a>
        </PageHeaderActions>
      </PageHeader>

      <div className="grid items-start gap-4 lg:grid-cols-3">
        <div className="flex flex-col gap-4 lg:col-span-2">
          <RentThisMonth tenant={tenant} month={SAMPLE_MONTH} />
          <PaymentHistory payments={paymentsFor(tenant)} />
        </div>

        <aside aria-label="Tenancy and contacts" className="flex flex-col gap-4">
          <TenancyDetails tenant={tenant} unit={unit} paybill={SAMPLE_PAYBILL} />
          {application ? <ApplicationSummary application={application} /> : null}
          <TenantRepairs requests={repairsFor(tenant)} />
        </aside>
      </div>
    </>
  )
}

function ProfileSkeleton() {
  return (
    <>
      <div className="flex flex-col gap-2">
        <Skeleton className="h-8 w-56" />
        <Skeleton className="h-4 w-72 max-w-full" />
      </div>
      <div className="grid items-start gap-4 lg:grid-cols-3">
        <Skeleton className="h-64 rounded-xl lg:col-span-2" />
        <Skeleton className="h-64 rounded-xl" />
      </div>
    </>
  )
}

export default function TenantPage(props: PageProps<"/tenants/[id]">) {
  return (
    <PageContainer>
      <BackLink href="/tenants" className="-mb-4">
        Tenants
      </BackLink>
      <Suspense fallback={<ProfileSkeleton />}>
        <TenantProfile params={props.params} />
      </Suspense>
    </PageContainer>
  )
}
