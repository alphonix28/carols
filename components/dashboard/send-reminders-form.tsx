"use client"

import { FormSubmit } from "@/components/shared/form-submit"
import { MoneyAmount } from "@/components/shared/money-amount"
import { useSheetForm } from "@/hooks/use-sheet-form"
import { sendReminders } from "@/lib/actions/payments"
import type { ReminderRecipient } from "@/lib/reminders"

export type SendRemindersFormProps = {
  recipients: ReminderRecipient[]
  /** The SMS the first tenant on the list gets. */
  preview: string
  /** How many SMS each message costs. */
  smsParts: number
}

export function SendRemindersForm({ recipients, preview, smsParts }: SendRemindersFormProps) {
  const { state, isPending, onSubmit } = useSheetForm(sendReminders)
  const total = recipients.reduce((sum, r) => sum + r.balance, 0)
  const count = recipients.length
  const tenants = `${count} ${count === 1 ? "tenant" : "tenants"}`
  const firstName = recipients[0]?.tenantName.split(" ")[0]

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-6">
      {recipients.map((r) => (
        <input key={r.unitCode} type="hidden" name="unitCode" value={r.unitCode} />
      ))}

      <p className="text-sm">
        {tenants} owe <MoneyAmount amount={total} className="font-medium" /> between them.
      </p>

      <ul className="divide-y rounded-lg border text-sm">
        {recipients.map((r) => (
          <li key={r.unitCode} className="flex items-center justify-between gap-3 px-3 py-2">
            <span className="min-w-0 truncate">
              {r.tenantName} <span className="text-muted-foreground">{r.unitCode}</span>
            </span>
            <MoneyAmount amount={r.balance} tone="owed" />
          </li>
        ))}
      </ul>

      {firstName ? (
        <figure className="flex flex-col gap-2">
          <figcaption className="text-sm font-medium">What {firstName} gets</figcaption>
          <p className="mr-8 rounded-lg rounded-bl-none bg-muted p-3 text-sm">{preview}</p>
          <p className="text-xs text-muted-foreground">
            {smsParts === 1 ? "1 SMS" : `${smsParts} SMS`} per tenant. Each message has their own name, unit
            and balance.
          </p>
        </figure>
      ) : null}

      <FormSubmit state={state} isPending={isPending} label={`Send to ${tenants}`} pendingLabel="Sending" />
    </form>
  )
}
