import Link from "next/link"

import { cn } from "@/lib/utils"

export type FilterLinkOption = {
  value: string
  label: string
  /** Leave out for options that switch views rather than filter a list. */
  count?: number
  href: string
}

export type FilterLinksProps = React.ComponentProps<"nav"> & {
  options: FilterLinkOption[]
  active: string
}

// Plain links rather than client state: filters survive reloads, can be shared,
// and need no JavaScript on slow phones.
export function FilterLinks({ options, active, className, ...props }: FilterLinksProps) {
  return (
    <nav className={cn("-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0", className)} {...props}>
      <ul className="flex w-max gap-1.5">
        {options.map((option) => {
          const isActive = option.value === active
          return (
            <li key={option.value}>
              <Link
                href={option.href}
                scroll={false}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "inline-flex h-9 items-center gap-2 rounded-lg border px-3 text-sm font-medium transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                  isActive
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-card text-foreground hover:bg-accent"
                )}
              >
                {option.label}
                {option.count !== undefined ? (
                  <span
                    className={cn(
                      "tabular-nums text-xs",
                      isActive ? "text-primary-foreground/80" : "text-muted-foreground"
                    )}
                  >
                    {option.count}
                  </span>
                ) : null}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
