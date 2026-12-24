#!/usr/bin/env node
"use strict";

const fs = require("node:fs");

function usage() {
  console.log(`Usage: node md-table.js [file.json]

Convert a JSON array of objects into an aligned GitHub-flavored Markdown table.`);
}

const args = process.argv.slice(2);
if (args.includes("--help") || args.includes("-h")) {
  usage();
  process.exit(0);
}

const raw = args[0] && args[0] !== "-" ? fs.readFileSync(args[0], "utf8") : fs.readFileSync(0, "utf8");
const rows = JSON.parse(raw);
if (!Array.isArray(rows) || rows.length === 0) {
  console.error("Input must be a non-empty JSON array of objects.");
  process.exit(1);
}

const cols = [...new Set(rows.flatMap((r) => Object.keys(r)))];
const cell = (v) => (v == null ? "" : String(v).replace(/\|/g, "\\|").replace(/\n/g, " "));
const widths = cols.map((c) => Math.max(c.length, ...rows.map((r) => cell(r[c]).length)));
const line = (vals) => `| ${vals.map((v, i) => v.padEnd(widths[i])).join(" | ")} |`;

console.log(line(cols));
console.log(`| ${widths.map((w) => "-".repeat(w)).join(" | ")} |`);
for (const r of rows) {
  console.log(line(cols.map((c) => cell(r[c]))));
}
