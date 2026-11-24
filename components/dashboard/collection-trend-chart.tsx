"use client"

import { Bar, BarChart, CartesianGrid, Cell, XAxis, YAxis, type TooltipContentProps } from "recharts"

import { ChartContainer, ChartTooltip, type ChartConfig } from "@/components/ui/chart"
import { ChartTooltipCard } from "@/components/shared/chart-tooltip-card"
import type { TrendPoint } from "@/lib/analytics"
import { formatKES, formatKESCompact, formatPercent } from "@/lib/format"
import { cn } from "@/lib/utils"

const config = {
  collected: { label: "Collected", color: "var(--primary)" },
  notCollected: { label: "Not collected", color: "var(--series-4)" },
} satisfies ChartConfig

type TrendTooltipProps = TooltipContentProps<number, string> & { lastIndex: number; data: TrendPoint[] }

function TrendTooltip({ active, payload, data, lastIndex }: TrendTooltipProps) {
  if (!active || !payload?.length) return null
  const point = payload[0].payload as TrendPoint
  const isCurrent = data.indexOf(point) === lastIndex
  return (
    <ChartTooltipCard
      title={`${point.month}, ${formatPercent(point.rate)} collected`}
      note={isCurrent ? "This month so far" : undefined}
      rows={[
        { name: "collected", value: formatKES(point.collected), color: "var(--color-collected)", mark: "rect" },
        { name: "not collected", value: formatKES(point.notCollected), color: "var(--color-notCollected)", mark: "rect" },
      ]}
    />
  )
}

export type CollectionTrendChartProps = {
  data: TrendPoint[]
  className?: string
}

export function CollectionTrendChart({ data, className }: CollectionTrendChartProps) {
  const lastIndex = data.length - 1
  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground" aria-label="Legend">
        <li className="flex items-center gap-1.5">
          <span aria-hidden className="size-2.5 rounded-xs bg-primary" />
          Collected
        </li>
        <li className="flex items-center gap-1.5">
          <span aria-hidden className="size-2.5 rounded-xs bg-series-4" />
          Not collected
        </li>
        <li className="flex items-center gap-1.5">
          <span aria-hidden className="size-2.5 rounded-xs bg-primary/40" />
          This month so far
        </li>
      </ul>
      <ChartContainer
        config={config}
        className="aspect-auto h-56 w-full"
        role="img"
        aria-label="Rent collected and not collected for each of the last 12 months"
      >
        <BarChart data={data} margin={{ top: 8, right: 0, left: 0, bottom: 0 }} barCategoryGap="30%">
          <CartesianGrid vertical={false} stroke="var(--border)" />
          <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={8} interval="preserveStartEnd" minTickGap={8} />
          <YAxis tickLine={false} axisLine={false} width={40} tickFormatter={(v: number) => formatKESCompact(v)} />
          <ChartTooltip
            cursor={{ fill: "var(--muted)", opacity: 0.6 }}
            content={(props) => (
              <TrendTooltip {...(props as TooltipContentProps<number, string>)} data={data} lastIndex={lastIndex} />
            )}
          />
          {/* The 1px stroke in the card colour on each segment makes the 2px gap between them. */}
          <Bar dataKey="collected" stackId="rent" maxBarSize={24} stroke="var(--card)" strokeWidth={1} isAnimationActive={false}>
            {data.map((point, i) => (
              <Cell key={point.month} fill="var(--color-collected)" fillOpacity={i === lastIndex ? 0.4 : 1} />
            ))}
          </Bar>
          <Bar
            dataKey="notCollected"
            stackId="rent"
            maxBarSize={24}
            radius={[4, 4, 0, 0]}
            stroke="var(--card)"
            strokeWidth={1}
            isAnimationActive={false}
          >
            {data.map((point, i) => (
              <Cell key={point.month} fill="var(--color-notCollected)" fillOpacity={i === lastIndex ? 0.4 : 1} />
            ))}
          </Bar>
        </BarChart>
      </ChartContainer>
    </div>
  )
}
