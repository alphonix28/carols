"use client"

import { useMemo, useState } from "react"

import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { FormSheetContext } from "@/hooks/use-form-sheet"
import { cn } from "@/lib/utils"

export type FormSheetProps = {
  /** What the trigger button shows, usually an icon and a label. */
  trigger: React.ReactNode
  triggerVariant?: React.ComponentProps<typeof Button>["variant"]
  triggerClassName?: string
  title: string
  description?: React.ReactNode
  children: React.ReactNode
  className?: string
}

// Full width on phones, a side panel on larger screens. The form inside unmounts on close,
// so it opens empty next time.
export function FormSheet({
  trigger,
  triggerVariant = "default",
  triggerClassName,
  title,
  description,
  children,
  className,
}: FormSheetProps) {
  const [open, setOpen] = useState(false)
  const context = useMemo(() => ({ close: () => setOpen(false) }), [])

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger render={<Button variant={triggerVariant} className={triggerClassName} />}>{trigger}</SheetTrigger>
      <SheetContent className={cn("w-full overflow-y-auto sm:max-w-md", className)}>
        <SheetHeader className="gap-1 border-b">
          <SheetTitle className="pr-8 font-heading text-xl font-semibold">{title}</SheetTitle>
          {description ? <SheetDescription>{description}</SheetDescription> : null}
        </SheetHeader>
        <div className="flex flex-col gap-6 px-4 pb-6">
          <FormSheetContext value={context}>{children}</FormSheetContext>
        </div>
      </SheetContent>
    </Sheet>
  )
}
