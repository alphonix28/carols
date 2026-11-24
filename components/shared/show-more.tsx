import { ChevronDownIcon } from "lucide-react"

import { cn } from "@/lib/utils"

export type ShowMoreProps = Omit<React.ComponentProps<"details">, "children"> & {
  /** What is tucked away, e.g. "18 older payments". Reads "Show ..." and "Hide ...". */
  label: string
  children: React.ReactNode
}

// A native <details>, so the rest of a long list opens without any JavaScript and
// stays out of the way until someone asks for it.
export function ShowMore({ label, children, className, ...props }: ShowMoreProps) {
  return (
    <details className={cn("group", className)} {...props}>
      <summary className="flex min-h-10 cursor-pointer list-none items-center gap-1.5 rounded-md text-sm font-medium text-primary outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
        <ChevronDownIcon className="size-4 shrink-0 transition-transform group-open:rotate-180" aria-hidden />
        <span className="group-open:hidden">Show {label}</span>
        <span className="hidden group-open:inline">Hide {label}</span>
      </summary>
      {children}
    </details>
  )
}
