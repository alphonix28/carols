import { cn } from "@/lib/utils"

export type TenantSectionProps = Omit<React.ComponentProps<"section">, "title"> & {
  /** Used for the heading id, so the section is announced by its title. */
  id: string
  title: string
}

export function TenantSection({ id, title, className, children, ...props }: TenantSectionProps) {
  return (
    <section aria-labelledby={`${id}-title`} className={cn("flex flex-col gap-2", className)} {...props}>
      <h2 id={`${id}-title`} className="text-sm font-medium text-muted-foreground">
        {title}
      </h2>
      {children}
    </section>
  )
}
