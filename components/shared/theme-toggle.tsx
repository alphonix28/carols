"use client"

import { cva, type VariantProps } from "class-variance-authority"
import { MoonIcon, SunIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { ThemeMenuGroup } from "@/components/shared/theme-menu-group"
import { cn } from "@/lib/utils"

const themeToggleVariants = cva("size-10", {
  variants: {
    tone: {
      default: "",
      // For the forest header bar on tenant and applicant screens.
      onPrimary:
        "text-primary-foreground/90 hover:bg-primary-foreground/10 hover:text-primary-foreground aria-expanded:bg-primary-foreground/10 aria-expanded:text-primary-foreground",
    },
  },
  defaultVariants: { tone: "default" },
})

export type ThemeToggleProps = Omit<React.ComponentProps<typeof Button>, "children"> &
  VariantProps<typeof themeToggleVariants>

export function ThemeToggle({ tone, className, ...props }: ThemeToggleProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="ghost"
            size="icon"
            aria-label="Appearance"
            className={cn(themeToggleVariants({ tone }), className)}
            {...props}
          />
        }
      >
        {/* CSS picks the icon, so the server render never disagrees with the saved choice. */}
        <SunIcon aria-hidden className="dark:hidden" />
        <MoonIcon aria-hidden className="hidden dark:block" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-44">
        <ThemeMenuGroup />
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
