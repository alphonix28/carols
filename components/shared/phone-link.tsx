import { formatPhone, phoneHref } from "@/lib/format"
import { cn } from "@/lib/utils"

export type PhoneLinkProps = Omit<React.ComponentProps<"a">, "href" | "children"> & {
  phone: string
}

export function PhoneLink({ phone, className, ...props }: PhoneLinkProps) {
  return (
    <a
      href={phoneHref(phone)}
      className={cn("whitespace-nowrap tabular-nums underline-offset-4 hover:underline", className)}
      {...props}
    >
      {formatPhone(phone)}
    </a>
  )
}
