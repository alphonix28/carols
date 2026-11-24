"use client"

import { PrinterIcon } from "lucide-react"

import { Button } from "@/components/ui/button"

export type PrintReceiptButtonProps = Omit<React.ComponentProps<typeof Button>, "onClick" | "children">

// The browser print dialog also offers "Save as PDF", so one button covers both.
export function PrintReceiptButton({ variant = "outline", ...props }: PrintReceiptButtonProps) {
  return (
    <Button type="button" variant={variant} onClick={() => window.print()} {...props}>
      <PrinterIcon data-icon="inline-start" />
      Print or save as PDF
    </Button>
  )
}
