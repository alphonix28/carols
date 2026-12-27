"use client"

import { useEffect, useRef } from "react"

import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field"
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp"
import { SignInStepHeading } from "@/components/auth/sign-in-step-heading"
import { formatPhone } from "@/lib/format"
import { cn } from "@/lib/utils"
import { signInCheckLength, type SignInCheck } from "@/lib/validations/sign-in"

const copy: Record<SignInCheck, { title: string; label: string; describe: (phone: string) => string }> = {
  id: {
    title: "Last 4 digits of your ID",
    label: "Last 4 digits of your ID number",
    describe: (phone) => `To check that ${phone} is yours. You are signed in after the fourth digit.`,
  },
  sms: {
    title: "Enter the SMS code",
    label: "6 digit code",
    describe: (phone) => `Sent to ${phone}. You are signed in after the sixth digit.`,
  },
}

export type DigitsStepProps = React.ComponentProps<"div"> & {
  check: SignInCheck
  phone: string
  digits: string
  onDigitsChange: (digits: string) => void
  onFilled: (digits: string) => void
  pending: boolean
  error?: string
  /** Shown under the boxes, for example the sample digits. */
  hint?: string
}

export function DigitsStep({
  check,
  phone,
  digits,
  onDigitsChange,
  onFilled,
  pending,
  error,
  hint,
  className,
  children,
  ...props
}: DigitsStepProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const { title, label, describe } = copy[check]

  // The boxes are off while checking, which drops focus. Give it back for the next try.
  useEffect(() => {
    if (!pending) inputRef.current?.focus()
  }, [pending])

  return (
    <div className={cn("flex flex-col gap-5", className)} {...props}>
      <SignInStepHeading title={title} description={describe(formatPhone(phone))} />
      <Field data-invalid={error ? true : undefined}>
        <FieldLabel htmlFor="digits" className="sr-only">
          {label}
        </FieldLabel>
        <InputOTP
          ref={inputRef}
          id="digits"
          name="digits"
          maxLength={signInCheckLength[check]}
          inputMode="numeric"
          pattern="^[0-9]*$"
          autoComplete={check === "sms" ? "one-time-code" : "off"}
          disabled={pending}
          value={digits}
          onChange={onDigitsChange}
          onComplete={onFilled}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? "digits-error" : "digits-hint"}
        >
          <InputOTPGroup>
            {Array.from({ length: signInCheckLength[check] }, (_, index) => (
              <InputOTPSlot
                key={index}
                index={index}
                aria-invalid={error ? true : undefined}
                className={cn("h-14 text-xl font-medium", check === "id" ? "w-14" : "w-12")}
              />
            ))}
          </InputOTPGroup>
        </InputOTP>
        {error ? <FieldError id="digits-error">{error}</FieldError> : null}
        <FieldDescription id="digits-hint" aria-live="polite">
          {pending ? "Checking..." : hint}
        </FieldDescription>
      </Field>
      {children}
    </div>
  )
}
