import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"
import { AppSidebar } from "@/components/layout/app-sidebar"
import { MobileTabBar } from "@/components/layout/mobile-tab-bar"
import type { NavBadges } from "@/components/layout/nav-items"
import { cn } from "@/lib/utils"

export type AppShellProps = React.ComponentProps<"div"> & {
  organizationName: string
  portfolio: string
  badges?: NavBadges
}

export function AppShell({ organizationName, portfolio, badges, className, children, ...props }: AppShellProps) {
  return (
    <SidebarProvider className={cn(className)} {...props}>
      <AppSidebar organizationName={organizationName} portfolio={portfolio} badges={badges} />
      <SidebarInset className="min-w-0 pb-[calc(3.5rem+env(safe-area-inset-bottom))] md:pb-0">
        {children}
      </SidebarInset>
      <MobileTabBar />
    </SidebarProvider>
  )
}
