"use client"

import { useState, useTransition } from "react"
import { unstable_rethrow } from "next/navigation"

import { Button } from "@/components/ui/button"
import { DigitsStep } from "@/components/auth/digits-step"
import { PhoneStep } from "@/components/auth/phone-step"
import { SampleNumbers, type SampleNumber } from "@/components/auth/sample-numbers"
import { lookUpPhone, signIn } from "@/lib/actions/sign-in"
import { cn } from "@/lib/utils"
import type { SignInCheck } from "@/lib/validations/sign-in"

const OFFLINE_MESSAGE = "Could not reach Carols. Check your data or Wi-Fi and try again."

export type SignInFlowProps = React.ComponentProps<"div"> & {
  sampleNumbers: SampleNumber[]
  /** ID digits of the sample tenant, shown so the demo can be tried. */
  sampleIdDigits: string
}

export function SignInFlow({ sampleNumbers, sampleIdDigits, className, ...props }: SignInFlowProps) {
  const [phone, setPhone] = useState("")
  /** Null until the phone number is known. */
  const [check, setCheck] = useState<SignInCheck | null>(null)
  const [digits, setDigits] = useState("")
  const [error, setError] = useState<string>()
  const [pending, startTransition] = useTransition()

  function goTo(next: SignInCheck | null, message?: string) {
    setCheck(next)
    setDigits("")
    setError(message)
  }

  function submitPhone(value: string) {
    setPhone(value)
    setError(undefined)
    startTransition(async () => {
      try {
        const result = await lookUpPhone(value)
        if (result.ok) goTo(result.check)
        else setError(result.message)
      } catch {
        setError(OFFLINE_MESSAGE)
      }
    })
  }

  function submitDigits(value: string) {
    if (!check || pending) return
    setError(undefined)
    startTransition(async () => {
      try {
        const result = await signIn({ phone, check, digits: value })
        goTo(result.smsOnly ? "sms" : check, result.message)
      } catch (caught) {
        // Signing in ends in a redirect to their home; let that through.
        unstable_rethrow(caught)
        goTo(check, OFFLINE_MESSAGE)
      }
    })
  }

  return (
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      {check === null ? (
        <>
          <PhoneStep
            phone={phone}
            onPhoneChange={setPhone}
            onContinue={() => submitPhone(phone)}
            pending={pending}
            error={error}
          />
          <SampleNumbers numbers={sampleNumbers} onPick={submitPhone} disabled={pending} />
        </>
      ) : (
        <DigitsStep
          // A new check is a new question, so start with fresh boxes and focus.
          key={check}
          check={check}
          phone={phone}
          digits={digits}
          onDigitsChange={setDigits}
          onFilled={submitDigits}
          pending={pending}
          error={error}
          hint={check === "id" ? `Demo: the sample digits are ${sampleIdDigits}.` : "Demo: no SMS is sent. Any 6 digits work."}
        >
          <p className="text-sm text-muted-foreground">
            This phone will remember you, so next time you only tap once. If you share it, sign out when you are done.
          </p>
          <div className="flex flex-col items-start">
            {check === "id" ? (
              <Button variant="link" className="h-11 px-0" disabled={pending} onClick={() => goTo("sms")}>
                Text me a code instead
              </Button>
            ) : null}
            <Button variant="link" className="h-11 px-0" disabled={pending} onClick={() => goTo(null)}>
              Use a different number
            </Button>
          </div>
        </DigitsStep>
      )}
    </div>
  )
}
