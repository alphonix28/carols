import { CopyButton } from "@/components/shared/copy-button"
import { cn } from "@/lib/utils"

export type PaybillDetailsProps = React.ComponentProps<"dl"> & {
  paybill: string
  accountNumber: string
}

// Big enough to read off the screen while typing them into the M-Pesa menu.
export function PaybillDetails({ paybill, accountNumber, className, ...props }: PaybillDetailsProps) {
  const lines = [
    { label: "Paybill number", value: paybill },
    { label: "Account number", value: accountNumber },
  ]
  return (
    <dl className={cn("flex flex-col gap-3", className)} {...props}>
      {lines.map((line) => (
        <div key={line.label} className="flex items-center justify-between gap-3">
          <div className="flex flex-col">
            <dt className="text-xs text-muted-foreground">{line.label}</dt>
            <dd className="font-heading text-xl font-semibold tabular-nums">{line.value}</dd>
          </div>
          <CopyButton value={line.value} label={line.label} className="h-10 px-3" />
        </div>
      ))}
    </dl>
  )
}
