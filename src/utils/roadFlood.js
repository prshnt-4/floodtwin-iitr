import { latLonToXZ } from "./coordinates.js";
import { getElevation } from "./terrain.js";
import { getFloodDepth } from "./flood.js";

export function getRoadLines(feature) {
  const geometry = feature?.geometry;

  if (!geometry) return [];

  if (geometry.type === "LineString") {
    return [geometry.coordinates];
  }

  if (geometry.type === "MultiLineString") {
    return geometry.coordinates;
  }

  return [];
}

export function getSegmentLength(start, end) {
  const [x1, z1] = latLonToXZ(start[1], start[0]);
  const [x2, z2] = latLonToXZ(end[1], end[0]);

  return Math.hypot(x2 - x1, z2 - z1);
}

export function getRoadLength(feature) {
  let length = 0;

  for (const line of getRoadLines(feature)) {
    for (let i = 1; i < line.length; i++) {
      length += getSegmentLength(line[i - 1], line[i]);
    }
  }

  return length;
}

export function getRoadFloodClassification(depth) {
  if (!Number.isFinite(depth)) {
    return {
      status: "Unknown",
      color: "#94a3b8",
    };
  }

  if (depth <= 0) {
    return {
      status: "Dry",
      color: "#22c55e",
    };
  }

  if (depth <= 0.15) {
    return {
      status: "Shallow",
      color: "#eab308",
    };
  }

  if (depth <= 0.30) {
    return {
      status: "Moderate",
      color: "#f97316",
    };
  }

  if (depth <= 0.60) {
    return {
      status: "Deep",
      color: "#dc2626",
    };
  }

  return {
    status: "Very Deep",
    color: "#7c3aed",
  };
}

export function prepareRoadSegments(
  feature,
  terrain,
  spacing = 5
) {
  if (
    !terrain ||
    !Number.isFinite(spacing) ||
    spacing <= 0
  ) {
    return [];
  }

  const segments = [];

  for (const line of getRoadLines(feature)) {
    for (let i = 1; i < line.length; i++) {
      const start = line[i - 1];
      const end = line[i];

      const length = getSegmentLength(start, end);

      if (!Number.isFinite(length) || length <= 0) {
        continue;
      }

      const divisions = Math.ceil(length / spacing);

      for (let j = 0; j < divisions; j++) {
        const t1 = j / divisions;
        const t2 = (j + 1) / divisions;
        const tm = (t1 + t2) / 2;

        const interpolate = (t) => [
          start[0] + (end[0] - start[0]) * t,
          start[1] + (end[1] - start[1]) * t,
        ];

        const segmentStart = interpolate(t1);
        const segmentEnd = interpolate(t2);
        const midpoint = interpolate(tm);

        const elevation = getElevation(
          terrain,
          midpoint[0],
          midpoint[1]
        );

        segments.push({
          start: segmentStart,
          end: segmentEnd,
          length: length / divisions,
          elevation,
        });
      }
    }
  }

  return segments;
}

export function calculateRoadFlood(
  segments,
  waterElevation
) {
  if (
    !Array.isArray(segments) ||
    !Number.isFinite(waterElevation)
  ) {
    return null;
  }

  let totalLength = 0;
  let dryLength = 0;
  let floodedLength = 0;
  let unknownLength = 0;
  let maxDepth = 0;
  let weightedDepth = 0;

  const assessedSegments = segments.map((segment) => {
    totalLength += segment.length;

    const depth = getFloodDepth(
      segment.elevation,
      waterElevation
    );

    const classification =
      getRoadFloodClassification(depth);

    if (!Number.isFinite(depth)) {
      unknownLength += segment.length;
    } else if (depth > 0) {
      floodedLength += segment.length;
      weightedDepth += depth * segment.length;
      maxDepth = Math.max(maxDepth, depth);
    } else {
      dryLength += segment.length;
    }

    return {
      ...segment,
      floodDepth: depth,
      ...classification,
    };
  });

  const assessedLength = dryLength + floodedLength;

  return {
    totalLength,
    assessedLength,
    dryLength,
    floodedLength,
    unknownLength,
    maxDepth,
    averageDepth:
      floodedLength > 0
        ? weightedDepth / floodedLength
        : 0,
    floodedPercentage:
      assessedLength > 0
        ? (floodedLength / assessedLength) * 100
        : null,
    segments: assessedSegments,
  };
}