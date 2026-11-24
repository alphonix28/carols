import { cn } from "@/lib/utils"

export type ChartTooltipRow = {
  name: string
  value: string
  /** CSS colour of the series mark; the text itself stays in ink colours. */
  color: string
  mark?: "line" | "rect"
}

export type ChartTooltipCardProps = React.ComponentProps<"div"> & {
  title: string
  rows: ChartTooltipRow[]
  note?: string
}

// Value first and strong, series name after and quiet: the reader already knows
// the series from the legend and came for the number.
export function ChartTooltipCard({ title, rows, note, className, ...props }: ChartTooltipCardProps) {
  return (
    <div
      className={cn(
        "flex min-w-40 flex-col gap-1.5 rounded-lg border bg-popover px-3 py-2 text-xs text-popover-foreground shadow-sm",
        className
      )}
      {...props}
    >
      <p className="font-medium">{title}</p>
      <ul className="flex flex-col gap-1">
        {rows.map((row) => (
          <li key={row.name} className="flex items-center gap-2">
            <span
              aria-hidden
              className={cn("shrink-0", row.mark === "rect" ? "size-2.5 rounded-xs" : "h-0.5 w-3 rounded-full")}
              style={{ background: row.color }}
            />
            <span className="font-medium tabular-nums">{row.value}</span>
            <span className="text-muted-foreground">{row.name}</span>
          </li>
        ))}
      </ul>
      {note ? <p className="text-muted-foreground">{note}</p> : null}
    </div>
  )
}
