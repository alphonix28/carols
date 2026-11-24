import { cn } from "@/lib/utils"

export type DetailListProps = React.ComponentProps<"dl">

export function DetailList({ className, ...props }: DetailListProps) {
  return <dl className={cn("flex flex-col gap-1.5 text-sm", className)} {...props} />
}

export type DetailRowProps = Omit<React.ComponentProps<"div">, "children"> & {
  term: React.ReactNode
  children?: React.ReactNode
}

// Empty values say so rather than leaving a gap that looks like a loading error.
export function DetailRow({ term, children, className, ...props }: DetailRowProps) {
  const empty = children === null || children === undefined || children === ""
  return (
    <div className={cn("flex gap-3", className)} {...props}>
      <dt className="w-28 shrink-0 text-muted-foreground">{term}</dt>
      <dd className={cn("min-w-0 break-words", empty && "text-muted-foreground")}>
        {empty ? "Not given" : children}
      </dd>
    </div>
  )
}
