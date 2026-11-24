"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { MenuIcon } from "lucide-react"

import { useSidebar } from "@/components/ui/sidebar"
import { isActivePath, managerNav } from "@/components/layout/nav-items"
import { cn } from "@/lib/utils"

const tabClass =
  "flex min-h-14 flex-1 flex-col items-center justify-center gap-0.5 text-xs font-medium outline-none focus-visible:bg-accent"

export type MobileTabBarProps = React.ComponentProps<"nav">

// Primary destinations stay visible on phones; a hamburger alone hides them
// (research/UX_PATTERNS.md section 1).
export function MobileTabBar({ className, ...props }: MobileTabBarProps) {
  const pathname = usePathname()
  const { setOpenMobile } = useSidebar()
  const tabs = managerNav.filter((item) => item.inTabBar)
  const moreActive = managerNav.some(
    (item) => !item.inTabBar && isActivePath(pathname, item.href)
  )

  return (
    <nav
      aria-label="Main"
      className={cn(
        "fixed inset-x-0 bottom-0 z-20 border-t bg-card pb-[env(safe-area-inset-bottom)] md:hidden",
        className
      )}
      {...props}
    >
      <ul className="flex">
        {tabs.map((item) => {
          const active = isActivePath(pathname, item.href)
          return (
            <li key={item.href} className="flex flex-1">
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(tabClass, active ? "text-primary" : "text-muted-foreground")}
              >
                <item.icon className={cn("size-5", active && "stroke-[2.25]")} aria-hidden />
                {item.shortLabel ?? item.label}
              </Link>
            </li>
          )
        })}
        <li className="flex flex-1">
          <button
            type="button"
            onClick={() => setOpenMobile(true)}
            className={cn(tabClass, moreActive ? "text-primary" : "text-muted-foreground")}
          >
            <MenuIcon className="size-5" aria-hidden />
            More
          </button>
        </li>
      </ul>
    </nav>
  )
}
