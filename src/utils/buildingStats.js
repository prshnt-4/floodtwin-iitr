import { getBuildingElevationData } from "./buildings.js";
import { calculateBuildingFlood } from "./buildingFlood.js";

export function prepareBuildingData(buildings, terrain) {
  if (!terrain || !Array.isArray(buildings)) {
    return [];
  }

  return buildings.map((feature) => ({
    feature,
    ...getBuildingElevationData(feature, terrain),
  }));
}

export function calculateBuildingStats(buildingData, waterElevation) {
  if (
    !Array.isArray(buildingData) ||
    !Number.isFinite(waterElevation)
  ) {
    return null;
  }

  const stats = {
    totalBuildings: buildingData.length,
    validBuildings: 0,
    unknownBuildings: 0,
    dryBuildings: 0,
    partiallySubmerged: 0,
    fullySubmerged: 0,
    exposedBuildings: 0,
    exposedPercentage: 0,
    maxFloodDepth: 0,
    averageFloodDepth: 0,
    averageSubmergence: 0,
    severity: {
      Dry: 0,
      Low: 0,
      Moderate: 0,
      High: 0,
      Severe: 0,
    },
  };

  let totalFloodDepth = 0;
  let totalSubmergence = 0;

  for (const building of buildingData) {
    const flood = calculateBuildingFlood(
      building.groundElevation,
      building.buildingHeight,
      waterElevation
    );

    if (!flood) {
      stats.unknownBuildings++;
      continue;
    }

    stats.validBuildings++;

    if (flood.severity in stats.severity) {
      stats.severity[flood.severity]++;
    }

    if (flood.status === "Dry") {
      stats.dryBuildings++;
      continue;
    }

    if (flood.status === "Partially Submerged") {
      stats.partiallySubmerged++;
    }

    if (flood.status === "Fully Submerged") {
      stats.fullySubmerged++;
    }

    stats.exposedBuildings++;

    totalFloodDepth += flood.floodDepth;
    totalSubmergence += flood.submergedPercentage;

    stats.maxFloodDepth = Math.max(
      stats.maxFloodDepth,
      flood.floodDepth
    );
  }

  if (stats.validBuildings > 0) {
    stats.exposedPercentage =
      (stats.exposedBuildings / stats.validBuildings) * 100;
  }

  if (stats.exposedBuildings > 0) {
    stats.averageFloodDepth =
      totalFloodDepth / stats.exposedBuildings;

    stats.averageSubmergence =
      totalSubmergence / stats.exposedBuildings;
  }

  return stats;
}