import { cn } from "@/lib/utils"

export type ReportFiguresProps = React.ComponentProps<"section">

// The headline numbers of one report, read together as a row, split by hairlines.
export function ReportFigures({ className, ...props }: ReportFiguresProps) {
  return (
    <section
      className={cn("grid gap-px overflow-hidden rounded-xl border bg-border sm:grid-cols-3", className)}
      {...props}
    />
  )
}

export type ReportFigureProps = Omit<React.ComponentProps<"div">, "children"> & {
  label: string
  value: React.ReactNode
  note?: React.ReactNode
}

export function ReportFigure({ label, value, note, className, ...props }: ReportFigureProps) {
  return (
    <div className={cn("flex flex-col gap-1 bg-card p-4", className)} {...props}>
      <h3 className="text-sm text-muted-foreground">{label}</h3>
      <p className="font-heading text-2xl font-semibold tracking-tight">{value}</p>
      {note ? <p className="text-xs text-muted-foreground">{note}</p> : null}
    </div>
  )
}
