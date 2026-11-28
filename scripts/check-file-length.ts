/** Architecture check: handwritten source files must not exceed 100 lines. */
import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";

const MAX_LINES = 100;
const ROOTS = ["src", "scripts", "tests"];
const EXEMPT = [/^src\/components\/ui\//, /\.d\.ts$/];
const EXTENSIONS = new Set([".ts", ".tsx", ".js", ".mjs"]);

function walk(directory: string): string[] {
  return readdirSync(directory).flatMap((entry) => {
    const full = path.join(directory, entry);
    return statSync(full).isDirectory() ? walk(full) : [full];
  });
}

const offenders = ROOTS.flatMap((root) => walk(root))
  .map((file) => file.split(path.sep).join("/"))
  .filter((file) => EXTENSIONS.has(path.extname(file)) && !EXEMPT.some((pattern) => pattern.test(file)))
  .map((file) => ({ file, lines: readFileSync(file, "utf8").trimEnd().split("\n").length }))
  .filter(({ lines }) => lines > MAX_LINES);

if (offenders.length) {
  for (const { file, lines } of offenders) console.error(`${file}: ${lines} lines (max ${MAX_LINES})`);
  process.exit(1);
}
console.log(`File length check passed (max ${MAX_LINES} lines).`);
