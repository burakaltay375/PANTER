import { readdirSync, readFileSync, existsSync, renameSync, rmdirSync } from "node:fs";
import { join, relative, resolve, dirname, sep } from "node:path";
import { fileURLToPath } from "node:url";

const out = resolve(dirname(fileURLToPath(import.meta.url)), "../out");
function filesIn(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isSymbolicLink()) throw new Error("Unexpected symbolic link: " + path);
    return entry.isDirectory() ? filesIn(path) : [path];
  });
}
// Next 16.4's Windows export uses backslashes in segment paths, while the browser
// requests dotted __next.*.txt names. Normalize ONLY generated segment assets.
let count = 0;
for (const file of filesIn(out)) {
  const parts = relative(out, file).split(sep);
  const index = parts.findIndex((part) => part.startsWith("__next."));
  if (index < 0 || index === parts.length - 1 || !file.endsWith(".txt")) continue;
  const target = resolve(out, ...parts.slice(0, index), parts.slice(index).join("."));
  if (!file.startsWith(out + sep) || !target.startsWith(out + sep))
    throw new Error("Segment path escapes the export directory.");
  if (existsSync(target)) {
    if (!readFileSync(file).equals(readFileSync(target)))
      throw new Error("Conflicting exported segment: " + target);
    throw new Error("Duplicate segment requires review: " + file);
  }
  renameSync(file, target);
  let emptyDir = dirname(file);
  while (emptyDir !== out && emptyDir.startsWith(out + sep) && readdirSync(emptyDir).length === 0) {
    rmdirSync(emptyDir);
    emptyDir = dirname(emptyDir);
  }
  count++;
}
console.log("Pages segment filenames normalized: " + count);
