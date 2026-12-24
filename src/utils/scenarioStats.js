import { calculateFloodStats } from "./floodStats.js";

import {
  prepareBuildingData,
  calculateBuildingStats,
} from "./buildingStats.js";

import {
  prepareRoadData,
  calculateRoadStats,
} from "./roadStats.js";

import { isValidScenario } from "./scenarios.js";

export function prepareScenarioData(terrain, buildings, roads) {
  if (
    !terrain ||
    !Array.isArray(buildings) ||
    !Array.isArray(roads)
  ) {
    return null;
  }

  return {
    terrain,
    buildingData: prepareBuildingData(buildings, terrain),
    roadData: prepareRoadData(roads, terrain),
  };
}

export function calculateScenarioStats(scenario, preparedData) {
  if (!isValidScenario(scenario) || !preparedData) {
    return null;
  }

  const {
    terrain,
    buildingData,
    roadData,
  } = preparedData;

  const waterElevation = scenario.waterElevation;

  if (
    waterElevation < terrain.minElevation ||
    waterElevation > terrain.maxElevation
  ) {
    return null;
  }

  const terrainStats = calculateFloodStats(
    terrain,
    waterElevation
  );

  const buildingStats = calculateBuildingStats(
    buildingData,
    waterElevation
  );

  const roadStats = calculateRoadStats(
    roadData,
    waterElevation
  );

  if (!terrainStats || !buildingStats || !roadStats) {
    return null;
  }

  return {
    id: scenario.id,
    name: scenario.name,
    waterElevation,
    createdAt: scenario.createdAt,
    terrain: terrainStats,
    buildings: buildingStats,
    roads: roadStats,
  };
}

export function compareScenarios(scenarios, preparedData) {
  if (!Array.isArray(scenarios) || !preparedData) {
    return [];
  }

  return scenarios
    .map((scenario) =>
      calculateScenarioStats(scenario, preparedData)
    )
    .filter((result) => result !== null)
    .sort((a, b) => a.waterElevation - b.waterElevation);
}

function difference(first, second) {
  if (
    !Number.isFinite(first) ||
    !Number.isFinite(second)
  ) {
    return null;
  }

  return second - first;
}

export function calculateScenarioDifference(baseline, target) {
  if (
    !baseline?.terrain ||
    !baseline?.buildings ||
    !baseline?.roads ||
    !target?.terrain ||
    !target?.buildings ||
    !target?.roads
  ) {
    return null;
  }

  return {
    baseline: baseline.name,
    target: target.name,

    waterElevation: difference(
      baseline.waterElevation,
      target.waterElevation
    ),

    terrain: {
      floodedArea: difference(
        baseline.terrain.floodedArea,
        target.terrain.floodedArea
      ),

      floodedPercentagePoints: difference(
        baseline.terrain.floodedPercentage,
        target.terrain.floodedPercentage
      ),

      maxDepth: difference(
        baseline.terrain.maxDepth,
        target.terrain.maxDepth
      ),

      averageDepth: difference(
        baseline.terrain.averageDepth,
        target.terrain.averageDepth
      ),

      waterVolume: difference(
        baseline.terrain.waterVolume,
        target.terrain.waterVolume
      ),
    },

    buildings: {
      exposedBuildings: difference(
        baseline.buildings.exposedBuildings,
        target.buildings.exposedBuildings
      ),

      partiallySubmerged: difference(
        baseline.buildings.partiallySubmerged,
        target.buildings.partiallySubmerged
      ),

      fullySubmerged: difference(
        baseline.buildings.fullySubmerged,
        target.buildings.fullySubmerged
      ),

      exposedPercentagePoints: difference(
        baseline.buildings.exposedPercentage,
        target.buildings.exposedPercentage
      ),

      maxFloodDepth: difference(
        baseline.buildings.maxFloodDepth,
        target.buildings.maxFloodDepth
      ),
    },

    roads: {
      floodedLength: difference(
        baseline.roads.floodedLength,
        target.roads.floodedLength
      ),

      dryLength: difference(
        baseline.roads.dryLength,
        target.roads.dryLength
      ),

      floodedPercentagePoints: difference(
        baseline.roads.floodedPercentage,
        target.roads.floodedPercentage
      ),

      maxFloodDepth: difference(
        baseline.roads.maxFloodDepth,
        target.roads.maxFloodDepth
      ),

      averageFloodDepth: difference(
        baseline.roads.averageFloodDepth,
        target.roads.averageFloodDepth
      ),
    },
  };
}