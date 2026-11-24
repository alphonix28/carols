import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { MpesaLogo } from "@/components/shared/mpesa-logo"
import { PaybillDetails } from "@/components/tenant/paybill-details"
import { cn } from "@/lib/utils"

export type PaybillCardProps = React.ComponentProps<typeof Card> & {
  paybill: string
  accountNumber: string
}

export function PaybillCard({ paybill, accountNumber, className, ...props }: PaybillCardProps) {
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
        <PaybillDetails paybill={paybill} accountNumber={accountNumber} />
      </CardContent>
    </Card>
  )
}
