import { cn } from "@/lib/utils"

export type ColumnChartPoint = {
  key: string
  /** Short axis label, e.g. "Nov". */
  label: string
  value: number
  /** Hover and screen reader text, e.g. "November: KES 4,500 on 2 repairs". */
  detail: string
  /** Printed above the column, for counts people need to read on a phone with no hover. */
  valueLabel?: string
}

export type ColumnChartProps = Omit<React.ComponentProps<"figure">, "children"> & {
  data: ColumnChartPoint[]
  /** Says what the chart is, e.g. "Repair spend by month". */
  label: string
  /**
   * "last" puts the latest column in the accent and the history in a quiet tone,
   * for time series. "none" keeps every column the same, for groups like age bands.
   */
  highlight?: "last" | "none"
  /** "ends" labels only the first and last column, for labels too long to fit under each one. */
  labels?: "all" | "ends"
}

// Small columns in plain HTML, rendered on the server. Each column carries its own
// hover text and the figure has a full text version for screen readers.
export function ColumnChart({ data, label, highlight = "last", labels = "all", className, ...props }: ColumnChartProps) {
  const max = Math.max(...data.map((point) => point.value), 0)

  return (
    <figure className={cn("flex flex-col gap-1.5", className)} {...props}>
      <div className="flex h-16 items-end gap-1 border-b border-border" aria-hidden>
        {data.map((point, index) => {
          const isLast = index === data.length - 1
          const height = max ? (point.value / max) * 100 : 0
          return (
            <div key={point.key} title={point.detail} className="group flex h-full flex-1 flex-col gap-0.5">
              {point.valueLabel ? (
                <span className="text-center text-xs text-muted-foreground tabular-nums">{point.valueLabel}</span>
              ) : null}
              <div className="relative flex-1">
                {point.value > 0 ? (
                  <div
                    className={cn(
                      "absolute inset-x-0 bottom-0 min-h-0.5 rounded-t-sm transition-opacity group-hover:opacity-75",
                      highlight === "last" && !isLast ? "bg-primary/25" : "bg-primary"
                    )}
                    style={{ height: `${height}%` }}
                  />
                ) : null}
              </div>
            </div>
          )
        })}
      </div>
      {labels === "ends" ? (
        <div className="flex justify-between gap-2 text-xs text-muted-foreground" aria-hidden>
          <span>{data.at(0)?.label}</span>
          <span>{data.at(-1)?.label}</span>
        </div>
      ) : (
        <div className="flex gap-1 text-xs text-muted-foreground" aria-hidden>
          {data.map((point) => (
            <span key={point.key} className="min-w-0 flex-1 truncate text-center">
              {point.label}
            </span>
          ))}
        </div>
      )}
      <figcaption className="sr-only">
        {label}: {data.map((point) => point.detail).join(". ")}
      </figcaption>
    </figure>
  )
}
