import { readFile } from "node:fs/promises"
import { join } from "node:path"
import { ImageResponse } from "next/og"

import { brandColors } from "@/lib/brand"

// WhatsApp, Facebook and X all crop to this ratio.
export const shareImageSize = { width: 1200, height: 630 }

let monogramSrc: Promise<string> | undefined

// The gold monogram is drawn for dark backgrounds, which is why every share
// image sits on forest.
function loadMonogram() {
  monogramSrc ??= readFile(join(process.cwd(), "public/logos/carols-monogram.png")).then(
    (data) => `data:image/png;base64,${data.toString("base64")}`,
  )
  return monogramSrc
}

export type ShareImageContent = {
  /** Small line next to the logo, e.g. "Rental application". */
  context: string
  heading: string
  details?: string[]
  /** Large gold figure, e.g. "KES 25,000 a month". */
  highlight?: string
}

export async function renderShareImage({ context, heading, details = [], highlight }: ShareImageContent) {
  const monogram = await loadMonogram()

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          backgroundColor: brandColors.forest,
          color: brandColors.paper,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          {/* eslint-disable-next-line @next/next/no-img-element -- ImageResponse renders plain img only */}
          <img src={monogram} width={72} height={72} alt="" />
          <div style={{ display: "flex", flexDirection: "column" }}>
            <span style={{ fontSize: 40, fontWeight: 700 }}>Carols</span>
            <span style={{ fontSize: 26, opacity: 0.8 }}>{context}</span>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <span style={{ fontSize: 72, fontWeight: 700, lineHeight: 1.1 }}>{heading}</span>
          {details.map((line) => (
            <span key={line} style={{ fontSize: 32, opacity: 0.85 }}>
              {line}
            </span>
          ))}
          {highlight ? (
            <span style={{ marginTop: 24, fontSize: 60, fontWeight: 700, color: brandColors.gold }}>{highlight}</span>
          ) : null}
        </div>
      </div>
    ),
    shareImageSize,
  )
}
