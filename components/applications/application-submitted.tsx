import { CheckCircle2Icon } from "lucide-react"

import { cn } from "@/lib/utils"

export type ApplicationSubmittedProps = React.ComponentProps<"section"> & {
  reference: string
  phone: string
  unitCode: string
}

const stages = [
  { title: "Application sent", detail: "Today" },
  { title: "Landlord reviews it", detail: "Usually within 3 days. They may call your employer or landlord." },
  { title: "You get an answer by SMS", detail: "If you are offered the unit, the SMS says how to pay the deposit." },
]

export function ApplicationSubmitted({ reference, phone, unitCode, className, ...props }: ApplicationSubmittedProps) {
  return (
    <section
      aria-labelledby="submitted-heading"
      className={cn("flex flex-col gap-6", className)}
      {...props}
    >
      <div className="flex flex-col gap-2">
        <CheckCircle2Icon className="size-8 text-success" aria-hidden />
        <h1 id="submitted-heading" tabIndex={-1} className="font-heading text-2xl font-semibold tracking-tight text-primary outline-none">
          Application sent for {unitCode}
        </h1>
        <p className="text-sm text-muted-foreground">
          Updates go by SMS to {phone}. Keep your reference in case you call the landlord.
        </p>
      </div>

      <div className="rounded-xl border bg-card p-4">
        <p className="text-sm text-muted-foreground">Your reference</p>
        <p className="font-mono text-2xl font-semibold">{reference}</p>
      </div>

      <section aria-labelledby="next-heading" className="flex flex-col gap-3">
        <h2 id="next-heading" className="font-medium">
          What happens next
        </h2>
        <ol className="flex flex-col">
          {stages.map((stage, index) => (
            <li key={stage.title} className="relative flex gap-3 pb-5 last:pb-0">
              {index < stages.length - 1 ? (
                <span className="absolute top-6 bottom-0 left-2.5 w-px bg-border" aria-hidden />
              ) : null}
              <span
                className={cn(
                  "relative flex size-5 shrink-0 items-center justify-center rounded-full border text-xs font-medium",
                  index === 0
                    ? "border-success bg-success text-success-foreground"
                    : "border-border bg-card text-muted-foreground"
                )}
                aria-hidden
              >
                {index + 1}
              </span>
              <div className="flex flex-col gap-0.5">
                <p className="text-sm font-medium">{stage.title}</p>
                <p className="text-sm text-muted-foreground">{stage.detail}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>
    </section>
  )
}
