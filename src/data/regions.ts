// Major regions used both for the event `region` field and the clickable
// region overlay on the globe. Land boundaries come from Natural Earth country
// polygons grouped by region (see regionLand.json + scripts/build-region-land.mjs).

export type RegionId =
  | "North America"
  | "Latin America"
  | "Europe"
  | "Africa"
  | "Middle East"
  | "Asia-Pacific";

export interface RegionDefinition {
  id: RegionId;
  /** Representative center [lon, lat] for camera framing. */
  center: [number, number];
  color: string;
}

export const regions: RegionDefinition[] = [
  {
    id: "North America",
    center: [-100, 45],
    color: "#3b82f6",
  },
  {
    id: "Latin America",
    center: [-60, -15],
    color: "#f97316",
  },
  {
    id: "Europe",
    center: [12, 54],
    color: "#a855f7",
  },
  {
    id: "Africa",
    center: [18, 2],
    color: "#10b981",
  },
  {
    id: "Middle East",
    center: [50, 27],
    color: "#eab308",
  },
  {
    id: "Asia-Pacific",
    center: [110, 20],
    color: "#ec4899",
  },
];

export const regionIds: RegionId[] = regions.map((region) => region.id);

export interface RegionLandPart {
  id: string;
  regionId: RegionId;
  countryCode: string;
  /** Polygon rings as flat [lon, lat, ...] arrays (outer ring first, then holes). */
  rings: number[][];
}
