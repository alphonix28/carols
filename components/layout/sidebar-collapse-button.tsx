"use client"

import { PanelLeftCloseIcon, PanelLeftOpenIcon } from "lucide-react"

import { SidebarMenu, SidebarMenuButton, SidebarMenuItem, useSidebar } from "@/components/ui/sidebar"
import { cn } from "@/lib/utils"

export type SidebarCollapseButtonProps = React.ComponentProps<typeof SidebarMenu>

// Desktop only: on phones the sidebar is a sheet that closes itself.
export function SidebarCollapseButton({ className, ...props }: SidebarCollapseButtonProps) {
  const { state, toggleSidebar } = useSidebar()
  const collapsed = state === "collapsed"
  const label = collapsed ? "Expand sidebar" : "Collapse sidebar"
  const Icon = collapsed ? PanelLeftOpenIcon : PanelLeftCloseIcon

  return (
    <SidebarMenu className={cn("hidden md:flex", className)} {...props}>
      <SidebarMenuItem>
        <SidebarMenuButton
          tooltip={label}
          onClick={toggleSidebar}
          aria-expanded={!collapsed}
          className="text-sidebar-foreground/70"
        >
          <Icon aria-hidden />
          <span>{label}</span>
        </SidebarMenuButton>
      </SidebarMenuItem>
    </SidebarMenu>
  )
}
