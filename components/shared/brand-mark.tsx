import Image from "next/image"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

// The LC monogram cut out of the client's logo. Gold on transparent, so it only
// reads on the dark sidebar; light surfaces need the ink app icon instead.
import monogram from "@/public/logos/carols-monogram.png"

const brandMarkVariants = cva("shrink-0 object-contain", {
  variants: {
    size: {
      sm: "size-6",
      md: "size-8",
      lg: "size-10",
    },
  },
  defaultVariants: { size: "md" },
})

const sizePixels = { sm: 24, md: 32, lg: 40 } as const

export type BrandMarkProps = Omit<React.ComponentProps<typeof Image>, "src" | "alt" | "width" | "height"> &
  VariantProps<typeof brandMarkVariants>

export function BrandMark({ size, className, ...props }: BrandMarkProps) {
  const pixels = sizePixels[size ?? "md"]
  return (
    <Image
      src={monogram}
      alt=""
      width={pixels}
      height={pixels}
      // Shown on every manager page, so fetch it with the first paint.
      preload
      className={cn(brandMarkVariants({ size }), className)}
      {...props}
    />
  )
}
