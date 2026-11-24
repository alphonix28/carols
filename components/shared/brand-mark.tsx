import Image from "next/image"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

// "House with garden" from Microsoft Fluent Emoji (MIT, licence beside the file).
import avatar from "@/public/logos/carols-avatar.png"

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
      src={avatar}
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
