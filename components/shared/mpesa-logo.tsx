import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

// Safaricom's M-PESA mark (public/logos/m-pesa.svg, from Wikimedia Commons). It is a
// trademark: use it only to show that a payment goes through M-Pesa, never as
// decoration or to suggest Safaricom endorses Carols.
const mpesaLogoVariants = cva("inline-block shrink-0 select-none", {
  variants: {
    size: {
      sm: "h-3.5",
      md: "h-5",
      lg: "h-7",
    },
  },
  defaultVariants: { size: "md" },
})

export type MpesaLogoProps = Omit<React.ComponentProps<"img">, "src" | "alt"> &
  VariantProps<typeof mpesaLogoVariants> & {
    /** Empty when the word "M-Pesa" is already written next to it. */
    alt?: string
  }

export function MpesaLogo({ size, alt = "M-Pesa", className, ...props }: MpesaLogoProps) {
  return (
    // A plain img: the file is a 2 KB SVG, so the image optimiser would only add work.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src="/logos/m-pesa.svg"
      alt={alt}
      width={512}
      height={273}
      className={cn(mpesaLogoVariants({ size }), "w-auto", className)}
      {...props}
    />
  )
}
