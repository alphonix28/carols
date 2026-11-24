import Link from "next/link"
import { ChevronRightIcon } from "lucide-react"

import { Item, ItemActions, ItemContent, ItemDescription, ItemMedia, ItemTitle } from "@/components/ui/item"
import { cn } from "@/lib/utils"

export type RoleLinkProps = Omit<React.ComponentProps<typeof Item>, "render" | "children" | "title"> & {
  href: string
  icon: React.ReactNode
  title: string
  description: string
}

export function RoleLink({ href, icon, title, description, className, ...props }: RoleLinkProps) {
  return (
    <Item variant="outline" render={<Link href={href} />} className={cn(className)} {...props}>
      <ItemMedia variant="icon" className="text-primary">
        {icon}
      </ItemMedia>
      <ItemContent>
        <ItemTitle>{title}</ItemTitle>
        <ItemDescription>{description}</ItemDescription>
      </ItemContent>
      <ItemActions>
        <ChevronRightIcon aria-hidden className="size-4 text-muted-foreground" />
      </ItemActions>
    </Item>
  )
}
