import Image from "next/image"

import { DetailCard } from "@/components/shared/detail-card"
import type { MaintenanceRequest } from "@/lib/types"

export type RequestReportProps = Omit<React.ComponentProps<typeof DetailCard>, "title" | "children"> & {
  request: Pick<MaintenanceRequest, "description" | "photo" | "reportedBy">
}

// What the person who reported it actually wrote, so the landlord can brief the fixer in their words.
export function RequestReport({ request, ...props }: RequestReportProps) {
  const firstName = request.reportedBy.name.split(" ")[0]

  return (
    <DetailCard title={`What ${firstName} reported`} {...props}>
      <div className="flex flex-col gap-3 text-sm">
        {request.description ? (
          <p className="max-w-prose break-words whitespace-pre-line">{request.description}</p>
        ) : (
          <p className="text-muted-foreground">No details beyond the title.</p>
        )}
        {request.photo ? (
          <Image
            src={request.photo.src}
            alt={request.photo.alt}
            width={640}
            height={480}
            sizes="(min-width: 1024px) 640px, 100vw"
            className="h-auto w-full max-w-md rounded-lg border object-cover"
          />
        ) : (
          <p className="text-xs text-muted-foreground">No photo sent.</p>
        )}
      </div>
    </DetailCard>
  )
}
