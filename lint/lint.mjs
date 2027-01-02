#!/usr/bin/env node
// Линтер папки-памяти. Без зависимостей. Node 18+.
// Использование: node lint/lint.mjs <папка> [--json] [--version]

import fs from "node:fs";
import path from "node:path";

const VERSION = "1.1.2";
const argv = process.argv.slice(2);
if (argv.includes("--version") || argv.includes("-v")) {
  console.log("ai-memory-starter lint " + VERSION);
  process.exit(0);
}
if (argv.includes("--help") || argv.includes("-h")) {
  console.log(`ai-memory-starter lint ${VERSION}

Использование: node lint/lint.mjs <папка> [--json] [--version] [--help]

Проверки:
  broken-link    ссылка [[...]] ведёт на несуществующий файл
  duplicate      одинаковый пункт в двух файлах memory/
  project-status у проекта в memory/projects.md нет поля «Статус»
  project-check  у проекта нет поля «Проверка»
  empty-section  пустой раздел ##
  secret         строка похожа на ключ или токен

Код выхода: 0 — проблем нет, 1 — есть, 2 — папка не найдена.`);
  process.exit(0);
}
const asJson = argv.includes("--json");
const targetArg = argv.find((a) => !a.startsWith("--")) || ".";
const root = path.resolve(targetArg);

const IGNORE_DIRS = new Set([
  ".git",
  ".obsidian",
  ".trash",
  "node_modules",
  "tools",
  "projects",
]);

if (!fs.existsSync(root) || !fs.statSync(root).isDirectory()) {
  console.error("Папка не найдена: " + root);
  process.exit(2);
}

/** @returns {string[]} относительные пути .md (через /) */
function collectMd(dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const rel = path.relative(root, path.join(dir, entry.name)).split(path.sep).join("/");
    if (entry.isDirectory()) {
      if (IGNORE_DIRS.has(entry.name)) continue;
      out.push(...collectMd(path.join(dir, entry.name)));
    } else if (entry.isFile() && entry.name.toLowerCase().endsWith(".md")) {
      out.push(rel);
    }
  }
  return out.sort();
}

const files = collectMd(root);
const problems = [];
function add(type, file, line, message) {
  problems.push({ type, file, line, message });
}

// Карта имён для wikilinks: имя файла без .md (нижний регистр) -> пути.
const nameMap = new Map();
for (const f of files) {
  const base = path.posix.basename(f, ".md").toLowerCase();
  const full = f.replace(/\.md$/i, "").toLowerCase();
  if (!nameMap.has(base)) nameMap.set(base, []);
  nameMap.get(base).push(full);
}

/** Проверка всех wikilinks [[...]] во всех .md */
function checkLinks() {
  const linkRe = /\[\[([^\[\]\n]+)\]\]/g;
  for (const f of files) {
    const lines = fs.readFileSync(path.join(root, f), "utf8").split(/\r?\n/);
    let inFence = false;
    lines.forEach((text, i) => {
      if (/^\s*(```|~~~)/.test(text)) {
        inFence = !inFence;
        return;
      }
      if (inFence) return;
      const clean = text.replace(/`[^`]*`/g, ""); // \`[[...]]\` — пример, не ссылка
      for (const m of clean.matchAll(linkRe)) {
        const raw = m[1];
        const target = raw.split("|")[0].split("#")[0].trim().replace(/\.md$/i, "");
        if (!target) continue; // [[#Заголовок]] — ссылка внутри файла
        const key = target.toLowerCase();
        const byName = nameMap.has(path.posix.basename(key));
        const byPath = files.some((x) => x.replace(/\.md$/i, "").toLowerCase() === key);
        if (!byName && !byPath) {
          add("broken-link", f, i + 1, `[[${raw}]] — файл не найден`);
        }
      }
    });
  }
}

/** Дубли: одинаковые пункты списка (>= 25 символов) в файлах памяти */
function checkDuplicates() {
  const seen = new Map(); // нормализованная строка -> [file:line]
  for (const f of files) {
    if (!f.startsWith("memory/")) continue;
    const lines = fs.readFileSync(path.join(root, f), "utf8").split(/\r?\n/);
    lines.forEach((text, i) => {
      const t = text.trim();
      if (!t.startsWith("- ") && !t.startsWith("* ")) return;
      const norm = t.replace(/^[-*]\s+/, "").replace(/\s+/g, " ").toLowerCase();
      if (norm.length < 25) return;
      if (!seen.has(norm)) seen.set(norm, []);
      seen.get(norm).push(`${f}:${i + 1}`);
    });
  }
  for (const places of seen.values()) {
    if (places.length > 1) {
      const [first, ...rest] = places;
      for (const p of rest) {
        const [file, line] = p.split(":");
        add("duplicate", file, Number(line), `повтор строки из ${first}`);
      }
    }
  }
}

/** Проекты в memory/projects.md: у каждого блока есть Статус и Проверка */
function checkProjects() {
  const pf = "memory/projects.md";
  if (!files.includes(pf)) return;
  const lines = fs.readFileSync(path.join(root, pf), "utf8").split(/\r?\n/);
  const sections = [];
  let cur = null;
  lines.forEach((text, i) => {
    if (/^##\s+/.test(text)) {
      cur = { title: text.replace(/^##\s+/, "").trim(), line: i + 1, body: [] };
      sections.push(cur);
    } else if (cur) {
      cur.body.push({ text, line: i + 1 });
    }
  });
  for (const s of sections) {
    const body = s.body.map((b) => b.text).join("\n");
    const isProject = /(\*\*)?Что это(\*\*)?\s*:/i.test(body);
    if (isProject) {
      if (!/(\*\*)?Статус(\*\*)?\s*:/i.test(body)) {
        add("project-status", pf, s.line, `«${s.title}»: нет поля «Статус»`);
      }
      if (!/(\*\*)?Проверка(\*\*)?\s*:/i.test(body)) {
        add("project-check", pf, s.line, `«${s.title}»: нет поля «Проверка»`);
      }
    }
    const hasText = s.body.some((b) => b.text.trim() && !/^Связанное:/i.test(b.text.trim()));
    if (!hasText) {
      add("empty-section", pf, s.line, `«${s.title}»: раздел пуст`);
    }
  }
}

checkLinks();
checkDuplicates();
checkProjects();

/** Пустые разделы ## во всех файлах memory/, кроме projects.md (там уже проверено) */
function checkMemorySections() {
  for (const f of files) {
    if (!f.startsWith("memory/") || f === "memory/projects.md") continue;
    const lines = fs.readFileSync(path.join(root, f), "utf8").split(/\r?\n/);
    let cur = null;
    let inFence = false;
    const close = () => {
      if (!cur) return;
      const hasText = cur.body.some((b) => b.trim() && !/^Связанное:/i.test(b.trim()));
      if (!hasText) add("empty-section", f, cur.line, `«${cur.title}»: раздел пуст`);
    };
    lines.forEach((text, i) => {
      if (/^\s*(```|~~~)/.test(text)) inFence = !inFence;
      if (!inFence && /^##\s+/.test(text)) {
        close();
        cur = { title: text.replace(/^##\s+/, "").trim(), line: i + 1, body: [] };
      } else if (cur) {
        cur.body.push(text);
      }
    });
    close();
  }
}

/** Секреты: ключи и токены в .md */
const SECRET_RE = /(?:\bsk-[A-Za-z0-9_-]{20,}|\b(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{20,}|\bgithub_pat_[A-Za-z0-9_]{20,}|\bAKIA[0-9A-Z]{16}\b|\bxox[baprs]-[A-Za-z0-9-]{10,}|\bAIza[0-9A-Za-z_-]{30,})/;
function checkSecrets() {
  for (const f of files) {
    const lines = fs.readFileSync(path.join(root, f), "utf8").split(/\r?\n/);
    let inFence = false;
    lines.forEach((text, i) => {
      if (/^\s*(```|~~~)/.test(text)) {
        inFence = !inFence;
        return;
      }
      if (inFence) return;
      if (SECRET_RE.test(text)) {
        add("secret", f, i + 1, "похоже на ключ или токен — убери из памяти и из git");
      }
    });
  }
}

checkMemorySections();
checkSecrets();

if (asJson) {
  const byType = {};
  for (const p of problems) byType[p.type] = (byType[p.type] || 0) + 1;
  console.log(JSON.stringify({ root, version: VERSION, files: files.length, total: problems.length, byType, problems }, null, 2));
} else {
  if (problems.length === 0) {
    console.log(`ОК: ${files.length} файлов, проблем нет. (lint ${VERSION})`);
  } else {
    for (const p of problems) {
      console.log(`✗ ${p.file}:${p.line} [${p.type}] ${p.message}`);
    }
    console.log(`\nИтого проблем: ${problems.length}`);
  }
}
process.exit(problems.length ? 1 : 0);
