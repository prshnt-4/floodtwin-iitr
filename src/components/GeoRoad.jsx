import { useMemo } from "react";
import { Line } from "@react-three/drei";
import { latLonToXZ } from "../utils/coordinates";
import { getTerrainHeight } from "../utils/terrain";

import {
  getRoadLines,
  prepareRoadSegments,
  calculateRoadFlood,
} from "../utils/roadFlood";

function createRoadPoint(coordinates, terrain) {
  const [lon, lat] = coordinates;

  const [x, z] = latLonToXZ(lat, lon);

  const elevation = terrain
    ? getTerrainHeight(terrain, lon, lat)
    : 0;

  return [x, (elevation ?? 0) + 0.3, z];
}

function createRoadPoints(coordinates, terrain) {
  const points = [];

  for (let i = 0; i < coordinates.length - 1; i++) {
    const [lon1, lat1] = coordinates[i];
    const [lon2, lat2] = coordinates[i + 1];

    const [x1, z1] = latLonToXZ(lat1, lon1);
    const [x2, z2] = latLonToXZ(lat2, lon2);

    const distance = Math.hypot(x2 - x1, z2 - z1);

    const segments = Math.max(
      1,
      Math.ceil(distance / 5)
    );

    for (let j = 0; j < segments; j++) {
      const t = j / segments;

      const lon = lon1 + (lon2 - lon1) * t;
      const lat = lat1 + (lat2 - lat1) * t;

      points.push(
        createRoadPoint([lon, lat], terrain)
      );
    }
  }

  if (coordinates.length > 0) {
    points.push(
      createRoadPoint(
        coordinates[coordinates.length - 1],
        terrain
      )
    );
  }

  return points;
}

function GeoRoad({
  feature,
  terrain,
  waterElevation,
  visualizationMode = "elevation",
  selected = false,
  onSelect,
}) {
  const highway = feature.properties?.highway;

  const isPath = [
    "footway",
    "path",
    "cycleway",
    "steps",
    "pedestrian",
  ].includes(highway);

  const defaultColor = isPath
    ? "#b5a58a"
    : "#555b62";

  const lineWidth = isPath ? 1 : 3;

  const lines = useMemo(() => {
    return getRoadLines(feature).map((line) =>
      createRoadPoints(line, terrain)
    );
  }, [feature, terrain]);

  const preparedSegments = useMemo(() => {
    return prepareRoadSegments(
      feature,
      terrain,
      5
    ).map((segment) => ({
      ...segment,
      startPoint: createRoadPoint(
        segment.start,
        terrain
      ),
      endPoint: createRoadPoint(
        segment.end,
        terrain
      ),
    }));
  }, [feature, terrain]);

  const floodGroups = useMemo(() => {
    if (
      visualizationMode !== "flood" ||
      !terrain
    ) {
      return [];
    }

    const assessment = calculateRoadFlood(
      preparedSegments,
      waterElevation
    );

    if (!assessment) return [];

    const groups = new Map();

    for (const segment of assessment.segments) {
      if (!groups.has(segment.color)) {
        groups.set(segment.color, []);
      }

      groups.get(segment.color).push(
        segment.startPoint,
        segment.endPoint
      );
    }

    return Array.from(
      groups,
      ([color, points]) => ({
        color,
        points,
      })
    );
  }, [
    preparedSegments,
    terrain,
    waterElevation,
    visualizationMode,
  ]);

  const showFlood =
    visualizationMode === "flood" &&
    floodGroups.length > 0;

  return (
  <group
    onClick={(event) => {
      event.stopPropagation();

      if (event.delta > 5) return;

      onSelect?.(feature);
    }}
  >
    {showFlood
      ? floodGroups.map(({ color, points }) => (
          <Line
            key={color}
            points={points}
            segments
            color={selected ? "#fde047" : color}
            lineWidth={selected ? 6 : lineWidth + 1}
          />
        ))
      : lines.map((points, index) =>
          points.length > 1 ? (
            <Line
              key={index}
              points={points}
              color={selected ? "#fde047" : defaultColor}
              lineWidth={selected ? 6 : lineWidth}
            />
          ) : null
        )}
  </group>
);
}

export default GeoRoad;