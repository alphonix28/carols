import Link from "next/link"
import { MessageSquareIcon, PhoneIcon } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { MoneyAmount } from "@/components/shared/money-amount"
import { PhoneLink } from "@/components/shared/phone-link"
import { TenantBalance } from "@/components/tenants/tenant-balance"
import { TenantStatus } from "@/components/tenants/tenant-status"
import { formatMonth, phoneHref, smsHref } from "@/lib/format"
import { tenantHref } from "@/lib/tenants"
import type { Tenant } from "@/lib/types"
import { cn } from "@/lib/utils"

export type TenantDirectoryProps = React.ComponentProps<"div"> & {
  tenants: Tenant[]
}

// The name is the link; its ::after stretches over the row so the whole row opens
// the profile. The contact buttons sit above that layer so they still call or text.
const rowLink = "outline-none after:absolute after:inset-0 focus-visible:underline"

function ContactButtons({ tenant }: { tenant: Tenant }) {
  return (
    <div className="relative z-10 flex shrink-0 items-center justify-end gap-1">
      <a
        href={smsHref(tenant.phone)}
        className={buttonVariants({ variant: "ghost", size: "icon-sm" })}
        aria-label={`Send SMS to ${tenant.name}`}
      >
        <MessageSquareIcon />
      </a>
      <a
        href={phoneHref(tenant.phone)}
        className={buttonVariants({ variant: "ghost", size: "icon-sm" })}
        aria-label={`Call ${tenant.name}`}
      >
        <PhoneIcon />
      </a>
    </div>
  )
}

// Table from lg up, where the sidebar leaves room for every column; a stacked
// list below that so nobody on a phone scrolls sideways.
export function TenantDirectory({ tenants, className, ...props }: TenantDirectoryProps) {
  return (
    <div className={cn("overflow-hidden rounded-xl border bg-card", className)} {...props}>
      <Table className="hidden lg:table">
        <TableHeader>
          <TableRow>
            <TableHead className="pl-4">Tenant</TableHead>
            <TableHead>Unit</TableHead>
            <TableHead className="hidden xl:table-cell">Phone</TableHead>
            <TableHead className="text-right">Rent</TableHead>
            <TableHead className="text-right">Owes</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="hidden 2xl:table-cell">Tenant since</TableHead>
            <TableHead className="pr-4">
              <span className="sr-only">Contact</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {tenants.map((tenant) => (
            <TableRow key={tenant.id} className="relative">
              <TableCell className="pl-4">
                <Link href={tenantHref(tenant)} className={cn("font-medium", rowLink)}>
                  {tenant.name}
                </Link>
              </TableCell>
              <TableCell>
                {tenant.unitCode}
                <span className="text-muted-foreground"> {tenant.propertyName}</span>
              </TableCell>
              <TableCell className="hidden xl:table-cell">
                <PhoneLink phone={tenant.phone} className="text-muted-foreground" />
              </TableCell>
              <TableCell className="text-right">
                <MoneyAmount amount={tenant.rent} tone="muted" />
              </TableCell>
              <TableCell className="text-right">
                <TenantBalance balance={tenant.balance} />
              </TableCell>
              <TableCell>
                <TenantStatus tenant={tenant} />
              </TableCell>
              <TableCell className="hidden text-muted-foreground 2xl:table-cell">
                {formatMonth(tenant.movedInAt)}
              </TableCell>
              <TableCell className="pr-4">
                <ContactButtons tenant={tenant} />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <ul className="divide-y lg:hidden">
        {tenants.map((tenant) => (
          <li key={tenant.id} className="relative flex items-start gap-2 py-3 pr-2 pl-4">
            <div className="flex min-w-0 flex-1 flex-col gap-1.5">
              <div className="flex items-baseline justify-between gap-3">
                <Link href={tenantHref(tenant)} className={cn("truncate font-medium", rowLink)}>
                  {tenant.name}
                </Link>
                <TenantBalance balance={tenant.balance} className="shrink-0 text-sm" />
              </div>
              <p className="truncate text-sm text-muted-foreground">
                {tenant.unitCode} {tenant.propertyName}
              </p>
              <TenantStatus tenant={tenant} />
            </div>
            <ContactButtons tenant={tenant} />
          </li>
        ))}
      </ul>
    </div>
  )
}
