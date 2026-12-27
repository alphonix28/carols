import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export type SampleNumber = { label: string; phone: string }

export type SampleNumbersProps = React.ComponentProps<"div"> & {
  numbers: SampleNumber[]
  onPick: (phone: string) => void
  disabled?: boolean
}

export function SampleNumbers({ numbers, onPick, disabled, className, ...props }: SampleNumbersProps) {
  return (
    <div className={cn("flex flex-col gap-2 border-t pt-5", className)} {...props}>
      <p className="text-sm text-muted-foreground">
        This is a demo with sample data, so your own number will not work yet. Try it with a sample number:
      </p>
      <div className="flex flex-wrap gap-2">
        {numbers.map(({ label, phone }) => (
          <Button key={phone} variant="outline" className="h-11" disabled={disabled} onClick={() => onPick(phone)}>
            {label}
          </Button>
        ))}
      </div>
    </div>
  )
}
