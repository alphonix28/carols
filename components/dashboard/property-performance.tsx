import Link from "next/link"

import { buttonVariants } from "@/components/ui/button"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Meter } from "@/components/shared/meter"
import { MoneyAmount } from "@/components/shared/money-amount"
import type { PropertyPerformance as PropertyRow } from "@/lib/analytics"
import { formatPercent } from "@/lib/format"
import { cn } from "@/lib/utils"

export type PropertyPerformanceProps = React.ComponentProps<typeof Card> & {
  rows: PropertyRow[]
}

export function PropertyPerformance({ rows, className, ...props }: PropertyPerformanceProps) {
  const sorted = [...rows].sort((a, b) => a.collected / (a.expected || 1) - b.collected / (b.expected || 1))
  const weakest = sorted[0]
  return (
    <Card className={cn(className)} {...props}>
      <CardHeader>
        <CardTitle>By property</CardTitle>
        <CardDescription>
          {rows.length > 1 && weakest
            ? `${weakest.name} is furthest behind at ${formatPercent(weakest.collected / (weakest.expected || 1))} collected.`
            : "Lowest collection rate first."}
        </CardDescription>
        <CardAction>
          <Link href="/properties" className={buttonVariants({ variant: "outline", size: "sm" })}>
            All properties
          </Link>
        </CardAction>
      </CardHeader>
      <CardContent className="px-0">
        <table className="w-full text-sm">
          <caption className="sr-only">Rent collected and occupancy for each property this month</caption>
          <thead className="text-xs text-muted-foreground">
            <tr className="border-b">
              <th scope="col" className="px-4 pb-2 text-left font-normal">Property</th>
              <th scope="col" className="hidden px-4 pb-2 text-right font-normal sm:table-cell">Let</th>
              <th scope="col" className="px-4 pb-2 text-left font-normal">Collected</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {sorted.map((row) => {
              const rate = row.expected ? row.collected / row.expected : 0
              return (
                <tr key={row.id}>
                  <th scope="row" className="px-4 py-3 text-left font-medium">
                    {row.name}
                    <span className="block text-xs font-normal text-muted-foreground sm:hidden">
                      {row.occupied} of {row.units} let
                    </span>
                  </th>
                  <td className="hidden px-4 py-3 text-right tabular-nums sm:table-cell">
                    {row.occupied} of {row.units}
                  </td>
                  <td className="w-1/2 px-4 py-3">
                    <div className="flex flex-col gap-1.5">
                      <div className="flex items-baseline justify-between gap-2">
                        <MoneyAmount amount={row.collected} className="font-medium" />
                        <span className="text-xs text-muted-foreground tabular-nums">{formatPercent(rate)}</span>
                      </div>
                      <Meter value={rate} />
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </CardContent>
    </Card>
  )
}
