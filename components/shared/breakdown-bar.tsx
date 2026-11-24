import Link from "next/link"
import { cva } from "class-variance-authority"

import type { StatusTone } from "@/components/shared/status-badge"
import { cn } from "@/lib/utils"

// Same tones as StatusBadge, so a "Paid" segment matches every "Paid" badge in the list below.
const fillVariants = cva("", {
  variants: {
    tone: {
      success: "bg-success",
      warning: "bg-warning",
      danger: "bg-destructive",
      info: "bg-info",
      neutral: "bg-muted-foreground/35",
    },
  },
  defaultVariants: { tone: "neutral" },
})

export type BreakdownPart = {
  key: string
  label: string
  value: number
  tone: StatusTone
  /** Where the legend entry goes, usually the list filtered to this part. */
  href?: string
}

export type BreakdownBarProps = Omit<React.ComponentProps<"div">, "children"> & {
  parts: BreakdownPart[]
  /** Says what the whole bar is, e.g. "Units by rent status". */
  label: string
}

// One bar split by state, then a legend that names every part, so colour never
// carries the meaning alone. Plain HTML from the server: no chart library on the phone.
export function BreakdownBar({ parts, label, className, ...props }: BreakdownBarProps) {
  const total = parts.reduce((sum, part) => sum + part.value, 0)
  const shown = parts.filter((part) => part.value > 0)
  const summary = `${label}: ${parts.map((part) => `${part.value} ${part.label.toLowerCase()}`).join(", ")}`

  return (
    <div className={cn("flex flex-col gap-2.5", className)} {...props}>
      <div role="img" aria-label={summary} className="flex h-2.5 w-full gap-0.5 overflow-hidden rounded-full bg-muted">
        {shown.map((part) => (
          <div
            key={part.key}
            title={`${part.label}: ${part.value}`}
            className={cn(fillVariants({ tone: part.tone }), "h-full")}
            style={{ width: `${(part.value / total) * 100}%` }}
          />
        ))}
      </div>
      <ul className="flex flex-wrap gap-x-3 gap-y-1 text-xs" aria-hidden={!parts.some((part) => part.href)}>
        {parts.map((part) => {
          const content = (
            <>
              <span className={cn(fillVariants({ tone: part.tone }), "size-2 shrink-0 rounded-full")} />
              <span>{part.label}</span>
              <span className="text-muted-foreground tabular-nums">{part.value}</span>
            </>
          )
          return (
            <li key={part.key}>
              {part.href ? (
                <Link
                  href={part.href}
                  scroll={false}
                  className="inline-flex min-h-6 items-center gap-1.5 rounded-sm outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                  {content}
                </Link>
              ) : (
                <span className="inline-flex min-h-6 items-center gap-1.5">{content}</span>
              )}
            </li>
          )
        })}
      </ul>
    </div>
  )
}
