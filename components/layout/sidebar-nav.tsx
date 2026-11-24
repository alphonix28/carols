"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"

import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar"
import { isActivePath, managerNav, type NavBadges, type NavItem } from "@/components/layout/nav-items"
import { cn } from "@/lib/utils"

export type SidebarNavProps = React.ComponentProps<typeof SidebarGroup> & {
  // A section name rather than the items: icons are components and cannot be
  // passed from the server layout.
  section: NavItem["section"]
  badges?: NavBadges
}

export function SidebarNav({ section, badges, className, ...props }: SidebarNavProps) {
  const items = managerNav.filter((item) => item.section === section)
  const pathname = usePathname()
  const { setOpenMobile } = useSidebar()

  return (
    <SidebarGroup className={cn("px-2 py-1", className)} {...props}>
      <SidebarGroupContent>
        <SidebarMenu className="gap-0.5">
          {items.map((item) => {
            const active = isActivePath(pathname, item.href)
            const badge = badges?.[item.href]
            const hasBadge = badge !== undefined && badge.count > 0
            return (
              <SidebarMenuItem key={item.href}>
                <SidebarMenuButton
                  isActive={active}
                  tooltip={hasBadge ? `${item.label}, ${badge.count} ${badge.description}` : item.label}
                  // The sand notch marks the current page so it reads even in the narrow icon rail.
                  className="relative h-10 text-sidebar-foreground/85 before:absolute before:inset-y-2 before:left-0 before:w-1 before:rounded-r-full before:bg-sidebar-primary before:opacity-0 data-active:text-sidebar-accent-foreground data-active:before:opacity-100 md:h-9"
                  render={
                    <Link
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      onClick={() => setOpenMobile(false)}
                    />
                  }
                >
                  <item.icon aria-hidden />
                  {hasBadge ? (
                    // The count is hidden in the icon rail; a dot keeps "something is waiting" visible.
                    <span
                      aria-hidden
                      className="absolute top-1 right-1 hidden size-1.5 rounded-full bg-sidebar-primary group-data-[collapsible=icon]:block"
                    />
                  ) : null}
                  <span>
                    {item.label}
                    {hasBadge ? <span className="sr-only">, {badge.count} {badge.description}</span> : null}
                  </span>
                </SidebarMenuButton>
                {hasBadge ? (
                  <SidebarMenuBadge
                    aria-hidden
                    className="top-2.5 right-2 bg-sidebar-primary/15 text-sidebar-primary peer-data-active/menu-button:text-sidebar-primary md:top-2"
                  >
                    {badge.count}
                  </SidebarMenuBadge>
                ) : null}
              </SidebarMenuItem>
            )
          })}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  )
}
