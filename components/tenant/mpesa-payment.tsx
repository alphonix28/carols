"use client"

import { useActionState, useEffect, useState } from "react"

import { Button } from "@/components/ui/button"
import { MpesaLogo } from "@/components/shared/mpesa-logo"
import { TextField } from "@/components/shared/text-field"
import { MpesaFailed } from "@/components/tenant/mpesa-failed"
import { MpesaPaid } from "@/components/tenant/mpesa-paid"
import { MpesaWaiting } from "@/components/tenant/mpesa-waiting"
import { StepHeading } from "@/components/tenant/step-heading"
import {
  checkMpesaPayment,
  requestMpesaPrompt,
  type MpesaPromptState,
} from "@/lib/actions/tenant"
import { formatAmount, formatKES } from "@/lib/format"
import type { TenantPayment } from "@/lib/sample-data"
import { cn } from "@/lib/utils"

type Step =
  | { kind: "closed" }
  | { kind: "confirm" }
  | { kind: "waiting"; checkoutId: string; amount: number; phone: string }
  | { kind: "paid"; payment: TenantPayment }
  | { kind: "failed"; title: string; message: string }

const POLL_EVERY_MS = 3_000
// Safaricom drops an unanswered prompt after about a minute; stop a little later.
const GIVE_UP_AFTER_MS = 90_000

export type MpesaPaymentProps = React.ComponentProps<"div"> & {
  /** What they owe now, whole shillings. */
  amountDue: number
  /** The phone on file, shown ready to edit. */
  defaultPhone: string
  paybill: string
  accountNumber: string
  /** Who the money goes to, said on the confirm step. */
  payee: string
}

export function MpesaPayment({
  amountDue,
  defaultPhone,
  paybill,
  accountNumber,
  payee,
  className,
  ...props
}: MpesaPaymentProps) {
  const [step, setStep] = useState<Step>({ kind: "closed" })
  const [amount, setAmount] = useState(formatAmount(amountDue))
  const [phone, setPhone] = useState(defaultPhone)

  const [formState, formAction, sending] = useActionState(
    async (previous: MpesaPromptState, formData: FormData) => {
      try {
        const result = await requestMpesaPrompt(previous, formData)
        if (result.status === "sent") setStep({ kind: "waiting", ...result })
        return result
      } catch {
        return {
          status: "error",
          message: "Could not reach Carols. Check your data or Wi-Fi and try again. No money was taken.",
          errors: {},
        } satisfies MpesaPromptState
      }
    },
    { status: "idle" }
  )

  const checkoutId = step.kind === "waiting" ? step.checkoutId : null

  useEffect(() => {
    if (!checkoutId) return
    const id = checkoutId
    let stopped = false
    let timer: ReturnType<typeof setTimeout>
    const deadline = Date.now() + GIVE_UP_AFTER_MS

    async function poll() {
      try {
        const result = await checkMpesaPayment(id)
        if (stopped) return
        if (result.status === "paid") return setStep({ kind: "paid", payment: result.payment })
        if (result.status === "failed") {
          const title = result.reason === "cancelled" ? "Payment cancelled" : "Payment not finished"
          return setStep({ kind: "failed", title, message: result.message })
        }
      } catch {
        // A dropped connection says nothing about the payment; keep asking until the deadline.
        if (stopped) return
      }
      if (Date.now() > deadline) {
        return setStep({
          kind: "failed",
          title: "No answer from M-Pesa yet",
          message: "If you entered your PIN, you will get an SMS and the payment will show in your payments. Otherwise try again.",
        })
      }
      timer = setTimeout(poll, POLL_EVERY_MS)
    }

    timer = setTimeout(poll, POLL_EVERY_MS)
    return () => {
      stopped = true
      clearTimeout(timer)
    }
  }, [checkoutId])

  if (step.kind === "closed") {
    if (amountDue <= 0) return null
    return (
      <div className={cn("flex flex-col gap-2", className)} {...props}>
        <Button
          type="button"
          size="lg"
          className="h-12 w-full text-base"
          onClick={() => {
            setAmount(formatAmount(amountDue))
            setStep({ kind: "confirm" })
          }}
        >
          Pay {formatKES(amountDue)} with M-Pesa
        </Button>
        <p className="flex items-center gap-2 text-xs text-muted-foreground">
          <MpesaLogo size="sm" alt="" />
          You will get an M-Pesa prompt on your phone. Enter your PIN to pay.
        </p>
      </div>
    )
  }

  return (
    <div className={cn("flex flex-col gap-4", className)} {...props}>
      {step.kind === "confirm" ? (
        <form action={formAction} className="flex flex-col gap-4" noValidate>
          <div className="flex flex-col gap-1">
            <StepHeading>Confirm payment</StepHeading>
            <p className="text-sm text-muted-foreground">
              To {payee}, Paybill {paybill}, account {accountNumber}.
            </p>
          </div>
          <TextField
            id="amount"
            label="Amount (KES)"
            value={amount}
            onValueChange={setAmount}
            inputMode="numeric"
            autoComplete="off"
            description={`You owe ${formatKES(amountDue)}. You can pay part of it.`}
            error={formState.status === "error" ? formState.errors.amount : undefined}
          />
          <TextField
            id="phone"
            label="M-Pesa phone number"
            type="tel"
            value={phone}
            onValueChange={setPhone}
            autoComplete="tel"
            description="The prompt goes to this phone."
            error={formState.status === "error" ? formState.errors.phone : undefined}
          />
          {formState.status === "error" && Object.keys(formState.errors).length === 0 ? (
            <p role="alert" className="text-sm text-destructive">
              {formState.message}
            </p>
          ) : null}
          <div className="flex flex-col gap-2">
            <Button type="submit" size="lg" className="h-12 w-full text-base" disabled={sending}>
              {sending ? "Sending prompt..." : "Send M-Pesa prompt"}
            </Button>
            <Button
              type="button"
              variant="ghost"
              className="h-11 w-full"
              disabled={sending}
              onClick={() => setStep({ kind: "closed" })}
            >
              Cancel
            </Button>
          </div>
        </form>
      ) : step.kind === "waiting" ? (
        <MpesaWaiting amount={step.amount} phone={step.phone} paybill={paybill} accountNumber={accountNumber} />
      ) : step.kind === "paid" ? (
        <MpesaPaid payment={step.payment} onDone={() => setStep({ kind: "closed" })} />
      ) : (
        <MpesaFailed
          title={step.title}
          message={step.message}
          paybill={paybill}
          accountNumber={accountNumber}
          onRetry={() => setStep({ kind: "confirm" })}
        />
      )}
    </div>
  )
}
