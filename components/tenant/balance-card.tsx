import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { MoneyAmount } from "@/components/shared/money-amount"
import { MpesaLogo } from "@/components/shared/mpesa-logo"
import { formatDate, formatKES } from "@/lib/format"
import type { TenantAccount } from "@/lib/types"
import { cn } from "@/lib/utils"

export type BalanceCardProps = React.ComponentProps<typeof Card> & {
  account: TenantAccount
}

export function BalanceCard({ account, className, ...props }: BalanceCardProps) {
  const owes = account.balance > 0
  return (
    <Card className={cn(className)} {...props}>
      <CardHeader>
        <CardTitle className="text-sm font-normal text-muted-foreground">
          {owes ? "You owe" : "Your balance"}
        </CardTitle>
        <MoneyAmount
          amount={account.balance}
          className="font-heading text-3xl font-semibold tracking-tight text-primary"
        />
        <CardDescription>
          {owes
            ? `Rent for ${account.unitCode} was due ${formatDate(account.dueDate, "long")}`
            : `Nothing to pay. Next rent of ${formatKES(account.monthlyRent)} is due on the 1st.`}
        </CardDescription>
      </CardHeader>
      {owes ? (
        <CardContent>
          <Button size="lg" className="h-12 w-full text-base">
            Pay {formatKES(account.balance)} with M-Pesa
          </Button>
          <p className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
            <MpesaLogo size="sm" alt="" />
            You will get an M-Pesa prompt on your phone. Enter your PIN to pay.
          </p>
        </CardContent>
      ) : null}
      {account.lastPayment ? (
        <CardFooter className="text-sm text-muted-foreground">
          Last paid {formatKES(account.lastPayment.amount)} on {formatDate(account.lastPayment.paidAt)},
          code {account.lastPayment.reference}
        </CardFooter>
      ) : null}
    </Card>
  )
}
