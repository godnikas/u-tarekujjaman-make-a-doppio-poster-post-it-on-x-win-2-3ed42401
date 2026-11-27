// Doppio X-post entry for make.fun.
//
// The entry is a post on X: POST.json at this repository's root names the
// post's address, and this program copies that file, byte for byte, into the
// output directory the grader names. That is all it does: no network, no
// wall clock, no files outside this repository, and two runs write the same
// bytes.

import { copyFileSync, existsSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

// This file lives at the repository root, so its own directory is the repo.
const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)));

// The grader may point at the repo with MAKEFUN_BOT_DIR; use it when it
// names a directory that actually holds POST.json.
const botDir = process.env.MAKEFUN_BOT_DIR;
const sourceDir =
  botDir && existsSync(join(resolve(botDir), "POST.json"))
    ? resolve(botDir)
    : repoRoot;

const source = join(sourceDir, "POST.json");
if (!existsSync(source)) {
  console.error(`POST.json not found in ${sourceDir}`);
  process.exit(1);
}

// Fail loudly on a malformed POST.json instead of copying garbage along.
const text = readFileSync(source, "utf8");
const parsed: unknown = JSON.parse(text);
if (
  typeof parsed !== "object" ||
  parsed === null ||
  typeof (parsed as { url?: unknown }).url !== "string"
) {
  console.error("POST.json must be a JSON object with a string \"url\"");
  process.exit(1);
}

const outDir = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? "/output");
mkdirSync(outDir, { recursive: true });
copyFileSync(source, join(outDir, "POST.json"));
