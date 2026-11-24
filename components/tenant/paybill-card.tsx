import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { CopyButton } from "@/components/shared/copy-button"
import { MpesaLogo } from "@/components/shared/mpesa-logo"
import { cn } from "@/lib/utils"

export type PaybillCardProps = React.ComponentProps<typeof Card> & {
  paybill: string
  accountNumber: string
}

export function PaybillCard({ paybill, accountNumber, className, ...props }: PaybillCardProps) {
  const lines = [
    { label: "Paybill number", value: paybill },
    { label: "Account number", value: accountNumber },
  ]
  return (
    <Card className={cn(className)} {...props}>
      <CardHeader>
        <CardTitle>Pay from the M-Pesa menu</CardTitle>
        <CardDescription>Lipa na M-Pesa, then Pay Bill. Use these numbers.</CardDescription>
        <CardAction>
          <MpesaLogo size="lg" alt="" />
        </CardAction>
      </CardHeader>
      <CardContent>
        <dl className="flex flex-col gap-3">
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
      </CardContent>
    </Card>
  )
}
