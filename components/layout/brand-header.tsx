import { cn } from "@/lib/utils"

export type BrandHeaderProps = React.ComponentProps<"header"> & {
  subtitle?: React.ReactNode
}

// Top bar for the phone-first screens tenants and applicants see. The right side
// takes whatever action fits the screen as children.
export function BrandHeader({ subtitle, className, children, ...props }: BrandHeaderProps) {
  return (
    <header className={cn("border-b bg-primary text-primary-foreground", className)} {...props}>
      <div className="mx-auto flex min-h-14 max-w-xl items-center justify-between gap-3 px-4 py-2">
        <div className="flex min-w-0 flex-col">
          <span className="font-heading font-semibold">Carols</span>
          {subtitle ? (
            <span className="truncate text-xs text-primary-foreground/80">{subtitle}</span>
          ) : null}
        </div>
        {children}
      </div>
    </header>
  )
}
