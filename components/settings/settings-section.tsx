import { cn } from "@/lib/utils"

export type SettingsSectionProps = Omit<React.ComponentProps<"section">, "title"> & {
  title: string
  description?: React.ReactNode
}

// Heading on the left, fields on the right on wide screens: the landlord scans headings
// to find a rule, then reads only that block. Stacks on phones.
export function SettingsSection({ title, description, className, children, ...props }: SettingsSectionProps) {
  const headingId = `${props.id ?? title.toLowerCase().replace(/[^a-z]+/g, "-")}-heading`
  return (
    <section
      aria-labelledby={headingId}
      className={cn("flex flex-col gap-4 border-t py-6 first:border-t-0 first:pt-0 md:flex-row md:gap-8", className)}
      {...props}
    >
      <div className="flex flex-col gap-1 md:w-56 md:shrink-0">
        <h2 id={headingId} className="font-heading text-base font-semibold">
          {title}
        </h2>
        {description ? <p className="text-sm text-muted-foreground">{description}</p> : null}
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-5">{children}</div>
    </section>
  )
}
