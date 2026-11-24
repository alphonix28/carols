"use client"

import { MonitorIcon, MoonIcon, SunIcon } from "lucide-react"

import {
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
} from "@/components/ui/dropdown-menu"
import { useTheme } from "@/hooks/use-theme"
import { isThemePreference } from "@/lib/theme"

const options = [
  { value: "light", label: "Light", icon: SunIcon },
  { value: "dark", label: "Dark", icon: MoonIcon },
  { value: "system", label: "Same as phone", icon: MonitorIcon },
] as const

export type ThemeMenuGroupProps = React.ComponentProps<typeof DropdownMenuGroup>

/** Light, dark and system choices, for use inside any DropdownMenuContent. */
export function ThemeMenuGroup(props: ThemeMenuGroupProps) {
  const { theme, setTheme } = useTheme()

  return (
    <DropdownMenuGroup {...props}>
      <DropdownMenuLabel>Appearance</DropdownMenuLabel>
      <DropdownMenuRadioGroup
        value={theme}
        onValueChange={(value: unknown) => {
          if (isThemePreference(value)) setTheme(value)
        }}
      >
        {options.map(({ value, label, icon: Icon }) => (
          <DropdownMenuRadioItem key={value} value={value} closeOnClick>
            <Icon aria-hidden />
            {label}
          </DropdownMenuRadioItem>
        ))}
      </DropdownMenuRadioGroup>
    </DropdownMenuGroup>
  )
}
