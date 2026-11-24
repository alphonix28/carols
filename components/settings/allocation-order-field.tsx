"use client"

import { ArrowDownIcon, ArrowUpIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { FieldDescription, FieldError, FieldLegend, FieldSet } from "@/components/ui/field"
import { chargeLabels, type ChargeKind } from "@/lib/settings"
import { cn } from "@/lib/utils"

export type AllocationOrderFieldProps = {
  name: string
  value: ChargeKind[]
  onValueChange: (value: ChargeKind[]) => void
  error?: string
  className?: string
}

// Up and down buttons instead of drag and drop: they work with a thumb, a keyboard and a screen reader.
export function AllocationOrderField({ name, value, onValueChange, error, className }: AllocationOrderFieldProps) {
  function move(index: number, by: -1 | 1) {
    const next = [...value]
    const [item] = next.splice(index, 1)
    next.splice(index + by, 0, item)
    onValueChange(next)
  }

  return (
    <FieldSet data-invalid={error ? true : undefined} className={cn(className)}>
      <FieldLegend variant="label">When a tenant pays part of what they owe, clear in this order</FieldLegend>
      <FieldDescription>Clearing arrears first keeps old debt from sitting on the account for months.</FieldDescription>
      <ol className="flex flex-col divide-y rounded-lg border">
        {value.map((kind, index) => (
          <li key={kind} className="flex min-h-11 items-center gap-3 px-3 py-1.5">
            <input type="hidden" name={name} value={kind} />
            <span className="w-4 text-sm tabular-nums text-muted-foreground">{index + 1}</span>
            <span className="flex-1 text-sm">{chargeLabels[kind]}</span>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              disabled={index === 0}
              onClick={() => move(index, -1)}
              aria-label={`Move ${chargeLabels[kind].toLowerCase()} up`}
            >
              <ArrowUpIcon />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              disabled={index === value.length - 1}
              onClick={() => move(index, 1)}
              aria-label={`Move ${chargeLabels[kind].toLowerCase()} down`}
            >
              <ArrowDownIcon />
            </Button>
          </li>
        ))}
      </ol>
      <FieldError>{error}</FieldError>
    </FieldSet>
  )
}
