import { Button } from "@/components/ui/button"
import { signOut } from "@/lib/actions/sign-in"
import { cn } from "@/lib/utils"

export type SignOutButtonProps = Omit<React.ComponentProps<"form">, "action">

export function SignOutButton({ className, children = "Sign out", ...props }: SignOutButtonProps) {
  return (
    <form action={signOut} className={cn(className)} {...props}>
      <Button type="submit" variant="link" className="h-11 px-0">
        {children}
      </Button>
    </form>
  )
}
