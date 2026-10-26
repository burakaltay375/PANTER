import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const cwd = fileURLToPath(new URL("../", import.meta.url));
// Keep the default standalone/Docker build unchanged. This flag is child-local.
// Webpack avoids Turbopack subprocess permission failures on Windows hosts.
const build = spawnSync(process.execPath, [require.resolve("next/dist/bin/next"), "build", "--webpack"], {
  cwd,
  env: { ...process.env, NEXT_OUTPUT_MODE: "export" },
  stdio: "inherit",
});
if (build.error) throw build.error;
if (build.status !== 0) process.exit(build.status ?? 1);
await import("./prepare-pages.mjs");
await import("./check-pages.mjs");
