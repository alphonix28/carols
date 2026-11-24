import Link from "next/link"

import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { buttonVariants } from "@/components/ui/button"
import { MoneyAmount } from "@/components/shared/money-amount"
import { RentStatusBadge } from "@/components/payments/rent-status-badge"
import type { RentRollRow } from "@/lib/types"
import { cn } from "@/lib/utils"

export type OwingListProps = React.ComponentProps<typeof Card> & {
  rows: RentRollRow[]
  totalOwing: number
}

export function OwingList({ rows, totalOwing, className, ...props }: OwingListProps) {
  return (
    <Card className={cn(className)} {...props}>
      <CardHeader>
        <CardTitle>Who owes</CardTitle>
        <CardDescription>Longest overdue first</CardDescription>
        <CardAction>
          <Link
            href="/payments?show=owing"
            className={buttonVariants({ variant: "outline", size: "sm" })}
          >
            See all {totalOwing}
          </Link>
        </CardAction>
      </CardHeader>
      <CardContent className="px-0">
        <ul className="divide-y">
          {rows.map((row) => (
            <li key={row.unitCode} className="flex items-center justify-between gap-3 px-4 py-2.5">
              <div className="flex min-w-0 flex-col gap-1">
                <p className="truncate text-sm">
                  <span className="font-medium">{row.tenantName}</span>{" "}
                  <span className="text-muted-foreground">{row.unitCode}</span>
                </p>
                <RentStatusBadge status={row.status} daysLate={row.daysLate} />
              </div>
              <MoneyAmount amount={row.due - row.paid} tone="owed" className="text-sm font-medium" />
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  )
}
