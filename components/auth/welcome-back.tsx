import { DoorPlate } from "@/components/auth/door-plate"
import { SignOutButton } from "@/components/auth/sign-out-button"
import type { Account } from "@/lib/accounts"
import { cn } from "@/lib/utils"

export type WelcomeBackProps = React.ComponentProps<"div"> & {
  account: Account
}

export function WelcomeBack({ account, className, ...props }: WelcomeBackProps) {
  return (
    <div className={cn("flex flex-col gap-5", className)} {...props}>
      <h1 className="font-heading text-2xl font-semibold tracking-tight">Habari, {account.firstName}</h1>
      <DoorPlate
        href={account.home}
        title={account.plateTitle}
        detail={account.plateDetail}
        action={account.home === "/tenant" ? "Open my home" : "Open my properties"}
      />
      <SignOutButton>Not {account.firstName}? Use a different number</SignOutButton>
    </div>
  )
}
