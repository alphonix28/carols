"use client"

import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  ReferenceDot,
  ReferenceLine,
  XAxis,
  YAxis,
  type TooltipContentProps,
} from "recharts"

import { ChartContainer, ChartTooltip, type ChartConfig } from "@/components/ui/chart"
import { ChartTooltipCard } from "@/components/shared/chart-tooltip-card"
import type { PacePoint } from "@/lib/analytics"
import { formatKES, formatKESCompact } from "@/lib/format"
import { cn } from "@/lib/utils"

export type CollectionPaceChartProps = {
  data: PacePoint[]
  expected: number
  today: number
  monthName: string
  lastMonthName: string
  className?: string
}

type PaceTooltipProps = TooltipContentProps<number, string> & {
  monthName: string
  lastMonthName: string
}

function PaceTooltip({ active, payload, label, monthName, lastMonthName }: PaceTooltipProps) {
  if (!active || !payload?.length) return null
  const point = payload[0].payload as PacePoint
  const rows = [
    ...(point.thisMonth !== null
      ? [{ name: monthName, value: formatKES(point.thisMonth), color: "var(--color-thisMonth)" }]
      : []),
    { name: lastMonthName, value: formatKES(point.lastMonth), color: "var(--color-lastMonth)" },
  ]
  return <ChartTooltipCard title={`Collected by day ${label}`} rows={rows} />
}

// Running total by day. Payments land on specific days, so the lines step rather
// than curve: a smooth line would invent money arriving in between.
export function CollectionPaceChart({
  data,
  expected,
  today,
  monthName,
  lastMonthName,
  className,
}: CollectionPaceChartProps) {
  const config = {
    thisMonth: { label: monthName, color: "var(--primary)" },
    lastMonth: { label: lastMonthName, color: "var(--muted-foreground)" },
  } satisfies ChartConfig
  const todayValue = data.find((d) => d.day === today)?.thisMonth ?? 0

  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground" aria-label="Legend">
        <li className="flex items-center gap-1.5">
          <span aria-hidden className="h-0.5 w-3 rounded-full bg-primary" />
          {monthName}, so far
        </li>
        <li className="flex items-center gap-1.5">
          <span aria-hidden className="h-0.5 w-3 rounded-full bg-muted-foreground" />
          {lastMonthName}
        </li>
        <li className="flex items-center gap-1.5">
          <span aria-hidden className="h-px w-3 bg-muted-foreground/50" />
          Rent due this month
        </li>
      </ul>
      <ChartContainer
        config={config}
        className="aspect-auto h-52 w-full sm:h-60"
        role="img"
        aria-label={`Rent collected by day of the month: ${formatKES(todayValue)} by day ${today} in ${monthName}.`}
      >
        <ComposedChart data={data} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
          <CartesianGrid vertical={false} stroke="var(--border)" />
          <XAxis
            dataKey="day"
            tickLine={false}
            axisLine={false}
            ticks={[1, 8, 15, 22, 29]}
            tickMargin={8}
          />
          <YAxis
            tickLine={false}
            axisLine={false}
            width={40}
            tickFormatter={(v: number) => formatKESCompact(v)}
            domain={[0, (max: number) => Math.max(max, expected) * 1.05]}
          />
          <ReferenceLine
            y={expected}
            stroke="var(--muted-foreground)"
            strokeOpacity={0.5}
            strokeWidth={1}
            ifOverflow="extendDomain"
            label={{
              value: `Due ${formatKESCompact(expected)}`,
              position: "insideTopLeft",
              fill: "var(--muted-foreground)",
              fontSize: 11,
            }}
          />
          <ChartTooltip
            cursor={{ stroke: "var(--border)", strokeWidth: 1 }}
            content={(props) => (
              <PaceTooltip
                {...(props as TooltipContentProps<number, string>)}
                monthName={monthName}
                lastMonthName={lastMonthName}
              />
            )}
          />
          <Line
            dataKey="lastMonth"
            type="stepAfter"
            stroke="var(--color-lastMonth)"
            strokeOpacity={0.6}
            strokeWidth={2}
            dot={false}
            activeDot={{ r: 4, strokeWidth: 2, stroke: "var(--card)" }}
            isAnimationActive={false}
          />
          <Area
            dataKey="thisMonth"
            type="stepAfter"
            stroke="var(--color-thisMonth)"
            strokeWidth={2}
            fill="var(--color-thisMonth)"
            fillOpacity={0.1}
            connectNulls={false}
            dot={false}
            activeDot={{ r: 4, strokeWidth: 2, stroke: "var(--card)" }}
            isAnimationActive={false}
          />
          <ReferenceDot
            x={today}
            y={todayValue}
            r={4}
            fill="var(--color-thisMonth)"
            stroke="var(--card)"
            strokeWidth={2}
          />
        </ComposedChart>
      </ChartContainer>
    </div>
  )
}
