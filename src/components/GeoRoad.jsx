import { useMemo } from "react";
import { Line } from "@react-three/drei";
import { latLonToXZ } from "../utils/coordinates";
import { getTerrainHeight } from "../utils/terrain";

function createRoadPoints(coordinates, terrain) {
  const points = [];

  function addPoint(lon, lat) {
    const [x, z] = latLonToXZ(lat, lon);

    const elevation = terrain
      ? getTerrainHeight(terrain, lon, lat)
      : 0;

    points.push([x, (elevation ?? 0) + 0.3, z]);
  }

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

      addPoint(lon, lat);
    }
  }

  if (coordinates.length > 0) {
    const [lon, lat] = coordinates[coordinates.length - 1];

    addPoint(lon, lat);
  }

  return points;
}

function GeoRoad({ feature, terrain }) {
  const highway = feature.properties?.highway;

  const lines = useMemo(() => {
    const geometry = feature.geometry;

    if (!geometry) return [];

    let coordinates = [];

    if (geometry.type === "LineString") {
      coordinates = [geometry.coordinates];
    } else if (geometry.type === "MultiLineString") {
      coordinates = geometry.coordinates;
    }

    return coordinates.map((line) =>
      createRoadPoints(line, terrain)
    );
  }, [feature, terrain]);

  const isPath = [
    "footway",
    "path",
    "cycleway",
    "steps",
    "pedestrian",
  ].includes(highway);

  const color = isPath ? "#b5a58a" : "#555b62";

  const lineWidth = isPath ? 1 : 3;

  return (
    <group>
      {lines.map((points, index) =>
        points.length > 1 ? (
          <Line
            key={index}
            points={points}
            color={color}
            lineWidth={lineWidth}
          />
        ) : null
      )}
    </group>
  );
}

export default GeoRoad;
