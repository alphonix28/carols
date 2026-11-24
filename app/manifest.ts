import type { MetadataRoute } from "next"

import { brandColors } from "@/lib/brand"

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "Carols",
    short_name: "Carols",
    description: "Rent, tenants and repairs for Kenyan landlords.",
    lang: "en-KE",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: brandColors.ink,
    theme_color: brandColors.forest,
    categories: ["business", "finance", "productivity"],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Dashboard", url: "/dashboard", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
      { name: "Rent", url: "/payments", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
      { name: "My home", short_name: "Tenant", url: "/tenant", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
    ],
  }
}
