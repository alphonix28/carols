import { CameraIcon, CheckCircle2Icon } from "lucide-react"

import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field"
import { FieldLabelText } from "@/components/shared/field-label-text"
import { cn } from "@/lib/utils"

export type FileFieldProps = {
  id: string
  label: string
  file: File | null
  onFileChange: (file: File | null) => void
  description?: React.ReactNode
  error?: string
  optional?: boolean
  accept?: string
  className?: string
}

function formatSize(bytes: number) {
  return bytes >= 1_000_000 ? `${(bytes / 1_000_000).toFixed(1)} MB` : `${Math.round(bytes / 1000)} KB`
}

// The whole row is the tap target. On Android, accept="image/*" offers the camera
// alongside the gallery, so an ID can be photographed on the spot.
export function FileField({
  id,
  label,
  file,
  onFileChange,
  description,
  error,
  optional,
  accept = "image/*,application/pdf",
  className,
}: FileFieldProps) {
  const describedBy = [description && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ")
  return (
    <Field data-invalid={error ? true : undefined} className={cn(className)}>
      <FieldLabelText optional={optional} className="text-sm font-medium" id={`${id}-label`}>
        {label}
      </FieldLabelText>
      <FieldLabel
        htmlFor={id}
        className={cn(
          "flex min-h-14 w-full cursor-pointer items-center gap-3 rounded-lg border border-dashed border-input bg-card px-3 py-2.5 font-normal transition-colors hover:bg-accent has-focus-visible:border-ring has-focus-visible:ring-3 has-focus-visible:ring-ring/50",
          file && "border-solid border-success/40",
          error && "border-destructive"
        )}
      >
        {file ? (
          <CheckCircle2Icon className="size-5 shrink-0 text-success" aria-hidden />
        ) : (
          <CameraIcon className="size-5 shrink-0 text-muted-foreground" aria-hidden />
        )}
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="truncate text-sm text-foreground">
            {file ? file.name : "Take a photo or choose a file"}
          </span>
          {file ? (
            <span className="text-xs text-muted-foreground">{formatSize(file.size)}, tap to change</span>
          ) : null}
        </span>
        <input
          id={id}
          name={id}
          type="file"
          accept={accept}
          className="sr-only"
          aria-labelledby={`${id}-label`}
          aria-describedby={describedBy || undefined}
          aria-invalid={error ? true : undefined}
          onChange={(event) => onFileChange(event.target.files?.[0] ?? null)}
        />
      </FieldLabel>
      {description ? <FieldDescription id={`${id}-hint`}>{description}</FieldDescription> : null}
      <FieldError id={`${id}-error`}>{error}</FieldError>
    </Field>
  )
}
