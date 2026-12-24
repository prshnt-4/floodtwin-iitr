import fs from "node:fs";
import assert from "node:assert/strict";
import { performance } from "node:perf_hooks";

import { createScenario } from "../src/utils/scenarios.js";

import {
  prepareScenarioData,
  calculateScenarioStats,
  compareScenarios,
  calculateScenarioDifference,
} from "../src/utils/scenarioStats.js";

function loadJSON(filename) {
  return JSON.parse(
    fs.readFileSync(
      new URL(`../public/data/${filename}`, import.meta.url),
      "utf8"
    )
  );
}

const terrain = loadJSON("terrain.json");

const buildings = loadJSON("campus-buildings.geojson")
  .features.filter(
    (feature) =>
      feature.geometry &&
      ["Polygon", "MultiPolygon"].includes(
        feature.geometry.type
      )
  );

const roads = loadJSON("campus-roads.geojson")
  .features.filter(
    (feature) =>
      feature.geometry &&
      ["LineString", "MultiLineString"].includes(
        feature.geometry.type
      )
  );

console.log("\nFLOODTWIN SCENARIO COMPARISON VALIDATION");
console.log("=".repeat(70));

console.log("\nDATASET SUMMARY");

console.table({
  Buildings: buildings.length,
  Roads: roads.length,
  TerrainPoints: terrain.width * terrain.height,
  MinElevation: terrain.minElevation,
  MaxElevation: terrain.maxElevation,
});

assert.ok(buildings.length > 0);
assert.ok(roads.length > 0);
assert.ok(terrain.width > 0);
assert.ok(terrain.height > 0);

console.log("Dataset Loading: PASSED");

const preparationStart = performance.now();

const preparedData = prepareScenarioData(
  terrain,
  buildings,
  roads
);

const preparationTime =
  performance.now() - preparationStart;

assert.ok(preparedData);

assert.equal(
  preparedData.buildingData.length,
  buildings.length
);

assert.equal(
  preparedData.roadData.length,
  roads.length
);

console.log("Data Preparation: PASSED");

const elevations = [
  265,
  248,
  282,
  255,
  275,
  260,
  270,
];

const scenarios = elevations.map((elevation) =>
  createScenario(
    `Scenario ${elevation}m`,
    elevation
  )
);

const comparisonStart = performance.now();

const results = compareScenarios(
  scenarios,
  preparedData
);

const comparisonTime =
  performance.now() - comparisonStart;

assert.equal(results.length, elevations.length);

console.log("Scenario Calculation: PASSED");

console.log("\nSCENARIO COMPARISON RESULTS");

console.table(
  results.map((result) => ({
    Elevation: result.waterElevation,
    TerrainFlooded:
      result.terrain.floodedPercentage.toFixed(2) + "%",
    FloodedAreaKm2:
      (result.terrain.floodedArea / 1e6).toFixed(3),
    ExposedBuildings:
      result.buildings.exposedBuildings,
    FullySubmerged:
      result.buildings.fullySubmerged,
    FloodedRoadKm:
      (result.roads.floodedLength / 1000).toFixed(3),
    RoadFlooded:
      result.roads.floodedPercentage === null
        ? "N/A"
        : result.roads.floodedPercentage.toFixed(2) + "%",
    MaxTerrainDepth:
      result.terrain.maxDepth.toFixed(2),
  }))
);

assert.deepEqual(
  results.map((result) => result.waterElevation),
  [...elevations].sort((a, b) => a - b)
);

console.log("Scenario Sorting: PASSED");

for (let i = 1; i < results.length; i++) {
  const previous = results[i - 1];
  const current = results[i];

  assert.ok(
    current.terrain.floodedPercentage >=
      previous.terrain.floodedPercentage
  );

  assert.ok(
    current.buildings.exposedBuildings >=
      previous.buildings.exposedBuildings
  );

  assert.ok(
    current.roads.floodedLength >=
      previous.roads.floodedLength - 1e-6
  );
}

console.log("Terrain Monotonicity: PASSED");
console.log("Building Monotonicity: PASSED");
console.log("Road Monotonicity: PASSED");

for (const result of results) {
  const terrainStats = result.terrain;
  const buildingStats = result.buildings;
  const roadStats = result.roads;

  assert.equal(
    terrainStats.dryCells + terrainStats.floodedCells,
    terrainStats.validCells
  );

  assert.equal(
    buildingStats.dryBuildings +
      buildingStats.partiallySubmerged +
      buildingStats.fullySubmerged,
    buildingStats.validBuildings
  );

  assert.equal(
    buildingStats.validBuildings +
      buildingStats.unknownBuildings,
    buildingStats.totalBuildings
  );

  assert.ok(
    Math.abs(
      roadStats.dryLength +
        roadStats.floodedLength -
        roadStats.assessedLength
    ) < 1e-6
  );

  assert.ok(
    Math.abs(
      roadStats.assessedLength +
        roadStats.unknownLength -
        roadStats.totalLength
    ) < 1e-6
  );
}

console.log("Terrain Conservation: PASSED");
console.log("Building Conservation: PASSED");
console.log("Road Length Conservation: PASSED");

const expectedRoadPercentages = {
  248: 0,
  255: 4.6,
  260: 24.1,
  265: 49.19,
  270: 74.62,
  275: 96.26,
  282: 100,
};

for (const result of results) {
  const expected =
    expectedRoadPercentages[result.waterElevation];

  assert.ok(
    Number.isFinite(result.roads.floodedPercentage)
  );

  assert.ok(
    Math.abs(
      result.roads.floodedPercentage - expected
    ) <= 0.02,
    `Road regression failed at ${result.waterElevation}m`
  );
}

console.log("Road Analytics Regression: PASSED");

const baseline = results.find(
  (result) => result.waterElevation === 255
);

const target = results.find(
  (result) => result.waterElevation === 265
);

const difference = calculateScenarioDifference(
  baseline,
  target
);

assert.ok(difference);

assert.equal(difference.waterElevation, 10);

assert.equal(
  difference.buildings.exposedBuildings,
  target.buildings.exposedBuildings -
    baseline.buildings.exposedBuildings
);

assert.ok(
  Math.abs(
    difference.roads.floodedPercentagePoints -
      44.59
  ) <= 0.02
);

console.log("Scenario Difference: PASSED");

assert.equal(
  calculateScenarioStats(null, preparedData),
  null
);

assert.equal(
  calculateScenarioStats(
    createScenario("Invalid Low", terrain.minElevation - 10),
    preparedData
  ),
  null
);

assert.equal(
  calculateScenarioStats(
    createScenario("Invalid High", terrain.maxElevation + 10),
    preparedData
  ),
  null
);

assert.equal(
  prepareScenarioData(null, buildings, roads),
  null
);

assert.deepEqual(
  compareScenarios([], preparedData),
  []
);

assert.deepEqual(
  compareScenarios(scenarios, null),
  []
);

assert.equal(
  calculateScenarioDifference(null, target),
  null
);

console.log("Invalid Scenario Handling: PASSED");
console.log("Elevation Range Validation: PASSED");
console.log("Missing Data Handling: PASSED");

console.log("\nSCENARIO DIFFERENCE: 255m vs 265m");

console.log(
  JSON.stringify(difference, null, 2)
);

console.log("\nPERFORMANCE SUMMARY");

console.table({
  PreparationMs: preparationTime.toFixed(2),
  ComparisonMs: comparisonTime.toFixed(2),
  AverageScenarioMs:
    (comparisonTime / results.length).toFixed(2),
  TotalMs:
    (preparationTime + comparisonTime).toFixed(2),
});

console.log("\n" + "=".repeat(70));
console.log("ALL SCENARIO COMPARISON TESTS PASSED");
console.log("=".repeat(70));