#!/usr/bin/env node
/**
 * Retrieval benchmark: codegraph explore vs pi-knowledge search vs ripgrep.
 *
 * Measures, per natural-language query about this repository:
 *   - latency (ms)
 *   - payload size (bytes / ~tokens = bytes / 4)
 *   - recall of ground-truth files in the returned context
 *
 * Usage:
 *   node scripts/bench-code-intel.mjs [--out scripts/reports/code-intel-bench.md]
 *                                     [--json scripts/reports/code-intel-bench.json]
 *                                     [--limit 8]
 */
import { execFile, spawn } from "node:child_process";
import { promisify } from "node:util";
import { writeFileSync, mkdirSync, statSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import readline from "node:readline";

const execFileP = promisify(execFile);
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const HOME = process.env.HOME ?? "";
const KNOWLEDGE_MCP = `${HOME}/.pi/agent/npm/node_modules/.bin/pi-knowledge-mcp`;

const args = process.argv.slice(2);
const argValue = (name, fallback) => {
  const i = args.indexOf(name);
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
};
const OUT_MD = resolve(ROOT, argValue("--out", "scripts/reports/code-intel-bench.md"));
const OUT_JSON = resolve(ROOT, argValue("--json", "scripts/reports/code-intel-bench.json"));
const LIMIT = Number(argValue("--limit", "8"));

const QUERIES = [
  {
    id: "tag-item",
    query: "Where is the TagItem component defined and how does it render tag pills?",
    expect: ["packages/ui/src/molecules/tag-item/TagItem.tsx"],
  },
  {
    id: "web-vitals",
    query: "How does the WebVitals feature report web vitals to the analytics endpoint?",
    expect: ["apps/web/src/features/web-vitals/WebVitals.tsx"],
  },
  {
    id: "icon-registry",
    query: "How does the Icon component resolve glyphs from the icon registry?",
    expect: ["packages/ui/src/atoms/icon/Icon.tsx", "packages/ui/src/atoms/icon/icons.registry.ts"],
  },
  {
    id: "fonts",
    query: "Where are the Geist fonts configured and exported as CSS variables?",
    expect: ["packages/ui/src/quarks/fonts/geist.ts", "packages/ui/src/quarks/index.ts"],
  },
  {
    id: "theme-tokens",
    query: "Which Tailwind CSS variables define the dark theme color tokens?",
    expect: ["packages/config-tailwind/tailwind.css"],
  },
  {
    id: "layout",
    query: "How is the root layout configured with metadata, fonts and WebVitals?",
    expect: ["apps/web/app/layout.tsx"],
  },
  {
    id: "not-found",
    query: "How is the 404 not-found page implemented?",
    expect: ["apps/web/app/not-found.tsx"],
  },
  {
    id: "architecture-fsd",
    query: "What Feature-Sliced Design layer hierarchy does the architecture spec require?",
    expect: ["openspec/specs/architecture/spec.md"],
  },
];

const FILE_RE = /(?:^|[\s`'"(])((?:packages|apps|openspec|src)\/[A-Za-z0-9_./-]+\.(?:tsx?|jsx?|mjs|css|md|ya?ml))(?=[\s`'")#:,\n]|$)/g;

function extractFiles(text) {
  const found = new Set();
  for (const m of text.matchAll(FILE_RE)) {
    found.add(m[1].replace(/^\.\//, ""));
  }
  return [...found].sort();
}

const STOPWORDS = new Set([
  "the", "and", "for", "how", "does", "what", "where", "which", "with", "from", "into",
  "that", "this", "are", "was", "were", "its", "their", "they", "them", "have", "has",
  "had", "not", "but", "all", "any", "can", "will", "would", "should", "could", "been",
  "being", "when", "then", "than", "there", "here", "also", "more", "most", "some",
  "such", "each", "other", "about", "over", "under", "between", "through", "during",
  "before", "after", "above", "below", "use", "used", "using", "based", "via", "per",
]);

function queryTokens(q) {
  return [...new Set(
    q.toLowerCase()
      .split(/[^a-z0-9-]+/)
      .filter((t) => t.length >= 3 && !STOPWORDS.has(t)),
  )];
}

// ── codegraph ─────────────────────────────────────────────────────────────────
async function runCodegraph(query) {
  const t0 = process.hrtime.bigint();
  const { stdout } = await execFileP("codegraph", ["explore", "-p", ROOT, query], {
    cwd: ROOT,
    maxBuffer: 64 * 1024 * 1024,
    timeout: 120_000,
  });
  const ms = Number(process.hrtime.bigint() - t0) / 1e6;
  const bytes = Buffer.byteLength(stdout, "utf8");
  return { ms, bytes, text: stdout, files: extractFiles(stdout) };
}

// ── pi-knowledge (MCP stdio) ──────────────────────────────────────────────────
class KnowledgeClient {
  constructor() {
    this.nextId = 1;
    this.pending = new Map();
    this.ready = null;
  }

  start() {
    if (this.ready) return this.ready;
    this.child = spawn(KNOWLEDGE_MCP, [], { stdio: ["pipe", "pipe", "pipe"] });
    this.stderr = "";
    this.child.stderr.on("data", (d) => { this.stderr += d.toString(); });
    const rl = readline.createInterface({ input: this.child.stdout });
    rl.on("line", (line) => {
      let msg;
      try { msg = JSON.parse(line); } catch { return; }
      if (msg.id !== undefined && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) reject(new Error(msg.error.message ?? "MCP error"));
        else resolve(msg.result);
      }
    });
    this.ready = (async () => {
      // Legacy MCP handshake (pi-knowledge accepts 2025-11-25/2025-06-18/2025-03-26)
      await this.request("initialize", {
        protocolVersion: "2025-03-26",
        capabilities: {},
        clientInfo: { name: "code-intel-bench", version: "0.0.1" },
      });
      this.notify("notifications/initialized", {});
    })();
    return this.ready;
  }

  notify(method, params) {
    this.child.stdin.write(JSON.stringify({ jsonrpc: "2.0", method, params }) + "\n");
  }

  request(method, params, timeoutMs = 60_000) {
    const id = this.nextId++;
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        this.pending.delete(id);
        reject(new Error(`MCP ${method} timed out after ${timeoutMs} ms`));
      }, timeoutMs);
      this.pending.set(id, {
        resolve: (value) => { clearTimeout(timer); resolve(value); },
        reject: (error) => { clearTimeout(timer); reject(error); },
      });
      this.child.stdin.write(JSON.stringify({ jsonrpc: "2.0", id, method, params }) + "\n");
    });
  }

  async search(query) {
    await this.start();
    const t0 = process.hrtime.bigint();
    const result = await this.request("tools/call", {
      name: "knowledge_search",
      arguments: { query, limit: LIMIT, profile: "balanced" },
    });
    const ms = Number(process.hrtime.bigint() - t0) / 1e6;
    const text = (result.content ?? [])
      .filter((c) => typeof c.text === "string")
      .map((c) => c.text)
      .join("\n");
    const bytes = Buffer.byteLength(text, "utf8");
    return { ms, bytes, text, files: extractFiles(text) };
  }

  stop() {
    try { this.child?.kill(); } catch { /* noop */ }
  }
}

// ── ripgrep baseline ──────────────────────────────────────────────────────────
async function runRipgrep(query) {
  const tokens = queryTokens(query);
  const rgArgs = ["-l", "-i", "--no-messages"];
  for (const t of tokens) rgArgs.push("-e", t);
  rgArgs.push("."); // explicit path: otherwise rg reads stdin when stdin is a pipe
  const t0 = process.hrtime.bigint();
  let stdout = "";
  try {
    ({ stdout } = await execFileP("rg", rgArgs, { cwd: ROOT, maxBuffer: 64 * 1024 * 1024, timeout: 120_000 }));
  } catch (error) {
    if (error.code === 1) stdout = ""; // no matches
    else throw error;
  }
  const ms = Number(process.hrtime.bigint() - t0) / 1e6;
  const lines = stdout.split("\n").filter(Boolean).map((l) => l.replace(/^\.\//, ""));
  const bytes = Buffer.byteLength(stdout, "utf8");
  return { ms, bytes, text: stdout, files: lines };
}

// ── runner ────────────────────────────────────────────────────────────────────
const estTokens = (bytes) => Math.ceil(bytes / 4);
const round1 = (n) => Math.round(n * 10) / 10;
const round2 = (n) => Math.round(n * 100) / 100;

function recallOf(found, expect) {
  const set = new Set(found);
  const hit = expect.filter((f) => set.has(f)).length;
  return { hit, total: expect.length, recall: expect.length ? hit / expect.length : 1 };
}

function summarize(results) {
  const byEngine = {};
  for (const engine of ["codegraph", "knowledge", "ripgrep"]) {
    const rows = results.map((r) => ({ ...r, engine: engine, ...r.engines[engine] }));
    const ok = rows.filter((r) => r.engines[engine] && !r.engines[engine].error);
    const mean = (fn) => (ok.length ? ok.reduce((s, r) => s + fn(r), 0) / ok.length : 0);
    const median = (fn) => {
      const values = ok.map(fn).sort((a, b) => a - b);
      if (!values.length) return 0;
      const mid = Math.floor(values.length / 2);
      return values.length % 2 ? values[mid] : (values[mid - 1] + values[mid]) / 2;
    };
    const hits = ok.reduce((s, r) => s + r.engines[engine].hit, 0);
    const total = ok.reduce((s, r) => s + r.engines[engine].total, 0);
    byEngine[engine] = {
      queries: ok.length,
      meanMs: round1(mean((r) => r.engines[engine].ms)),
      medianMs: round1(median((r) => r.engines[engine].ms)),
      meanBytes: Math.round(mean((r) => r.engines[engine].bytes)),
      meanTokens: Math.round(mean((r) => estTokens(r.engines[engine].bytes))),
      // ripgrep returns only file paths: cost of the follow-up Reads of the hit files
      meanTokensWithFollowUpRead: engine === "ripgrep"
        ? Math.round(mean((r) => estTokens(r.engines[engine].bytes + (r.expectBytes ?? 0))))
        : null,
      meanRecall: round2(mean((r) => r.engines[engine].recall)),
      filesFound: hits,
      filesExpected: total,
      tokensPerHit: hits ? Math.round(ok.reduce((s, r) => s + estTokens(r.engines[engine].bytes), 0) / hits) : null,
    };
  }
  return byEngine;
}

function renderMarkdown(results, summary) {
  const lines = [];
  lines.push("# Code-intel retrieval benchmark");
  lines.push("");
  lines.push(`Generated: ${new Date().toISOString()}`);
  lines.push("");
  lines.push("Engines: `codegraph explore` (CLI) · `pi-knowledge knowledge_search` (MCP) · `rg -l` baseline (tokens OR).");
  lines.push("`~tok` = payload bytes / 4. Recall = ground-truth files present in returned context.");
  lines.push("Note: the ripgrep baseline returns only file paths; answering still requires reading the files (extra tokens).");
  lines.push("");
  lines.push("## Summary");
  lines.push("");
  lines.push("| Engine | Queries | Median latency | Mean latency | Mean payload | Mean ~tokens | ~tokens incl. follow-up reads | Mean recall | Files hit | ~tokens/hit |");
  lines.push("|---|---|---|---|---|---|---|---|---|---|");
  for (const [engine, s] of Object.entries(summary)) {
    lines.push(`| ${engine} | ${s.queries} | ${s.medianMs} ms | ${s.meanMs} ms | ${s.meanBytes} B | ${s.meanTokens} | ${s.meanTokensWithFollowUpRead ?? "—"} | ${s.meanRecall} | ${s.filesFound}/${s.filesExpected} | ${s.tokensPerHit ?? "—"} |`);
  }
  lines.push("");
  lines.push("## Per query");
  lines.push("");
  lines.push("| Query | Expected | Engine | Latency | Payload | ~tok | Recall | Files in payload |");
  lines.push("|---|---|---|---|---|---|---|---|");
  for (const r of results) {
    for (const engine of ["codegraph", "knowledge", "ripgrep"]) {
      const e = r.engines[engine];
      const exp = r.expect.join("<br>");
      if (!e || e.error) {
        lines.push(`| ${r.id} | ${exp} | ${engine} | — | — | — | error: ${e?.error ?? "?"} | — |`);
        continue;
      }
      lines.push(`| ${r.id} | ${exp} | ${engine} | ${round1(e.ms)} ms | ${e.bytes} B | ${estTokens(e.bytes)} | ${e.hit}/${e.total} | ${e.files.slice(0, 6).join(", ") || "—"} |`);
    }
  }
  lines.push("");
  lines.push("## Queries");
  lines.push("");
  for (const r of results) {
    lines.push(`- **${r.id}**: ${r.query}`);
  }
  lines.push("");
  return lines.join("\n") + "\n";
}

async function main() {
  const knowledge = new KnowledgeClient();
  // warm-up (discarded): loads pi-knowledge daemon client + OS cache
  try {
    console.error("warmup: codegraph");
    await runCodegraph("warmup query");
    console.error("warmup: knowledge");
    await knowledge.search("warmup query");
    console.error("warmup: ripgrep");
    await runRipgrep("warmup query");
    console.error("warmup: done");
  } catch (error) {
    console.warn("warm-up failed:", error.message);
  }

  const results = [];
  for (const q of QUERIES) {
    const row = { id: q.id, query: q.query, expect: q.expect, engines: {} };
    try {
      const cg = await runCodegraph(q.query);
      row.engines.codegraph = { ms: cg.ms, bytes: cg.bytes, files: cg.files, ...recallOf(cg.files, q.expect) };
    } catch (error) {
      row.engines.codegraph = { error: String(error.message ?? error) };
    }
    try {
      const kn = await knowledge.search(q.query);
      row.engines.knowledge = { ms: kn.ms, bytes: kn.bytes, files: kn.files, ...recallOf(kn.files, q.expect) };
    } catch (error) {
      row.engines.knowledge = { error: String(error.message ?? error) };
    }
    try {
      const rg = await runRipgrep(q.query);
      row.engines.ripgrep = { ms: rg.ms, bytes: rg.bytes, files: rg.files, ...recallOf(rg.files, q.expect) };
    } catch (error) {
      row.engines.ripgrep = { error: String(error.message ?? error) };
    }
    try {
      row.expectBytes = q.expect.reduce((sum, f) => sum + statSync(resolve(ROOT, f)).size, 0);
    } catch {
      row.expectBytes = 0;
    }
    results.push(row);
    const short = (e) => (e.error ? `ERR ${e.error}` : `${round1(e.ms)}ms ${e.bytes}B r=${e.hit}/${e.total}`);
    console.log(`[${q.id}] codegraph: ${short(row.engines.codegraph)} | knowledge: ${short(row.engines.knowledge)} | ripgrep: ${short(row.engines.ripgrep)}`);
  }
  knowledge.stop();

  const summary = summarize(results);
  mkdirSync(dirname(OUT_JSON), { recursive: true });
  mkdirSync(dirname(OUT_MD), { recursive: true });
  writeFileSync(OUT_JSON, JSON.stringify({ generatedAt: new Date().toISOString(), limit: LIMIT, queries: results, summary }, null, 2));
  writeFileSync(OUT_MD, renderMarkdown(results, summary));
  console.log(`\nWrote ${OUT_MD}`);
  console.log(`Wrote ${OUT_JSON}`);
  console.log("\nSummary:");
  console.table(summary);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
