import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { MoneyAmount } from "@/components/shared/money-amount"
import { MpesaCode } from "@/components/tenant/mpesa-code"
import { MpesaPayment } from "@/components/tenant/mpesa-payment"
import { formatDate, formatKES, formatPhone } from "@/lib/format"
import type { TenantAccount } from "@/lib/types"
import { cn } from "@/lib/utils"

export type BalanceCardProps = React.ComponentProps<typeof Card> & {
  account: TenantAccount
  phone: string
}

export function BalanceCard({ account, phone, className, ...props }: BalanceCardProps) {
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
      {/* Always mounted, even at a zero balance, so the receipt step survives the
          page refreshing behind it once the payment lands. */}
      <CardContent className="empty:hidden">
        <MpesaPayment
          amountDue={account.balance}
          defaultPhone={formatPhone(phone)}
          paybill={account.paybill}
          accountNumber={account.accountNumber}
          payee={account.propertyName}
        />
      </CardContent>
      {account.lastPayment ? (
        <CardFooter className="text-sm text-muted-foreground">
          <p>
            Last paid <MoneyAmount amount={account.lastPayment.amount} /> on {formatDate(account.lastPayment.paidAt)},
            code <MpesaCode code={account.lastPayment.reference} className="font-normal" />
          </p>
        </CardFooter>
      ) : null}
    </Card>
  )
}
