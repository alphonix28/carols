"use client"

import { useActionState, useState, useTransition } from "react"
import { unstable_rethrow } from "next/navigation"

import { Button } from "@/components/ui/button"
import { ChoiceField } from "@/components/shared/choice-field"
import { FileField } from "@/components/shared/file-field"
import { SelectField } from "@/components/shared/select-field"
import { TextareaField } from "@/components/shared/textarea-field"
import { reportRepair, type ReportRepairState } from "@/lib/actions/tenant"
import { maintenanceCategoryLabels } from "@/lib/maintenance"
import type { MaintenanceCategory } from "@/lib/types"
import { cn } from "@/lib/utils"
import {
  REPAIR_DESCRIPTION_MAX,
  repairCategories,
  repairVisitTimeLabels,
  repairVisitTimes,
  type RepairVisitTime,
} from "@/lib/validations/tenant"

const categoryOptions = repairCategories.map((value) => ({ value, label: maintenanceCategoryLabels[value] }))

const visitOptions = repairVisitTimes.map((value) => ({ value, ...repairVisitTimeLabels[value] }))

const PHOTO_MAX_SIDE = 1280

// Phone photos are 2 to 5 MB. Shrinking them here saves the tenant's bundle and
// keeps the upload under the server's 1 MB limit for actions.
async function shrinkPhoto(file: File): Promise<File> {
  if (!file.type.startsWith("image/")) return file
  try {
    const url = URL.createObjectURL(file)
    const image = new Image()
    image.src = url
    await image.decode()
    const scale = Math.min(1, PHOTO_MAX_SIDE / Math.max(image.naturalWidth, image.naturalHeight))
    const canvas = document.createElement("canvas")
    canvas.width = Math.round(image.naturalWidth * scale)
    canvas.height = Math.round(image.naturalHeight * scale)
    canvas.getContext("2d")?.drawImage(image, 0, 0, canvas.width, canvas.height)
    URL.revokeObjectURL(url)
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.7))
    if (!blob) return file
    return new File([blob], file.name.replace(/\.\w+$/, "") + ".jpg", { type: "image/jpeg" })
  } catch {
    return file
  }
}

export type RepairFormProps = Omit<React.ComponentProps<"form">, "action" | "onSubmit">

export function RepairForm({ className, ...props }: RepairFormProps) {
  const [category, setCategory] = useState<MaintenanceCategory | "">("")
  const [description, setDescription] = useState("")
  const [bestTime, setBestTime] = useState<RepairVisitTime | "">("")
  const [photo, setPhoto] = useState<File | null>(null)
  const [preparingPhoto, startPreparing] = useTransition()

  const [state, formAction, sending] = useActionState(
    async (previous: ReportRepairState, formData: FormData) => {
      try {
        return await reportRepair(previous, formData)
      } catch (error) {
        // A successful report ends in a redirect to its status page; let that through.
        unstable_rethrow(error)
        return {
          status: "error",
          message: "Could not send your report. Check your data or Wi-Fi and try again. What you typed is still here.",
          errors: {},
        } satisfies ReportRepairState
      }
    },
    { status: "idle" }
  )
  const errors = state.status === "error" ? state.errors : {}
  const remaining = REPAIR_DESCRIPTION_MAX - description.length

  return (
    <form
      noValidate
      className={cn("flex flex-col gap-5", className)}
      action={(formData) => {
        // The file input still holds the full-size photo; send the shrunk one instead.
        formData.delete("photo")
        if (photo) formData.set("photo", photo)
        formAction(formData)
      }}
      {...props}
    >
      <SelectField
        id="category"
        label="What needs fixing"
        value={category}
        onValueChange={(value) => setCategory(value as MaintenanceCategory)}
        options={categoryOptions}
        error={errors.category}
      />
      <TextareaField
        id="description"
        label="What is wrong"
        value={description}
        onValueChange={setDescription}
        rows={4}
        maxLength={REPAIR_DESCRIPTION_MAX}
        placeholder="For example: kitchen sink leaking under the cabinet since Monday"
        description={`${remaining} characters left`}
        error={errors.description}
      />
      <FileField
        id="photo"
        label="Photo of the problem"
        optional
        accept="image/*"
        file={photo}
        onFileChange={(file) => {
          if (!file) return setPhoto(null)
          startPreparing(async () => {
            const small = await shrinkPhoto(file)
            setPhoto(small)
          })
        }}
        description={preparingPhoto ? "Preparing photo..." : "Helps the fixer bring the right parts."}
        error={errors.photo}
      />
      <ChoiceField
        id="bestTime"
        name="bestTime"
        legend="Best time for a fixer to come"
        value={bestTime}
        onValueChange={setBestTime}
        options={visitOptions}
        error={errors.bestTime}
      />
      {state.status === "error" ? (
        <p role="alert" className="text-sm text-destructive">
          {state.message}
        </p>
      ) : null}
      <Button type="submit" size="lg" className="h-12 w-full text-base" disabled={sending || preparingPhoto}>
        {sending ? "Sending report..." : "Send report"}
      </Button>
      <p className="text-xs text-muted-foreground">
        Your landlord and caretaker see this. You will get an SMS when a fixer is booked.
      </p>
    </form>
  )
}
