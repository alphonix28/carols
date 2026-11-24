import { cn } from "@/lib/utils"

// A band of figures at the top of a list, split by hairlines and read as one row,
// the same way as the dashboard tiles. Each item pairs a number with a small chart.
// On phones the items sit side by side and swipe, so the list is not pushed a
// whole screen down.

export type OverviewProps = React.ComponentProps<"section">

export function Overview({ className, ...props }: OverviewProps) {
  return (
    <section
      className={cn(
        "relative -mx-4 flex snap-x snap-mandatory overflow-x-auto border-y bg-card sm:mx-0 sm:rounded-xl sm:border",
        "md:grid md:grid-cols-3 md:overflow-hidden",
        className
      )}
      {...props}
    />
  )
}

export type OverviewItemProps = React.ComponentProps<"div">

export function OverviewItem({ className, ...props }: OverviewItemProps) {
  return (
    <div
      className={cn("flex min-w-0 shrink-0 basis-4/5 snap-start flex-col gap-3 border-r p-4 last:border-r-0 sm:basis-1/2 md:basis-auto", className)}
      {...props}
    />
  )
}

export type OverviewHeadingProps = React.ComponentProps<"div">

/** The label and number at the top of an item. */
export function OverviewHeading({ className, ...props }: OverviewHeadingProps) {
  return <div className={cn("flex flex-col gap-0.5", className)} {...props} />
}

export type OverviewLabelProps = React.ComponentProps<"h3">

export function OverviewLabel({ className, ...props }: OverviewLabelProps) {
  return <h3 className={cn("text-sm text-muted-foreground", className)} {...props} />
}

export type OverviewValueProps = React.ComponentProps<"p">

export function OverviewValue({ className, ...props }: OverviewValueProps) {
  return <p className={cn("font-heading text-2xl font-semibold tracking-tight", className)} {...props} />
}

export type OverviewNoteProps = React.ComponentProps<"p">

export function OverviewNote({ className, ...props }: OverviewNoteProps) {
  return <p className={cn("text-xs text-muted-foreground", className)} {...props} />
}
