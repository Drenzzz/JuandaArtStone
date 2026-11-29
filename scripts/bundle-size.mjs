// Anggaran JS publik (FR: <= 150 KB gzip per halaman, 06 §Performa).
// Hitung gzip entry halaman + chunk static import (tanpa dynamic import / lazy).
import { readFileSync } from "node:fs";
import { gzipSync } from "node:zlib";

const BUDGET_KB = Number(process.env.JS_BUDGET_KB ?? 150);
const manifest = JSON.parse(readFileSync("dist/assets.json", "utf8"));
const byFile = (key) => manifest[key];

function collect(startKeys) {
  const seen = new Set();
  const stack = [...startKeys];
  while (stack.length) {
    const key = stack.pop();
    if (seen.has(key) || !byFile(key)) continue;
    seen.add(key);
    stack.push(...(byFile(key).imports ?? []));
  }
  return [...seen].map((k) => byFile(k).file).filter((f) => f.endsWith(".js"));
}

const gzipKb = (files) =>
  files.reduce((n, f) => n + gzipSync(readFileSync(`dist/client/${f}`)).length, 0) / 1024;

const runtime = Object.keys(manifest).filter((k) => k.includes("vike/dist/client/runtime-client-routing/entry"));
const pages = Object.keys(manifest).filter(
  (k) => k.startsWith("virtual:vike:page-entry:client:") && !k.includes("/pages/admin"),
);

let failed = false;
for (const key of pages) {
  const files = collect([...runtime, key]);
  const kb = gzipKb(files);
  const ok = kb <= BUDGET_KB;
  failed ||= !ok;
  console.log(`${ok ? "OK  " : "FAIL"} ${kb.toFixed(1).padStart(6)} KB  ${key.replace("virtual:vike:page-entry:client:/src/pages", "") || "/"}`);
}
if (failed) {
  console.error(`GAGAL: JS publik melebihi ${BUDGET_KB} KB gzip.`);
  process.exit(1);
}
console.log(`OK: semua halaman publik <= ${BUDGET_KB} KB gzip.`);
