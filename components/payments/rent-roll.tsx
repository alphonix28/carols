import Link from "next/link"
import { PhoneIcon } from "lucide-react"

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
import { RentStatusBadge } from "@/components/payments/rent-status-badge"
import { formatDate, phoneHref } from "@/lib/format"
import { receiptHref } from "@/lib/receipts"
import type { RentRollRow } from "@/lib/types"
import { cn } from "@/lib/utils"

export type RentRollProps = React.ComponentProps<"div"> & {
  rows: RentRollRow[]
}

function balanceOf(row: RentRollRow) {
  return row.due - row.paid
}

function LastPaymentLink({ row, children, className }: { row: RentRollRow; children: React.ReactNode; className?: string }) {
  if (!row.lastPaymentAt) return null
  return (
    <Link
      href={receiptHref({ unitCode: row.unitCode, paidOn: row.lastPaymentAt })}
      className={cn("rounded-sm underline-offset-4 outline-none hover:text-foreground hover:underline focus-visible:ring-3 focus-visible:ring-ring/50", className)}
    >
      {children}
      <span className="sr-only">, receipt for {row.unitCode}</span>
    </Link>
  )
}

// Table on wide screens; a two-line list on phones so nobody scrolls sideways.
export function RentRoll({ rows, className, ...props }: RentRollProps) {
  return (
    <div className={cn("overflow-hidden rounded-xl border bg-card", className)} {...props}>
      <Table className="hidden md:table">
        <TableHeader>
          <TableRow>
            <TableHead className="pl-4">Unit</TableHead>
            <TableHead>Tenant</TableHead>
            <TableHead className="text-right">Due</TableHead>
            <TableHead className="text-right">Paid</TableHead>
            <TableHead className="text-right">Balance</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Last payment</TableHead>
            <TableHead className="pr-4">
              <span className="sr-only">Actions</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((row) => {
            const balance = balanceOf(row)
            return (
              <TableRow key={row.unitCode}>
                <TableCell className="pl-4 font-medium">{row.unitCode}</TableCell>
                <TableCell className={cn(!row.tenantName && "text-muted-foreground")}>
                  {row.tenantName ?? "No tenant"}
                </TableCell>
                <TableCell className="text-right">
                  {row.due ? <MoneyAmount amount={row.due} tone="muted" /> : null}
                </TableCell>
                <TableCell className="text-right">
                  {row.due ? <MoneyAmount amount={row.paid} tone="muted" /> : null}
                </TableCell>
                <TableCell className="text-right font-medium">
                  {row.due ? (
                    <MoneyAmount amount={balance} tone={balance > 0 ? "owed" : "default"} />
                  ) : null}
                </TableCell>
                <TableCell>
                  <RentStatusBadge status={row.status} daysLate={row.daysLate} />
                </TableCell>
                <TableCell className="text-muted-foreground">
                  {row.lastPaymentAt ? <LastPaymentLink row={row}>{formatDate(row.lastPaymentAt)}</LastPaymentLink> : null}
                </TableCell>
                <TableCell className="pr-4 text-right">
                  {row.phone && balance > 0 ? (
                    <a
                      href={phoneHref(row.phone)}
                      className={buttonVariants({ variant: "ghost", size: "icon-sm" })}
                      aria-label={`Call ${row.tenantName}`}
                    >
                      <PhoneIcon />
                    </a>
                  ) : null}
                </TableCell>
              </TableRow>
            )
          })}
        </TableBody>
      </Table>

      <ul className="divide-y md:hidden">
        {rows.map((row) => {
          const balance = balanceOf(row)
          return (
            <li key={row.unitCode} className="flex items-start justify-between gap-3 px-4 py-3">
              <div className="flex min-w-0 flex-col gap-1">
                <p className="truncate font-medium">
                  {row.unitCode}
                  <span className={cn("font-normal", row.tenantName ? "text-foreground" : "text-muted-foreground")}>
                    {" "}
                    {row.tenantName ?? "No tenant"}
                  </span>
                </p>
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <RentStatusBadge status={row.status} daysLate={row.daysLate} />
                  {row.lastPaymentAt ? (
                    <LastPaymentLink row={row} className="-my-1 py-1 text-xs text-muted-foreground">
                      Last paid {formatDate(row.lastPaymentAt)}
                    </LastPaymentLink>
                  ) : null}
                </div>
              </div>
              <div className="flex shrink-0 flex-col items-end gap-1 text-sm">
                {row.due ? (
                  <>
                    <MoneyAmount
                      amount={balance > 0 ? balance : row.paid}
                      tone={balance > 0 ? "owed" : "default"}
                      className="font-medium"
                    />
                    <span className="text-xs text-muted-foreground">
                      {balance > 0 ? "owed" : "paid"}
                    </span>
                  </>
                ) : null}
              </div>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
