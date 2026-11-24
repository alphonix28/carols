#!/usr/bin/env node
// Enforces the "No AI slop" house rules in CLAUDE.md. Exits 1 if anything is found.
import { readdirSync, readFileSync, statSync } from "node:fs"
import { extname, join, relative } from "node:path"

const ROOTS = ["app", "components", "hooks", "lib"]
const EXTENSIONS = new Set([".ts", ".tsx", ".js", ".jsx", ".mjs", ".css", ".md", ".mdx", ".json"])

const RULES = [
  { pattern: /[—–]/, message: "em or en dash: use a full stop, comma, colon or brackets" },
  { pattern: /\btracking-(wide|wider|widest)\b|tracking-\[\d/, message: "wide letter spacing" },
  { pattern: /\bbg-clip-text\b/, message: "gradient text" },
  { pattern: /\b(text|bg|border|from|to|via)-\[#/, message: "hard-coded colour: use a theme token" },
  {
    pattern:
      /\b(seamless(ly)?|effortless(ly)?|robust|leverag(e|ing)|elevate|unlock|empower|delve|cutting-edge|game-changer|revolutioni[sz]e|supercharge|next-level|world-class|unleash)\b/i,
    message: "banned hype word",
  },
]

function walk(dir) {
  let entries
  try {
    entries = readdirSync(dir)
  } catch {
    return []
  }
  return entries.flatMap((entry) => {
    const path = join(dir, entry)
    if (entry === "node_modules" || entry.startsWith(".")) return []
    if (statSync(path).isDirectory()) return walk(path)
    return EXTENSIONS.has(extname(entry)) ? [path] : []
  })
}

let problems = 0
for (const file of ROOTS.flatMap(walk)) {
  readFileSync(file, "utf8")
    .split(/\r?\n/)
    .forEach((line, i) => {
      for (const { pattern, message } of RULES) {
        if (pattern.test(line)) {
          problems++
          console.log(`${relative(process.cwd(), file)}:${i + 1}  ${message}\n    ${line.trim()}`)
        }
      }
    })
}

if (problems > 0) {
  console.log(`\n${problems} house rule problem(s) found. See CLAUDE.md section 3 and 4.`)
  process.exit(1)
}
console.log("No AI slop found.")
