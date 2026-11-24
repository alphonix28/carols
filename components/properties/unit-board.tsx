"use client"

import { useState } from "react"
import { CheckCircle2Icon } from "lucide-react"

import { Alert, AlertDescription } from "@/components/ui/alert"
import type { AllocationCandidate } from "@/components/properties/allocate-unit-form"
import { UnitSheet } from "@/components/properties/unit-sheet"
import { UnitStats } from "@/components/properties/unit-stats"
import { UnitStatusLegend } from "@/components/properties/unit-status-legend"
import { UnitTile } from "@/components/properties/unit-tile"
import type { Allocation, Unit } from "@/lib/types"
import { countUnits, floorLabel } from "@/lib/units"
import { cn } from "@/lib/utils"

export type UnitCandidates = Record<string, { approved: AllocationCandidate[]; waitingCount: number }>

export type UnitBoardProps = React.ComponentProps<"div"> & {
  initialUnits: Unit[]
  candidates: UnitCandidates
  today: string
}

export function UnitBoard({ initialUnits, candidates, today, className, ...props }: UnitBoardProps) {
  // Held here until there is a database; a reload shows the sample data again.
  const [units, setUnits] = useState(initialUnits)
  const [openCode, setOpenCode] = useState<string | null>(null)
  const [message, setMessage] = useState<{ unitCode: string; text: string } | null>(null)

  const openUnit = units.find((u) => u.unitCode === openCode) ?? null
  const counts = countUnits(units)
  const floors = [...new Set(units.map((u) => u.floor))].sort((a, b) => b - a)

  function handleAllocated(unitCode: string, allocation: Allocation, text: string) {
    setUnits((current) =>
      current.map((u) => (u.unitCode === unitCode ? { ...u, status: "reserved", allocation } : u))
    )
    setMessage({ unitCode, text })
  }

  function handleRelease(unitCode: string) {
    setUnits((current) =>
      current.map((u) => {
        if (u.unitCode !== unitCode) return u
        const original = initialUnits.find((o) => o.unitCode === unitCode)
        return { ...u, status: original?.status ?? "vacant", allocation: null }
      })
    )
    setMessage({ unitCode, text: `${unitCode} is free to allocate again.` })
  }

  return (
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      <UnitStats units={units} />

      <UnitStatusLegend counts={counts} hideEmpty aria-label="Units by status" />

      <div aria-live="polite">
        {message ? (
          <Alert>
            <CheckCircle2Icon />
            <AlertDescription>{message.text}</AlertDescription>
          </Alert>
        ) : null}
      </div>

      {/* Top floor first, the way a block looks from the road. */}
      {floors.map((floor) => (
        <section key={floor} aria-labelledby={`floor-${floor}`} className="flex flex-col gap-3">
          <h2 id={`floor-${floor}`} className="text-sm font-medium text-muted-foreground">
            {floorLabel(floor)}
          </h2>
          <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-4">
            {units
              .filter((u) => u.floor === floor)
              .map((unit) => (
                <li key={unit.unitCode} className="flex">
                  <UnitTile unit={unit} today={today} onClick={() => setOpenCode(unit.unitCode)} />
                </li>
              ))}
          </ul>
        </section>
      ))}

      <UnitSheet
        unit={openUnit}
        candidates={openUnit ? (candidates[openUnit.unitCode]?.approved ?? []) : []}
        waitingCount={openUnit ? (candidates[openUnit.unitCode]?.waitingCount ?? 0) : 0}
        today={today}
        message={openUnit && message?.unitCode === openUnit.unitCode ? message.text : undefined}
        onOpenChange={(open) => {
          if (!open) setOpenCode(null)
        }}
        onAllocated={handleAllocated}
        onRelease={handleRelease}
      />
    </div>
  )
}
