import Link from "next/link"

import { SidebarHeader } from "@/components/ui/sidebar"
import { BrandMark } from "@/components/shared/brand-mark"
import { cn } from "@/lib/utils"

export type SidebarBrandProps = React.ComponentProps<typeof SidebarHeader> & {
  /** Short line under the name, e.g. "3 properties, 12 units". */
  portfolio: string
}

// The organisation name lives in the account menu at the bottom, so the top
// line tells the landlord what they are managing instead.
export function SidebarBrand({ portfolio, className, ...props }: SidebarBrandProps) {
  return (
    <SidebarHeader className={cn("px-3 pt-4 pb-2 group-data-[collapsible=icon]:px-2", className)} {...props}>
      <Link
        href="/dashboard"
        className="flex min-w-0 items-center gap-3 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring"
      >
        <BrandMark />
        <span className="flex min-w-0 flex-col leading-tight group-data-[collapsible=icon]:hidden">
          <span className="font-heading text-base font-semibold tracking-tight">Carols</span>
          <span className="truncate text-xs text-sidebar-foreground/70">{portfolio}</span>
        </span>
        <span className="sr-only">Go to dashboard</span>
      </Link>
    </SidebarHeader>
  )
}
