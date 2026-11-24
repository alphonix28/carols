import { DetailCard } from "@/components/shared/detail-card"
import { formatDate } from "@/lib/format"
import type { ApplicationNote } from "@/lib/types"

export type ApplicationNotesProps = Omit<React.ComponentProps<typeof DetailCard>, "title" | "children"> & {
  notes: ApplicationNote[]
}

export function ApplicationNotes({ notes, ...props }: ApplicationNotesProps) {
  return (
    <DetailCard title="Notes" {...props}>
      {notes.length > 0 ? (
        <ol className="flex flex-col gap-3">
          {notes.map((note) => (
            <li key={note.id} className="flex flex-col gap-0.5 text-sm">
              <p className="text-xs text-muted-foreground">
                {note.author}, {formatDate(note.writtenAt)}
              </p>
              <p>{note.body}</p>
            </li>
          ))}
        </ol>
      ) : (
        <p className="text-sm text-muted-foreground">No notes on this application.</p>
      )}
    </DetailCard>
  )
}
