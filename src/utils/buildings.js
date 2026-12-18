import { getElevation } from "./terrain.js";

export function getBuildingHeight(properties = {}) {
  const height = parseFloat(properties.height);

  if (Number.isFinite(height) && height > 0) {
    return height;
  }

  const levels = parseFloat(properties["building:levels"]);

  if (Number.isFinite(levels) && levels > 0) {
    return levels * 3;
  }

  return 9;
}

export function getBuildingPolygons(feature) {
  const geometry = feature?.geometry;

  if (!geometry) return [];

  if (geometry.type === "Polygon") {
    return [geometry.coordinates];
  }

  if (geometry.type === "MultiPolygon") {
    return geometry.coordinates;
  }

  return [];
}

export function getPolygonBaseElevation(polygon, terrain) {
  if (!terrain || !polygon?.[0]?.length) return null;

  const elevations = polygon[0]
    .map(([lon, lat]) =>
      getElevation(terrain, lon, lat)
    )
    .filter(Number.isFinite);

  if (elevations.length === 0) return null;

  return (
    elevations.reduce((sum, elevation) => sum + elevation, 0) /
    elevations.length
  );
}

export function getPolygonTerrainHeight(polygon, terrain) {
  const elevation = getPolygonBaseElevation(
    polygon,
    terrain
  );

  if (elevation === null) return 0;

  return elevation - terrain.referenceElevation;
}

export function getBuildingBaseElevation(feature, terrain) {
  const polygons = getBuildingPolygons(feature);

  const elevations = polygons
    .map((polygon) =>
      getPolygonBaseElevation(polygon, terrain)
    )
    .filter(Number.isFinite);

  if (elevations.length === 0) return null;

  return Math.min(...elevations);
}

export function getBuildingElevationData(feature, terrain) {
  const groundElevation = getBuildingBaseElevation(
    feature,
    terrain
  );

  const buildingHeight = getBuildingHeight(
    feature.properties
  );

  return {
    groundElevation,
    buildingHeight,
    relativeHeight:
      groundElevation === null
        ? null
        : groundElevation - terrain.referenceElevation,
    roofElevation:
      groundElevation === null
        ? null
        : groundElevation + buildingHeight,
  };
}