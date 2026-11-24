"use client"

import { useActionState, useState } from "react"
import Link from "next/link"

import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { FieldGroup } from "@/components/ui/field"
import { Spinner } from "@/components/ui/spinner"
import { toast } from "@/components/ui/toast"
import { CheckboxField } from "@/components/shared/checkbox-field"
import { Illustration } from "@/components/shared/illustration"
import { ChoiceField } from "@/components/shared/choice-field"
import { MoneyAmount } from "@/components/shared/money-amount"
import { SelectField } from "@/components/shared/select-field"
import { TextField } from "@/components/shared/text-field"
import { allocateUnit, type AllocateUnitState } from "@/lib/actions/units"
import { formatDate, formatPhone, parseAmount } from "@/lib/format"
import type { Allocation, Unit } from "@/lib/types"
import { daysBetween, earliestMoveIn } from "@/lib/units"
import { holdOptions } from "@/lib/validations/allocation"

/** Only what the form shows, so the page does not send whole applications to the browser. */
export type AllocationCandidate = {
  id: string
  name: string
  phone: string
  unitCode: string
  moveInDate: string
}

export type AllocateUnitFormProps = {
  unit: Unit
  candidates: AllocationCandidate[]
  waitingCount: number
  today: string
  onAllocated: (unitCode: string, allocation: Allocation, message: string) => void
}

const OTHER = "other"
const idle: AllocateUnitState = { status: "idle" }

export function AllocateUnitForm({ unit, candidates, waitingCount, today, onAllocated }: AllocateUnitFormProps) {
  const earliest = earliestMoveIn(unit, today)
  const [who, setWho] = useState<string>(candidates[0]?.id ?? OTHER)
  const chosen = candidates.find((c) => c.id === who)
  const [name, setName] = useState("")
  const [phone, setPhone] = useState("")
  const [moveInDate, setMoveInDate] = useState(
    chosen && chosen.moveInDate > earliest ? chosen.moveInDate : earliest
  )
  const [rent, setRent] = useState(String(unit.rent))
  const [deposit, setDeposit] = useState(String(unit.deposit))
  const [holdDays, setHoldDays] = useState("7")
  const [sendSms, setSendSms] = useState(true)

  const [state, formAction, isPending] = useActionState(async (previous: AllocateUnitState, formData: FormData) => {
    const result = await allocateUnit(previous, formData)
    if (result.status === "saved") {
      onAllocated(result.unitCode, result.allocation, result.message)
      toast.add({
        title: `${result.unitCode} allocated to ${result.allocation.name}`,
        description: result.message,
        type: "success",
      })
    } else if (result.status === "error") {
      toast.add({ title: `${unit.unitCode} not allocated`, description: result.message, type: "error" })
    }
    return result
  }, idle)
  const errors = state.status === "error" ? state.errors : {}

  const total = (parseAmount(rent) ?? 0) + (parseAmount(deposit) ?? 0) + unit.waterDeposit
  const firstName = (chosen?.name ?? name).split(" ")[0]

  return (
    <form action={formAction} className="flex flex-col gap-6" noValidate>
      <input type="hidden" name="unitCode" value={unit.unitCode} />
      <input type="hidden" name="applicationId" value={who === OTHER ? "" : who} />

      {unit.status === "notice" && unit.moveOutDate ? (
        <Alert>
          <AlertDescription>
            {unit.tenantName ?? "The tenant"} leaves on {formatDate(unit.moveOutDate, "long")}. You can line up
            the next tenant now, from {formatDate(earliest, "long")}.
          </AlertDescription>
        </Alert>
      ) : null}

      {unit.status === "vacant" ? (
        <div className="flex items-center gap-3">
          <Illustration name="empty-unit" size="md" />
          <p className="text-sm text-muted-foreground">
            {unit.vacantSince && daysBetween(unit.vacantSince, today) > 0
              ? `Empty for ${daysBetween(unit.vacantSince, today)} days. `
              : null}
            Each month it stays empty costs <MoneyAmount amount={unit.rent} className="text-foreground" />.
          </p>
        </div>
      ) : null}

      <FieldGroup>
        <ChoiceField
          id="who"
          legend="Who gets this unit?"
          value={who}
          onValueChange={(next) => {
            setWho(next)
            const candidate = candidates.find((c) => c.id === next)
            if (candidate && candidate.moveInDate > earliest) setMoveInDate(candidate.moveInDate)
          }}
          error={errors.applicationId}
          options={[
            ...candidates.map((c) => ({
              value: c.id,
              label: c.name,
              description: `Approved${c.unitCode === unit.unitCode ? "" : ` for ${c.unitCode}`}, ${formatPhone(c.phone)}`,
            })),
            { value: OTHER, label: "Someone else", description: "A walk-in, or someone the caretaker found" },
          ]}
        />

        {candidates.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            Nobody is approved for this property yet.
            {waitingCount > 0 ? (
              <>
                {" "}
                <Link href="/applications" className="text-foreground underline underline-offset-4">
                  {waitingCount} {waitingCount === 1 ? "application is" : "applications are"} waiting
                </Link>{" "}
                for {unit.unitCode}.
              </>
            ) : null}
          </p>
        ) : null}

        {who === OTHER ? (
          <>
            <TextField
              id="name"
              label="Full name"
              autoComplete="off"
              value={name}
              onValueChange={setName}
              error={errors.name}
            />
            <TextField
              id="phone"
              label="M-Pesa phone number"
              description="The SMS with what to pay goes here."
              type="tel"
              inputMode="tel"
              autoComplete="off"
              placeholder="0712 345 678"
              value={phone}
              onValueChange={setPhone}
              error={errors.phone}
            />
          </>
        ) : null}

        <TextField
          id="moveInDate"
          label="Move-in date"
          type="date"
          min={earliest}
          value={moveInDate}
          onValueChange={setMoveInDate}
          error={errors.moveInDate}
        />
        <div className="grid grid-cols-2 gap-3">
          <TextField
            id="rent"
            label="Rent a month"
            inputMode="numeric"
            value={rent}
            onValueChange={setRent}
            error={errors.rent}
          />
          <TextField
            id="deposit"
            label="Deposit"
            inputMode="numeric"
            value={deposit}
            onValueChange={setDeposit}
            error={errors.deposit}
          />
        </div>
        <SelectField
          id="holdDays"
          label="Hold the unit for"
          description="If they have not paid by then, the unit goes back to vacant."
          value={holdDays}
          onValueChange={setHoldDays}
          options={holdOptions.map((days) => ({ value: days, label: `${days} days` }))}
          error={errors.holdDays}
        />
      </FieldGroup>

      <div className="flex flex-col gap-1 rounded-lg bg-muted/60 p-3 text-sm">
        <p className="text-muted-foreground">To pay before moving in</p>
        <MoneyAmount amount={total} className="font-heading text-xl font-semibold" />
        <p className="text-xs text-muted-foreground">
          First month, deposit and <MoneyAmount amount={unit.waterDeposit} /> water deposit
        </p>
      </div>

      <CheckboxField
        id="sendSms"
        checked={sendSms}
        onCheckedChange={setSendSms}
        label={`SMS ${firstName || "them"} the Paybill, account number and amount`}
      />

      {state.status === "error" && Object.keys(state.errors).length === 0 ? (
        <Alert variant="destructive">
          <AlertDescription>{state.message}</AlertDescription>
        </Alert>
      ) : null}

      <Button type="submit" size="lg" className="h-12 text-base" disabled={isPending}>
        {isPending ? <Spinner data-icon="inline-start" /> : null}
        {isPending ? "Allocating" : `Allocate ${unit.unitCode}`}
      </Button>
    </form>
  )
}
