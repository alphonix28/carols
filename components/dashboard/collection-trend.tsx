import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { CollectionTrendChart } from "@/components/dashboard/collection-trend-chart"
import type { TrendPoint } from "@/lib/analytics"
import { formatPercent } from "@/lib/format"
import { cn } from "@/lib/utils"

export type CollectionTrendProps = React.ComponentProps<typeof Card> & {
  data: TrendPoint[]
}

export function CollectionTrend({ data, className, ...props }: CollectionTrendProps) {
  // The current month is still running, so it stays out of the summary.
  const complete = data.slice(0, -1)
  const average = complete.reduce((sum, p) => sum + p.rate, 0) / (complete.length || 1)
  const worst = complete.reduce((low, p) => (p.rate < low.rate ? p : low), complete[0] ?? data[0])

  return (
    <Card className={cn(className)} {...props}>
      <CardHeader>
        <CardTitle>Last 12 months</CardTitle>
        <CardDescription>
          On average you collect {formatPercent(average)} of the rent due. The weakest month was{" "}
          {worst.month} at {formatPercent(worst.rate)}.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <CollectionTrendChart data={data} />
      </CardContent>
    </Card>
  )
}
