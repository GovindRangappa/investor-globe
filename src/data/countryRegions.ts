import type { RegionId } from "@/data/regions";

/** ISO 3166-1 alpha-2 codes mapped to Investor Globe regions. */
export const countryRegionByIso: Partial<Record<string, RegionId>> = {
  // North America
  US: "North America",
  CA: "North America",
  MX: "North America",
  GL: "North America",
  BM: "North America",
  PM: "North America",

  // Latin America & Caribbean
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

  // Europe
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

  // Middle East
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

  // Africa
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

  // Asia-Pacific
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

/** Fallback when ISO code is missing from Natural Earth features. */
export function inferRegionFromNaturalEarth(
  continent: string,
  subregion: string
): RegionId | null {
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

export function resolveCountryRegion(
  iso2: string | null | undefined,
  continent: string,
  subregion: string
): RegionId | null {
  const normalized = iso2?.trim().toUpperCase();
  if (normalized && normalized !== "-99" && countryRegionByIso[normalized]) {
    return countryRegionByIso[normalized]!;
  }
  return inferRegionFromNaturalEarth(continent, subregion);
}
