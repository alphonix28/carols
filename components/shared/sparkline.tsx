import { cn } from "@/lib/utils"

export type SparklineProps = Omit<React.ComponentProps<"svg">, "values"> & {
  values: number[]
  width?: number
  height?: number
}

// Rendered on the server as plain SVG: no chart library, no JavaScript.
// History in the quiet ink, the latest point in the accent.
export function Sparkline({ values, width = 96, height = 28, className, ...props }: SparklineProps) {
  if (values.length < 2) return null
  const pad = 3
  const min = Math.min(...values)
  const max = Math.max(...values)
  const span = max - min || 1
  const x = (i: number) => pad + (i / (values.length - 1)) * (width - pad * 2)
  const y = (v: number) => height - pad - ((v - min) / span) * (height - pad * 2)
  const points = values.map((v, i) => `${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(" ")
  const lastX = x(values.length - 1)
  const lastY = y(values[values.length - 1])

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      aria-hidden
      className={cn("overflow-visible", className)}
      {...props}
    >
      <polyline
        points={points}
        fill="none"
        className="stroke-muted-foreground/60"
        strokeWidth={1.5}
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <circle cx={lastX} cy={lastY} r={3} className="fill-primary stroke-card" strokeWidth={2} />
    </svg>
  )
}
