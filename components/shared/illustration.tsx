import Image from "next/image"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

// Flat illustrations in the brand palette, all on the same cream square. The WebP
// ones were made with Canva, the SVG ones drawn by hand to match. Each is 1 to 3 KB,
// so they cost almost nothing on prepaid data.
const sources = {
  apartments: "/illustrations/apartment-block.webp",
  townhouses: "/illustrations/townhouses.webp",
  house: "/illustrations/bungalow.webp",
  "empty-unit": "/illustrations/empty-unit.webp",
  "front-door": "/illustrations/front-door.webp",
  toolbox: "/illustrations/toolbox.svg",
  ledger: "/illustrations/ledger.svg",
  "key-board": "/illustrations/key-board.svg",
  letterbox: "/illustrations/letterbox.svg",
  "phone-paid": "/illustrations/phone-paid.svg",
} as const

export type IllustrationName = keyof typeof sources

// The art sits on cream. Multiply lets that cream melt into light cards; in dark
// mode it shows as a small framed picture instead.
const illustrationVariants = cva(
  "shrink-0 select-none overflow-hidden rounded-lg mix-blend-multiply dark:mix-blend-normal",
  {
    variants: {
      size: {
        sm: "size-12",
        md: "size-16",
        lg: "size-24",
        xl: "size-32",
      },
    },
    defaultVariants: { size: "md" },
  }
)

const pixels = { sm: 48, md: 64, lg: 96, xl: 128 } as const

export type IllustrationProps = Omit<React.ComponentProps<typeof Image>, "src" | "alt" | "width" | "height"> &
  VariantProps<typeof illustrationVariants> & {
    name: IllustrationName
    /** Empty by default: the illustrations sit beside text that already says what they show. */
    alt?: string
  }

export function Illustration({ name, size, alt = "", className, ...props }: IllustrationProps) {
  const px = pixels[size ?? "md"]
  return (
    <Image
      src={sources[name]}
      alt={alt}
      width={px}
      height={px}
      unoptimized
      className={cn(illustrationVariants({ size }), className)}
      {...props}
    />
  )
}
