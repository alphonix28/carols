"use client"

import { Button } from "@/components/ui/button"
import { SignInStepHeading } from "@/components/auth/sign-in-step-heading"
import { PhoneField } from "@/components/shared/phone-field"
import { cn } from "@/lib/utils"

export type PhoneStepProps = Omit<React.ComponentProps<"form">, "onSubmit"> & {
  phone: string
  onPhoneChange: (phone: string) => void
  onContinue: () => void
  pending: boolean
  error?: string
}

export function PhoneStep({ phone, onPhoneChange, onContinue, pending, error, className, ...props }: PhoneStepProps) {
  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault()
        onContinue()
      }}
      className={cn("flex flex-col gap-5", className)}
      {...props}
    >
      <SignInStepHeading title="What is your phone number?" description="No password or account to set up." />
      <PhoneField
        id="phone"
        label="Phone number"
        inputClassName="h-12 text-base md:h-12 md:text-base"
        value={phone}
        onValueChange={onPhoneChange}
        description={error ? undefined : "Tenants: use the number you gave your landlord."}
        error={error}
      />
      <Button type="submit" className="h-12 text-base" disabled={pending}>
        {pending ? "Checking..." : "Continue"}
      </Button>
    </form>
  )
}
