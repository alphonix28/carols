import Link from "next/link"
import { KeyRoundIcon } from "lucide-react"

import { cn } from "@/lib/utils"

export type DoorPlateProps = Omit<React.ComponentProps<typeof Link>, "title" | "children"> & {
  /** What is written on the door: a unit code or an organisation. */
  title: string
  detail: string
  action: string
}

// The number plate on someone's own front door, and the button that opens it.
// Fixed brand colours: a painted door looks the same in light and dark mode.
export function DoorPlate({ title, detail, action, className, ...props }: DoorPlateProps) {
  return (
    <Link
      className={cn(
        "flex flex-col gap-10 rounded-lg border border-gold/40 bg-forest p-5 text-paper outline-none hover:border-gold focus-visible:ring-3 focus-visible:ring-ring active:translate-y-px",
        className
      )}
      {...props}
    >
      <span className="flex flex-col gap-1">
        <span className="font-heading text-4xl font-semibold tracking-tight text-gold">{title}</span>
        <span className="text-sm">{detail}</span>
      </span>
      <span className="flex items-center justify-between gap-3 border-t border-gold/40 pt-4 text-lg font-medium">
        {action}
        <KeyRoundIcon aria-hidden className="size-6 text-gold" />
      </span>
    </Link>
  )
}
