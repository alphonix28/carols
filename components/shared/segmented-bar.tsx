"use client"

import { cva } from "class-variance-authority"

import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"

// Slots follow the validated categorical order in globals.css and are never cycled.
const segmentVariants = cva(
  "flex h-full min-w-0 items-center rounded-sm px-2 text-xs font-semibold outline-none transition-opacity hover:opacity-85 focus-visible:ring-3 focus-visible:ring-ring/50",
  {
    variants: {
      slot: {
        1: "bg-series-1 text-on-series",
        2: "bg-series-2 text-on-series-2",
        3: "bg-series-3 text-on-series",
        4: "bg-series-4 text-on-series",
      },
    },
  }
)

export type SegmentedBarPart = {
  key: string
  label: string
  value: number
  /** Text for the tooltip and screen readers, e.g. "KES 52,000 from 2 payments". */
  detail: string
  slot: 1 | 2 | 3 | 4
}

export type SegmentedBarProps = React.ComponentProps<"div"> & {
  parts: SegmentedBarPart[]
  /** Parts narrower than this share print no label inside; the tooltip and legend carry it. */
  minLabelShare?: number
}

export function SegmentedBar({ parts, minLabelShare = 0.12, className, ...props }: SegmentedBarProps) {
  const total = parts.reduce((sum, p) => sum + p.value, 0)
  const visible = parts.filter((p) => p.value > 0)
  return (
    <div className={cn("flex h-7 w-full gap-0.5", className)} {...props}>
      {visible.map((part) => {
        const share = total ? part.value / total : 0
        const percent = `${Math.round(share * 100)}%`
        return (
          <Tooltip key={part.key}>
            <TooltipTrigger
              render={
                <div
                  tabIndex={0}
                  role="img"
                  aria-label={`${part.label}: ${percent}, ${part.detail}`}
                  className={segmentVariants({ slot: part.slot })}
                  style={{ width: `${share * 100}%` }}
                />
              }
            >
              {share >= minLabelShare ? percent : null}
            </TooltipTrigger>
            <TooltipContent>
              <span className="font-medium">{percent}</span> {part.label}, {part.detail}
            </TooltipContent>
          </Tooltip>
        )
      })}
    </div>
  )
}
