"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { HomeIcon, MegaphoneIcon, ReceiptIcon, WrenchIcon } from "lucide-react"

import { cn } from "@/lib/utils"

const tabs = [
  { href: "/tenant", label: "Home", icon: HomeIcon },
  { href: "/tenant/payments", label: "Payments", icon: ReceiptIcon },
  { href: "/tenant/repairs", label: "Repairs", icon: WrenchIcon },
  { href: "/tenant/notices", label: "Notices", icon: MegaphoneIcon },
] as const

function isActive(pathname: string, href: string) {
  return href === "/tenant" ? pathname === href : pathname === href || pathname.startsWith(`${href}/`)
}

export type TenantTabBarProps = React.ComponentProps<"nav">

// Four tabs with words under the icons: tenants read icons literally
// (research/UX_PATTERNS.md sections 1 and 4).
export function TenantTabBar({ className, ...props }: TenantTabBarProps) {
  const pathname = usePathname()
  return (
    <nav
      aria-label="Main"
      className={cn("fixed inset-x-0 bottom-0 z-20 border-t bg-card pb-[env(safe-area-inset-bottom)]", className)}
      {...props}
    >
      <ul className="mx-auto flex max-w-md">
        {tabs.map((tab) => {
          const active = isActive(pathname, tab.href)
          return (
            <li key={tab.href} className="flex flex-1">
              <Link
                href={tab.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex min-h-14 flex-1 flex-col items-center justify-center gap-0.5 text-xs font-medium outline-none focus-visible:bg-accent",
                  active ? "text-primary" : "text-muted-foreground"
                )}
              >
                <tab.icon className={cn("size-5", active && "stroke-[2.25]")} aria-hidden />
                {tab.label}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
