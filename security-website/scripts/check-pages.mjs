import { readdirSync, readFileSync, statSync, existsSync } from "node:fs";
import { join, relative, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const config = JSON.parse(readFileSync(join(root, "wrangler.json"), "utf8"));
const out = resolve(root, config.pages_build_output_dir);
if (out !== join(root, "out")) throw new Error("Pages must publish only the out directory.");
function filesIn(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isSymbolicLink()) throw new Error("Unexpected symbolic link: " + path);
    return entry.isDirectory() ? filesIn(path) : [path];
  });
}
const files = filesIn(out);
if (files.length > 20000) throw new Error("Pages Free file count exceeds 20,000.");
for (const file of files) {
  if (relative(out, file).split(/[\\/]/).slice(0, -1).some((part) => part.startsWith("__next.")))
    throw new Error("Non-canonical segment path; run build:pages: " + file);
  if (statSync(file).size > 25 * 1024 * 1024) throw new Error("Asset exceeds 25 MiB: " + file);
  if (/(^|[\\/])(?:\.env(?:\..*)?|\.dev\.vars(?:\..*)?|.*\.pem|.*\.key)$/.test(relative(out, file)))
    throw new Error("Unexpected private configuration in export: " + file);
}
for (const required of ["index.html", "404.html", "admin.html", "risk-analizi.html", "_headers"]) {
  if (!existsSync(join(out, required))) throw new Error("Missing static output: " + required);
}
for (const page of filesIn(join(root, "app")).filter((file) => file.endsWith("page.tsx"))) {
  const route = relative(join(root, "app"), dirname(page));
  if (!existsSync(join(out, route ? route + ".html" : "index.html")))
    throw new Error("Missing exported route: " + route);
}
for (const asset of filesIn(join(root, "public"))) {
  const target = join(out, relative(join(root, "public"), asset));
  if (!existsSync(target) || !readFileSync(asset).equals(readFileSync(target)))
    throw new Error("Public asset missing or changed: " + asset);
}
if (existsSync(join(out, "_worker.js")) || existsSync(join(root, "functions")))
  throw new Error("This deployment is intended to be static; review unexpected Functions.");
console.log("Pages export verified: " + files.length + " files; routes and public assets preserved.");
console.log("This checks local artifacts only, not the live API or a Cloudflare deployment.");
