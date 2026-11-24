import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export type DetailCardProps = Omit<React.ComponentProps<typeof Card>, "title"> & {
  title: string
}

// A titled block of facts. The title is an h2 so screen reader users can jump between sections.
export function DetailCard({ title, children, size = "sm", ...props }: DetailCardProps) {
  return (
    <Card size={size} {...props}>
      <CardHeader>
        <CardTitle>
          <h2>{title}</h2>
        </CardTitle>
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  )
}
