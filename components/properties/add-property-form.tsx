"use client"

import { useState } from "react"

import { FieldGroup } from "@/components/ui/field"
import { FormSubmit } from "@/components/shared/form-submit"
import { SelectField } from "@/components/shared/select-field"
import { TextField } from "@/components/shared/text-field"
import { useSheetForm } from "@/hooks/use-sheet-form"
import { addProperty } from "@/lib/actions/properties"
import { kenyanCounties } from "@/lib/data/kenyan-counties"

export type AddPropertyFormProps = {
  className?: string
}

export function AddPropertyForm({ className }: AddPropertyFormProps) {
  const { state, errors, isPending, onSubmit } = useSheetForm(addProperty)
  const [name, setName] = useState("")
  const [county, setCounty] = useState("")
  const [estate, setEstate] = useState("")
  const [units, setUnits] = useState("")
  const [rent, setRent] = useState("")

  return (
    <form onSubmit={onSubmit} className={className} noValidate>
      <div className="flex flex-col gap-6">
        <FieldGroup>
          <TextField
            id="name"
            label="Property name"
            placeholder="Kilimani Court"
            autoComplete="off"
            value={name}
            onValueChange={setName}
            error={errors.name}
          />
          <SelectField
            id="county"
            label="County"
            placeholder="Choose the county"
            value={county}
            onValueChange={setCounty}
            options={kenyanCounties}
            error={errors.county}
          />
          <TextField
            id="estate"
            label="Estate or road"
            placeholder="Kilimani, off Argwings Kodhek Rd"
            autoComplete="off"
            value={estate}
            onValueChange={setEstate}
            error={errors.estate}
          />
          <div className="grid grid-cols-2 gap-3">
            <TextField
              id="units"
              label="Number of units"
              inputMode="numeric"
              autoComplete="off"
              placeholder="12"
              value={units}
              onValueChange={setUnits}
              error={errors.units}
            />
            <TextField
              id="rent"
              label="Rent a month"
              inputMode="numeric"
              autoComplete="off"
              placeholder="18,500"
              value={rent}
              onValueChange={setRent}
              error={errors.rent}
            />
          </div>
          <p className="text-sm text-muted-foreground">
            Every unit starts vacant at this rent. Change single units, like a shop on the ground floor, from
            the property page.
          </p>
        </FieldGroup>

        <FormSubmit state={state} isPending={isPending} label="Add property" pendingLabel="Adding" />
      </div>
    </form>
  )
}
