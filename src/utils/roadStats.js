import {
  prepareRoadSegments,
  calculateRoadFlood,
} from "./roadFlood.js";

export function prepareRoadData(roads, terrain) {
  if (!terrain || !Array.isArray(roads)) {
    return [];
  }

  return roads.map((feature) => ({
    feature,
    segments: prepareRoadSegments(feature, terrain, 5),
  }));
}

export function calculateRoadStats(roadData, waterElevation) {
  if (
    !Array.isArray(roadData) ||
    !Number.isFinite(waterElevation)
  ) {
    return null;
  }

  const stats = {
    totalRoads: roadData.length,
    totalSegments: 0,
    totalLength: 0,
    assessedLength: 0,
    dryLength: 0,
    floodedLength: 0,
    unknownLength: 0,
    floodedPercentage: null,
    coveragePercentage: null,
    maxFloodDepth: 0,
    averageFloodDepth: 0,
    severity: {
      Dry: 0,
      Shallow: 0,
      Moderate: 0,
      Deep: 0,
      "Very Deep": 0,
      Unknown: 0,
    },
  };

  let weightedDepth = 0;

  for (const road of roadData) {
    const flood = calculateRoadFlood(
      road.segments,
      waterElevation
    );

    if (!flood) continue;

    stats.totalSegments += flood.segments.length;
    stats.totalLength += flood.totalLength;
    stats.assessedLength += flood.assessedLength;
    stats.dryLength += flood.dryLength;
    stats.floodedLength += flood.floodedLength;
    stats.unknownLength += flood.unknownLength;

    stats.maxFloodDepth = Math.max(
      stats.maxFloodDepth,
      flood.maxDepth
    );

    weightedDepth +=
      flood.averageDepth * flood.floodedLength;

    for (const segment of flood.segments) {
      if (segment.status in stats.severity) {
        stats.severity[segment.status] += segment.length;
      }
    }
  }

  if (stats.assessedLength > 0) {
    stats.floodedPercentage =
      (stats.floodedLength / stats.assessedLength) * 100;
  }

  if (stats.totalLength > 0) {
    stats.coveragePercentage =
      (stats.assessedLength / stats.totalLength) * 100;
  }

  if (stats.floodedLength > 0) {
    stats.averageFloodDepth =
      weightedDepth / stats.floodedLength;
  }

  return stats;
}