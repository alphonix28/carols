"use client"

import {
  AlertTriangleIcon,
  Building2Icon,
  HomeIcon,
  PlusIcon,
  ReceiptIcon,
  SettingsIcon,
  UsersIcon,
  WrenchIcon,
} from "lucide-react"

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { cn } from "@/lib/utils"

const brand = [
  { hex: "#1E3B2F", name: "Forest", role: "Primary buttons, sidebar, headings", text: "#F7F6F2" },
  { hex: "#141210", name: "Ink", role: "App icon ground, from the logo", text: "#F1E6CC" },
  { hex: "#C9A96E", name: "Gold", role: "Sidebar highlight, focus rings, dark-mode primary", text: "#141210" },
  { hex: "#8A6A2C", name: "Deep gold", role: "Gold as text on light surfaces", text: "#FFFFFF" },
  { hex: "#F7F6F2", name: "Paper", role: "Page background", text: "#141210" },
]

const tokens = [
  ["background", "bg-background", "text-foreground"],
  ["card", "bg-card", "text-card-foreground"],
  ["primary", "bg-primary", "text-primary-foreground"],
  ["secondary", "bg-secondary", "text-secondary-foreground"],
  ["accent", "bg-accent", "text-accent-foreground"],
  ["muted", "bg-muted", "text-muted-foreground"],
  ["success", "bg-success", "text-success-foreground"],
  ["warning", "bg-warning", "text-warning-foreground"],
  ["info", "bg-info", "text-info-foreground"],
  ["destructive", "bg-destructive", "text-white"],
] as const

type Status = "paid" | "due" | "overdue" | "partial"

const statusStyle: Record<Status, string> = {
  paid: "bg-success/12 text-success",
  due: "bg-warning/12 text-warning",
  overdue: "bg-destructive/12 text-destructive",
  partial: "bg-info/12 text-info",
}

const rent: { tenant: string; unit: string; amount: string; status: Status }[] = [
  { tenant: "Wanjiku Kamau", unit: "A-101", amount: "KES 25,000", status: "paid" },
  { tenant: "Brian Otieno", unit: "A-204", amount: "KES 18,500", status: "due" },
  { tenant: "Amina Hassan", unit: "B-003", amount: "KES 32,000", status: "overdue" },
  { tenant: "Peter Mwangi", unit: "B-110", amount: "KES 22,000", status: "partial" },
]

function StatusBadge({ status }: { status: Status }) {
  return (
    <Badge className={cn("capitalize", statusStyle[status])}>{status}</Badge>
  )
}

function Sidebar() {
  const items = [
    { icon: HomeIcon, label: "Dashboard", active: true },
    { icon: Building2Icon, label: "Properties" },
    { icon: UsersIcon, label: "Tenants" },
    { icon: ReceiptIcon, label: "Payments" },
    { icon: WrenchIcon, label: "Maintenance" },
    { icon: SettingsIcon, label: "Settings" },
  ]
  return (
    <aside className="hidden w-52 shrink-0 flex-col gap-1 border-r border-sidebar-border bg-sidebar p-3 text-sidebar-foreground md:flex">
      <div className="mb-4 px-2 pt-1 font-heading text-base font-semibold">
        Carols
      </div>
      {items.map(({ icon: Icon, label, active }) => (
        <div
          key={label}
          className={cn(
            "flex items-center gap-2 rounded-md px-2 py-1.5 text-sm",
            active
              ? "bg-sidebar-primary font-medium text-sidebar-primary-foreground"
              : "text-sidebar-foreground/80 hover:bg-sidebar-accent"
          )}
        >
          <Icon className="size-4" />
          {label}
        </div>
      ))}
    </aside>
  )
}

function SampleScreen({ dark = false }: { dark?: boolean }) {
  return (
    <div
      className={cn(
        "overflow-hidden rounded-2xl border bg-background text-foreground shadow-sm",
        dark && "dark"
      )}
    >
      <div className="flex">
        <Sidebar />
        <div className="flex min-w-0 flex-1 flex-col gap-5 p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-heading text-xl font-semibold text-primary dark:text-foreground">
                Rent overview
              </h2>
              <p className="text-sm text-muted-foreground">November 2026</p>
            </div>
            <div className="flex gap-2">
              <Button variant="outline">Export</Button>
              <Button>
                <PlusIcon data-icon="inline-start" />
                Record payment
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {[
              ["Collected", "KES 412k", "text-success"],
              ["Outstanding", "KES 86k", "text-warning"],
              ["Overdue", "3 tenants", "text-destructive"],
              ["Occupancy", "94%", "text-foreground"],
            ].map(([label, value, tone]) => (
              <Card key={label} size="sm">
                <CardContent>
                  <p className="text-xs text-muted-foreground">{label}</p>
                  <p className={cn("mt-1 text-lg font-semibold", tone)}>
                    {value}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>

          <Alert className="border-warning/30 bg-warning/8 text-warning">
            <AlertTriangleIcon />
            <AlertTitle>3 payments overdue by more than 7 days</AlertTitle>
            <AlertDescription className="text-warning/90">
              Send reminders before the late fee applies on the 10th.
            </AlertDescription>
          </Alert>

          <div className="grid gap-4 lg:grid-cols-[1fr_260px]">
            <Card>
              <CardHeader>
                <CardTitle>Recent payments</CardTitle>
                <CardDescription>Across all properties</CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Tenant</TableHead>
                      <TableHead>Unit</TableHead>
                      <TableHead className="text-right">Amount</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {rent.map((r, i) => (
                      <TableRow
                        key={r.unit}
                        data-state={i === 1 ? "selected" : undefined}
                        className="data-[state=selected]:bg-accent"
                      >
                        <TableCell className="font-medium">{r.tenant}</TableCell>
                        <TableCell className="text-muted-foreground">
                          {r.unit}
                        </TableCell>
                        <TableCell className="text-right tabular-nums">
                          {r.amount}
                        </TableCell>
                        <TableCell>
                          <StatusBadge status={r.status} />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Quick payment</CardTitle>
                <CardDescription>Log an M-Pesa or cash payment</CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-3">
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor={`unit-${dark}`}>Unit</Label>
                  <Input id={`unit-${dark}`} placeholder="e.g. A-204" />
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor={`amt-${dark}`}>Amount</Label>
                  <Input id={`amt-${dark}`} placeholder="KES 0" />
                </div>
                <div className="flex gap-2 pt-1">
                  <Button className="flex-1">Save</Button>
                  <Button variant="secondary">Cancel</Button>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button>Primary</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="outline">Outline</Button>
            <Button variant="ghost">Ghost</Button>
            <Button variant="destructive">Evict</Button>
            <Button variant="link">Link</Button>
            <span className="mx-1 h-5 w-px bg-border" />
            <Badge>Default</Badge>
            <Badge variant="secondary">Vacant</Badge>
            <Badge variant="outline">2 BR</Badge>
            <Badge className="bg-gold text-forest">Featured</Badge>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function PalettePage() {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-4 py-10 sm:px-6">
      <header>
        <h1 className="font-heading text-3xl font-semibold tracking-tight text-primary">
          Palette
        </h1>
        <p className="mt-1 text-muted-foreground">
          Forest primary with ink and gold from the LC monogram, mapped onto the shadcn theme tokens.
        </p>
      </header>

      <section className="grid grid-cols-2 gap-3 md:grid-cols-5">
        {brand.map((c) => (
          <div key={c.hex} className="overflow-hidden rounded-xl border">
            <div
              className="flex h-28 items-end p-3 font-mono text-sm"
              style={{ background: c.hex, color: c.text }}
            >
              {c.hex}
            </div>
            <div className="bg-card p-3">
              <p className="font-medium">{c.name}</p>
              <p className="text-xs text-muted-foreground">{c.role}</p>
            </div>
          </div>
        ))}
      </section>

      <section className="grid gap-4 md:grid-cols-2">
        {[false, true].map((dark) => (
          <div
            key={String(dark)}
            className={cn(
              "grid grid-cols-2 gap-2 rounded-xl border bg-background p-3 text-foreground sm:grid-cols-5",
              dark && "dark"
            )}
          >
            <p className="col-span-full text-xs font-medium text-muted-foreground">
              {dark ? "Dark" : "Light"} tokens
            </p>
            {tokens.map(([name, bg, fg]) => (
              <div
                key={name}
                className={cn(
                  "flex h-14 items-end rounded-lg p-2 text-[11px] font-medium ring-1 ring-foreground/10",
                  bg,
                  fg
                )}
              >
                {name}
              </div>
            ))}
          </div>
        ))}
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="font-heading text-lg font-semibold">Light</h2>
        <SampleScreen />
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="font-heading text-lg font-semibold">Dark</h2>
        <SampleScreen dark />
      </section>
    </main>
  )
}
