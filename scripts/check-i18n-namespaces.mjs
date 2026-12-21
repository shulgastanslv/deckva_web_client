import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const messages = JSON.parse(fs.readFileSync(path.join(root, "messages/ru.json"), "utf8"));

function walk(dir, acc = []) {
  for (const name of fs.readdirSync(dir)) {
    const full = path.join(dir, name);
    const stat = fs.statSync(full);
    if (stat.isDirectory()) {
      if (name === "node_modules" || name === ".next" || name === ".claude" || name === ".git") continue;
      walk(full, acc);
    } else if (/\.(ts|tsx)$/.test(name)) {
      acc.push(full);
    }
  }
  return acc;
}

function lookup(ns) {
  return ns.split(".").reduce((cur, part) => cur?.[part], messages);
}

const missing = new Map();
const keyMiss = [];
const re = /useTranslations\(\s*["']([^"']+)["']\s*\)/g;
const callRe = /\bt(?:c|Viewer|Header)?\(\s*["']([^"']+)["']/g;

for (const file of walk(root)) {
  const src = fs.readFileSync(file, "utf8");
  const namespaces = [...src.matchAll(re)].map((match) => match[1]);
  for (const ns of namespaces) {
    if (lookup(ns) == null) {
      if (!missing.has(ns)) missing.set(ns, []);
      missing.get(ns).push(path.relative(root, file));
    }
  }
}

if (!missing.size) {
  console.log("all namespaces found");
} else {
  for (const [ns, files] of missing) {
    console.log(`${ns} -> ${files.join(", ")}`);
  }
}

console.log("infinity keys:", Object.keys(messages.infinity ?? {}).join(", "));
console.log("editor.phonePreview:", Boolean(messages.editor?.phonePreview));
void callRe;
void keyMiss;
