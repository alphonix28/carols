"use client"

import { useState } from "react"

import { FieldGroup } from "@/components/ui/field"
import { ChoiceField } from "@/components/shared/choice-field"
import { FormSubmit } from "@/components/shared/form-submit"
import { MoneyAmount } from "@/components/shared/money-amount"
import { SelectField } from "@/components/shared/select-field"
import { TextField } from "@/components/shared/text-field"
import { useSheetForm } from "@/hooks/use-sheet-form"
import { recordPayment } from "@/lib/actions/payments"
import type { RecordedPaymentMethod } from "@/lib/validations/payment"

/** Only what the form shows, so the page does not send the whole rent roll to the browser. */
export type PaymentTenant = {
  unitCode: string
  tenantName: string
  /** What they still owe this month, whole shillings. */
  balance: number
}

export type RecordPaymentFormProps = {
  tenants: PaymentTenant[]
  today: string
}

const methodOptions: { value: RecordedPaymentMethod; label: string; description: string }[] = [
  { value: "mpesa", label: "M-Pesa", description: "Paybill, till or Send Money" },
  { value: "bank", label: "Bank", description: "Deposit, transfer or cheque" },
  { value: "cash", label: "Cash", description: "Paid by hand to you or the caretaker" },
]

export function RecordPaymentForm({ tenants, today }: RecordPaymentFormProps) {
  const { state, errors, isPending, onSubmit } = useSheetForm(recordPayment)
  const [unitCode, setUnitCode] = useState("")
  const [amount, setAmount] = useState("")
  const [method, setMethod] = useState<RecordedPaymentMethod>("mpesa")
  const [mpesaCode, setMpesaCode] = useState("")
  const [paidOn, setPaidOn] = useState(today)
  const tenant = tenants.find((t) => t.unitCode === unitCode)

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-6" noValidate>
      <input type="hidden" name="method" value={method} />
      <FieldGroup>
        <SelectField
          id="unitCode"
          label="Tenant"
          placeholder="Choose a tenant"
          value={unitCode}
          onValueChange={(next) => {
            setUnitCode(next)
            // Most payments clear the balance, so start from it and let them change it.
            const balance = tenants.find((t) => t.unitCode === next)?.balance ?? 0
            setAmount(balance > 0 ? String(balance) : "")
          }}
          options={tenants.map((t) => ({ value: t.unitCode, label: `${t.unitCode}, ${t.tenantName}` }))}
          description={
            tenant ? (
              tenant.balance > 0 ? (
                <>
                  Owes <MoneyAmount amount={tenant.balance} className="text-foreground" /> this month
                </>
              ) : (
                "Paid in full this month. Anything more goes towards next month."
              )
            ) : undefined
          }
          error={errors.unitCode}
        />
        <TextField
          id="amount"
          label="Amount in KES"
          inputMode="numeric"
          autoComplete="off"
          placeholder="25,000"
          value={amount}
          onValueChange={setAmount}
          error={errors.amount}
        />
        <ChoiceField
          id="method"
          legend="How they paid"
          value={method}
          onValueChange={setMethod}
          options={methodOptions}
          error={errors.method}
        />
        {method === "mpesa" ? (
          <TextField
            id="mpesaCode"
            label="M-Pesa confirmation code"
            description="The 10 characters at the start of the M-Pesa SMS."
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            maxLength={10}
            placeholder="SKL3XYZ123"
            value={mpesaCode}
            onValueChange={(next) => setMpesaCode(next.toUpperCase())}
            error={errors.mpesaCode}
          />
        ) : null}
        <TextField
          id="paidOn"
          label="Date paid"
          type="date"
          max={today}
          value={paidOn}
          onValueChange={setPaidOn}
          error={errors.paidOn}
        />
      </FieldGroup>

      <FormSubmit state={state} isPending={isPending} label="Record payment" pendingLabel="Recording" />
    </form>
  )
}
