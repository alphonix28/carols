"use client"

import { useState } from "react"
import { Building2Icon, HouseIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field"
import { InputGroup, InputGroupAddon, InputGroupInput, InputGroupText } from "@/components/ui/input-group"
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp"
import { ItemGroup } from "@/components/ui/item"
import { RoleLink } from "@/components/auth/role-link"
import { SignInStepHeading } from "@/components/auth/sign-in-step-heading"
import { formatPhone, normalizePhone } from "@/lib/format"
import { cn } from "@/lib/utils"

const CODE_LENGTH = 6

type Step = "phone" | "code" | "role"

export type SignInFlowProps = React.ComponentProps<"div"> & {
  /** Where the sample tenant lives, e.g. "Kilimani Court, KIL-A102". */
  tenantHome: string
}

// Demo only: no SMS goes out and any six digits are accepted. The steps match
// what a real phone sign-in would ask so the screens can be tried end to end.
export function SignInFlow({ tenantHome, className, ...props }: SignInFlowProps) {
  const [step, setStep] = useState<Step>("phone")
  const [phone, setPhone] = useState("")
  const [phoneError, setPhoneError] = useState<string>()
  const [code, setCode] = useState("")

  function submitPhone(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!normalizePhone(phone)) {
      setPhoneError("Enter a Kenyan mobile number, like 712 345 678.")
      return
    }
    setPhoneError(undefined)
    setCode("")
    setStep("code")
  }

  function submitCode(event?: React.FormEvent<HTMLFormElement>) {
    event?.preventDefault()
    if (code.length === CODE_LENGTH) setStep("role")
  }

  return (
    <div className={cn("flex flex-col gap-5", className)} {...props}>
      {step === "phone" ? (
        <>
          <SignInStepHeading title="Sign in" description="We send a 6 digit code to your phone by SMS." />
          <form noValidate onSubmit={submitPhone} className="flex flex-col gap-4">
            <Field data-invalid={phoneError ? true : undefined}>
              <FieldLabel htmlFor="phone">Phone number</FieldLabel>
              <InputGroup className="h-11 md:h-9">
                <InputGroupAddon>
                  <InputGroupText>+254</InputGroupText>
                </InputGroupAddon>
                <InputGroupInput
                  id="phone"
                  name="phone"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel-national"
                  placeholder="712 345 678"
                  value={phone}
                  onChange={(event) => setPhone(event.target.value)}
                  aria-invalid={phoneError ? true : undefined}
                  aria-describedby={phoneError ? "phone-error" : "phone-hint"}
                />
              </InputGroup>
              {phoneError ? (
                <FieldError id="phone-error">{phoneError}</FieldError>
              ) : (
                <FieldDescription id="phone-hint">Safaricom, Airtel or Telkom. 07 and 01 numbers both work.</FieldDescription>
              )}
            </Field>
            <Button type="submit" className="h-11 md:h-9">
              Send code
            </Button>
          </form>
          <p className="text-sm text-muted-foreground">
            This is a demo with sample data. No SMS is sent and no account is created.
          </p>
        </>
      ) : null}

      {step === "code" ? (
        <>
          <SignInStepHeading
            title="Enter the code"
            description={`A real sign-in would text a code to ${formatPhone(phone)}. For this demo, any ${CODE_LENGTH} digits work.`}
          />
          <form onSubmit={submitCode} className="flex flex-col gap-4">
            <Field>
              <FieldLabel htmlFor="code">Code</FieldLabel>
              <InputOTP
                id="code"
                name="code"
                maxLength={CODE_LENGTH}
                inputMode="numeric"
                pattern="^[0-9]*$"
                autoComplete="one-time-code"
                autoFocus
                value={code}
                onChange={setCode}
                onComplete={() => setStep("role")}
              >
                <InputOTPGroup>
                  {Array.from({ length: CODE_LENGTH }, (_, index) => (
                    <InputOTPSlot key={index} index={index} className="size-11 text-base" />
                  ))}
                </InputOTPGroup>
              </InputOTP>
            </Field>
            <Button type="submit" className="h-11 md:h-9" disabled={code.length < CODE_LENGTH}>
              Confirm code
            </Button>
          </form>
          <Button variant="link" className="h-auto self-start p-0" onClick={() => setStep("phone")}>
            Use a different number
          </Button>
        </>
      ) : null}

      {step === "role" ? (
        <>
          <SignInStepHeading title="Continue as" description={`Signed in as ${formatPhone(phone)}.`} />
          <ItemGroup className="gap-2">
            <RoleLink
              href="/dashboard"
              icon={<Building2Icon />}
              title="Landlord"
              description="Rent collected, tenants, applications and repairs across your properties."
            />
            <RoleLink
              href="/tenant"
              icon={<HouseIcon />}
              title="Tenant"
              description={`Your balance, Paybill details and repair requests for ${tenantHome}.`}
            />
          </ItemGroup>
          <Button variant="link" className="h-auto self-start p-0" onClick={() => setStep("phone")}>
            Sign in with another number
          </Button>
        </>
      ) : null}
    </div>
  )
}
