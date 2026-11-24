import { ArrowDownRightIcon, ArrowRightIcon, ArrowUpRightIcon } from "lucide-react"
import { cva } from "class-variance-authority"

import { formatKESCompact } from "@/lib/format"
import { cn } from "@/lib/utils"

const deltaVariants = cva("inline-flex items-center gap-0.5 font-medium tabular-nums", {
  variants: {
    tone: {
      good: "text-success",
      bad: "text-destructive",
      flat: "text-muted-foreground",
    },
  },
})

export type DeltaProps = React.ComponentProps<"span"> & {
  value: number
  previous: number
  format: "percent" | "money"
  higherIsBetter: boolean
}

// Direction gets an arrow and a sign, so the change reads without colour.
export function Delta({ value, previous, format, higherIsBetter, className, ...props }: DeltaProps) {
  const diff = value - previous
  const size = format === "percent" ? Math.round(Math.abs(diff) * 100) : Math.abs(diff)
  const flat = size === 0
  const up = diff > 0
  const tone = flat ? "flat" : up === higherIsBetter ? "good" : "bad"
  const Icon = flat ? ArrowRightIcon : up ? ArrowUpRightIcon : ArrowDownRightIcon
  const amount = format === "percent" ? `${size} pts` : `KES ${formatKESCompact(size)}`
  const label = flat ? "No change" : `${up ? "Up" : "Down"} ${amount}`

  return (
    <span className={cn(deltaVariants({ tone }), className)} {...props}>
      <Icon className="size-3.5" aria-hidden />
      {label}
    </span>
  )
}
