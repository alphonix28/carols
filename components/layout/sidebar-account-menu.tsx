"use client"

import { startTransition } from "react"
import Link from "next/link"
import { ChevronsUpDownIcon, FileTextIcon, LogOutIcon, SettingsIcon, SmartphoneIcon } from "lucide-react"

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { SidebarMenu, SidebarMenuButton, SidebarMenuItem, useSidebar } from "@/components/ui/sidebar"
import { ThemeMenuGroup } from "@/components/shared/theme-menu-group"
import { signOut } from "@/lib/actions/sign-in"
import type { VacantUnit } from "@/lib/types"
import { cn } from "@/lib/utils"

export type ApplyFormLink = Pick<VacantUnit, "unitCode" | "propertyName">

export type SidebarAccountMenuProps = React.ComponentProps<typeof SidebarMenu> & {
  organizationName: string
  role: string
  /** Vacant units, each with a public application form to preview. */
  applyUnits?: ApplyFormLink[]
}

function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase())
    .join("")
}

export function SidebarAccountMenu({
  organizationName,
  role,
  applyUnits = [],
  className,
  ...props
}: SidebarAccountMenuProps) {
  const { isMobile, setOpenMobile } = useSidebar()
  const close = () => setOpenMobile(false)

  return (
    <SidebarMenu className={cn(className)} {...props}>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <SidebarMenuButton
                size="lg"
                className="data-popup-open:bg-sidebar-accent data-popup-open:text-sidebar-accent-foreground"
              />
            }
          >
            <span
              aria-hidden
              className="flex size-8 shrink-0 items-center justify-center rounded-md border border-sidebar-border bg-sidebar-accent text-xs font-semibold"
            >
              {initials(organizationName)}
            </span>
            <span className="flex min-w-0 flex-1 flex-col leading-tight">
              <span className="truncate font-medium">{organizationName}</span>
              <span className="truncate text-xs text-sidebar-foreground/70">{role}</span>
            </span>
            <ChevronsUpDownIcon aria-hidden className="ml-auto text-sidebar-foreground/60" />
          </DropdownMenuTrigger>
          <DropdownMenuContent side={isMobile ? "top" : "right"} align="end" sideOffset={8} className="w-60">
            <DropdownMenuGroup>
              <DropdownMenuLabel>See what others see</DropdownMenuLabel>
              <DropdownMenuItem render={<Link href="/tenant" onClick={close} />}>
                <SmartphoneIcon aria-hidden />
                Tenant view
              </DropdownMenuItem>
              {applyUnits.map((unit) => (
                <DropdownMenuItem key={unit.unitCode} render={<Link href={`/apply/${unit.unitCode}`} onClick={close} />}>
                  <FileTextIcon aria-hidden />
                  <span className="flex min-w-0 flex-col">
                    <span>Application form, {unit.unitCode}</span>
                    <span className="truncate text-xs text-muted-foreground">{unit.propertyName}</span>
                  </span>
                </DropdownMenuItem>
              ))}
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <ThemeMenuGroup />
            <DropdownMenuSeparator />
            <DropdownMenuItem render={<Link href="/settings" onClick={close} />}>
              <SettingsIcon aria-hidden />
              Organisation settings
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => {
                close()
                startTransition(() => signOut())
              }}
            >
              <LogOutIcon aria-hidden />
              Sign out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  )
}
