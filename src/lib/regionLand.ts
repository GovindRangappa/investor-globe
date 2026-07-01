import type { RegionId, RegionLandPart } from "@/data/regions";
import regionLandData from "@/data/regionLand.json";

export const regionLandParts = regionLandData as RegionLandPart[];

export function buildPolygonHierarchy(
  Cesium: typeof import("cesium"),
  rings: number[][]
) {
  const [outer, ...holes] = rings;
  if (!outer || outer.length < 6) return null;

  return new Cesium.PolygonHierarchy(
    Cesium.Cartesian3.fromDegreesArray(outer),
    holes.length
      ? holes.map(
          (hole) =>
            new Cesium.PolygonHierarchy(
              Cesium.Cartesian3.fromDegreesArray(hole)
            )
        )
      : undefined
  );
}

export function groupRegionLandEntityIds(parts: RegionLandPart[]) {
  const grouped = new Map<RegionId, string[]>();

  for (const part of parts) {
    const entityId = `${REGION_LAND_ENTITY_PREFIX}${part.id}`;
    const ids = grouped.get(part.regionId) ?? [];
    ids.push(entityId);
    grouped.set(part.regionId, ids);
  }

  return grouped;
}

export const REGION_LAND_ENTITY_PREFIX = "region-land:";

export function regionIdFromEntityId(entityId: string): RegionId | null {
  if (!entityId.startsWith(REGION_LAND_ENTITY_PREFIX)) return null;
  const regionId = entityId
    .slice(REGION_LAND_ENTITY_PREFIX.length)
    .split("|")[0];
  return regionId ? (regionId as RegionId) : null;
}
