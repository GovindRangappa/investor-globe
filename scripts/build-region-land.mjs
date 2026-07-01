import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");

const SOURCE_URL =
  "https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_110m_admin_0_countries.geojson";

/** @typedef {"North America"|"Latin America"|"Europe"|"Africa"|"Middle East"|"Asia-Pacific"} RegionId */

/** @type {Partial<Record<string, RegionId>>} */
const countryRegionByIso = {
  US: "North America",
  CA: "North America",
  MX: "North America",
  GL: "North America",
  BM: "North America",
  PM: "North America",
  AR: "Latin America",
  BO: "Latin America",
  BR: "Latin America",
  CL: "Latin America",
  CO: "Latin America",
  EC: "Latin America",
  GY: "Latin America",
  PY: "Latin America",
  PE: "Latin America",
  SR: "Latin America",
  UY: "Latin America",
  VE: "Latin America",
  GF: "Latin America",
  FK: "Latin America",
  GT: "Latin America",
  BZ: "Latin America",
  SV: "Latin America",
  HN: "Latin America",
  NI: "Latin America",
  CR: "Latin America",
  PA: "Latin America",
  CU: "Latin America",
  JM: "Latin America",
  HT: "Latin America",
  DO: "Latin America",
  BS: "Latin America",
  BB: "Latin America",
  LC: "Latin America",
  VC: "Latin America",
  GD: "Latin America",
  TT: "Latin America",
  AG: "Latin America",
  KN: "Latin America",
  DM: "Latin America",
  AW: "Latin America",
  CW: "Latin America",
  SX: "Latin America",
  MQ: "Latin America",
  GP: "Latin America",
  PR: "Latin America",
  VI: "Latin America",
  KY: "Latin America",
  TC: "Latin America",
  VG: "Latin America",
  AI: "Latin America",
  MS: "Latin America",
  BL: "Latin America",
  MF: "Latin America",
  AD: "Europe",
  AL: "Europe",
  AT: "Europe",
  BA: "Europe",
  BE: "Europe",
  BG: "Europe",
  BY: "Europe",
  CH: "Europe",
  CZ: "Europe",
  DE: "Europe",
  DK: "Europe",
  EE: "Europe",
  ES: "Europe",
  FI: "Europe",
  FR: "Europe",
  GB: "Europe",
  GR: "Europe",
  HR: "Europe",
  HU: "Europe",
  IE: "Europe",
  IS: "Europe",
  IT: "Europe",
  LI: "Europe",
  LT: "Europe",
  LU: "Europe",
  LV: "Europe",
  MC: "Europe",
  MD: "Europe",
  ME: "Europe",
  MK: "Europe",
  MT: "Europe",
  NL: "Europe",
  NO: "Europe",
  PL: "Europe",
  PT: "Europe",
  RO: "Europe",
  RS: "Europe",
  RU: "Europe",
  SE: "Europe",
  SI: "Europe",
  SK: "Europe",
  SM: "Europe",
  UA: "Europe",
  VA: "Europe",
  XK: "Europe",
  BH: "Middle East",
  IR: "Middle East",
  IQ: "Middle East",
  IL: "Middle East",
  JO: "Middle East",
  KW: "Middle East",
  LB: "Middle East",
  OM: "Middle East",
  PS: "Middle East",
  QA: "Middle East",
  SA: "Middle East",
  SY: "Middle East",
  TR: "Middle East",
  AE: "Middle East",
  YE: "Middle East",
  AM: "Middle East",
  AZ: "Middle East",
  GE: "Middle East",
  CY: "Middle East",
  DZ: "Africa",
  AO: "Africa",
  BJ: "Africa",
  BW: "Africa",
  BF: "Africa",
  BI: "Africa",
  CV: "Africa",
  CM: "Africa",
  CF: "Africa",
  TD: "Africa",
  KM: "Africa",
  CG: "Africa",
  CD: "Africa",
  CI: "Africa",
  DJ: "Africa",
  EG: "Africa",
  GQ: "Africa",
  ER: "Africa",
  SZ: "Africa",
  ET: "Africa",
  GA: "Africa",
  GM: "Africa",
  GH: "Africa",
  GN: "Africa",
  GW: "Africa",
  KE: "Africa",
  LS: "Africa",
  LR: "Africa",
  LY: "Africa",
  MG: "Africa",
  MW: "Africa",
  ML: "Africa",
  MR: "Africa",
  MU: "Africa",
  MA: "Africa",
  MZ: "Africa",
  NA: "Africa",
  NE: "Africa",
  NG: "Africa",
  RW: "Africa",
  ST: "Africa",
  SN: "Africa",
  SC: "Africa",
  SL: "Africa",
  SO: "Africa",
  ZA: "Africa",
  SS: "Africa",
  SD: "Africa",
  TZ: "Africa",
  TG: "Africa",
  TN: "Africa",
  UG: "Africa",
  EH: "Africa",
  ZM: "Africa",
  ZW: "Africa",
  AF: "Asia-Pacific",
  AU: "Asia-Pacific",
  BD: "Asia-Pacific",
  BT: "Asia-Pacific",
  BN: "Asia-Pacific",
  KH: "Asia-Pacific",
  CN: "Asia-Pacific",
  TL: "Asia-Pacific",
  FJ: "Asia-Pacific",
  HK: "Asia-Pacific",
  IN: "Asia-Pacific",
  ID: "Asia-Pacific",
  JP: "Asia-Pacific",
  KZ: "Asia-Pacific",
  KG: "Asia-Pacific",
  LA: "Asia-Pacific",
  MO: "Asia-Pacific",
  MY: "Asia-Pacific",
  MV: "Asia-Pacific",
  MN: "Asia-Pacific",
  MM: "Asia-Pacific",
  NP: "Asia-Pacific",
  NZ: "Asia-Pacific",
  KP: "Asia-Pacific",
  PK: "Asia-Pacific",
  PG: "Asia-Pacific",
  PH: "Asia-Pacific",
  SG: "Asia-Pacific",
  KR: "Asia-Pacific",
  LK: "Asia-Pacific",
  TW: "Asia-Pacific",
  TJ: "Asia-Pacific",
  TH: "Asia-Pacific",
  TM: "Asia-Pacific",
  UZ: "Asia-Pacific",
  VN: "Asia-Pacific",
  WS: "Asia-Pacific",
  SB: "Asia-Pacific",
  VU: "Asia-Pacific",
  NC: "Asia-Pacific",
  PF: "Asia-Pacific",
  GU: "Asia-Pacific",
  MP: "Asia-Pacific",
  AS: "Asia-Pacific",
  CK: "Asia-Pacific",
  TO: "Asia-Pacific",
  FM: "Asia-Pacific",
  MH: "Asia-Pacific",
  PW: "Asia-Pacific",
  KI: "Asia-Pacific",
  NR: "Asia-Pacific",
  TV: "Asia-Pacific",
};

function inferRegionFromNaturalEarth(continent, subregion) {
  if (continent === "Antarctica" || continent === "Seven seas (open ocean)") {
    return null;
  }
  if (continent === "North America") {
    if (
      subregion === "Central America" ||
      subregion === "Caribbean" ||
      subregion === "South America"
    ) {
      return "Latin America";
    }
    return "North America";
  }
  if (continent === "South America") return "Latin America";
  if (continent === "Europe") return "Europe";
  if (continent === "Africa") return "Africa";
  if (continent === "Oceania") return "Asia-Pacific";
  if (continent === "Asia") {
    if (subregion === "Western Asia") return "Middle East";
    return "Asia-Pacific";
  }
  return null;
}

function resolveCountryRegion(iso2, continent, subregion) {
  const normalized = iso2?.trim().toUpperCase();
  if (normalized && normalized !== "-99" && countryRegionByIso[normalized]) {
    return countryRegionByIso[normalized];
  }
  return inferRegionFromNaturalEarth(continent, subregion);
}

/** @param {number[][]} ring */
function flattenRing(ring) {
  const flat = [];
  for (const [lon, lat] of ring) {
    flat.push(Number(lon.toFixed(3)), Number(lat.toFixed(3)));
  }
  return flat;
}

/** @param {import("geojson").Position[][]} rings */
function normalizeRings(rings) {
  return rings.map(flattenRing).filter((ring) => ring.length >= 6);
}

/** @param {import("geojson").Polygon | import("geojson").MultiPolygon} geometry */
function polygonPartsFromGeometry(geometry) {
  if (geometry.type === "Polygon") {
    const rings = normalizeRings(geometry.coordinates);
    return rings.length ? [rings] : [];
  }

  const parts = [];
  for (const polygon of geometry.coordinates) {
    const rings = normalizeRings(polygon);
    if (rings.length) parts.push(rings);
  }
  return parts;
}

async function main() {
  console.log("[build-region-land] Fetching Natural Earth countries…");
  const response = await fetch(SOURCE_URL);
  if (!response.ok) {
    throw new Error(`Failed to fetch countries GeoJSON (${response.status})`);
  }

  const geojson = await response.json();
  /** @type {{ id: string, regionId: RegionId, countryCode: string, rings: number[][] }[]} */
  const parts = [];
  const counts = /** @type {Record<RegionId, number>} */ ({});

  for (const feature of geojson.features ?? []) {
    const props = feature.properties ?? {};
    const iso2 = props.ISO_A2 ?? props.ISO_A2_EH ?? props.ADM0_A3;
    const continent = props.CONTINENT ?? "";
    const subregion = props.SUBREGION ?? "";
    const regionId = resolveCountryRegion(iso2, continent, subregion);
    if (!regionId || !feature.geometry) continue;

    const countryCode =
      typeof iso2 === "string" && iso2 !== "-99"
        ? iso2
        : String(props.ADMIN ?? "UNK")
            .slice(0, 3)
            .toUpperCase()
            .replace(/[^A-Z]/g, "") || "UNK";

    const geometryParts = polygonPartsFromGeometry(feature.geometry);
    geometryParts.forEach((rings, index) => {
      parts.push({
        id: `${regionId}|${countryCode}|${index}`,
        regionId,
        countryCode,
        rings,
      });
      counts[regionId] = (counts[regionId] ?? 0) + 1;
    });
  }

  const outDir = join(root, "src", "data");
  mkdirSync(outDir, { recursive: true });
  const outPath = join(outDir, "regionLand.json");
  writeFileSync(outPath, JSON.stringify(parts));

  console.log(`[build-region-land] Wrote ${parts.length} land polygons -> ${outPath}`);
  for (const [regionId, count] of Object.entries(counts)) {
    console.log(`  ${regionId}: ${count}`);
  }
}

main().catch((error) => {
  console.error("[build-region-land] Failed:", error);
  process.exit(1);
});
