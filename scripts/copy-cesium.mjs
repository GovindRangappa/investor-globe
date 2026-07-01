import { cpSync, existsSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");

const source = join(root, "node_modules", "cesium", "Build", "Cesium");
const dest = join(root, "public", "cesium");

if (!existsSync(source)) {
  console.error(
    "[copy-cesium] Could not find Cesium build at", source,
    "\nDid you run `npm install`?"
  );
  process.exit(1);
}

// Static runtime assets Cesium needs to be served from CESIUM_BASE_URL.
const folders = ["Assets", "ThirdParty", "Widgets", "Workers"];

mkdirSync(dest, { recursive: true });

for (const folder of folders) {
  const from = join(source, folder);
  const to = join(dest, folder);
  if (!existsSync(from)) continue;
  cpSync(from, to, { recursive: true });
  console.log(`[copy-cesium] ${folder} -> public/cesium/${folder}`);
}

console.log("[copy-cesium] Done.");
