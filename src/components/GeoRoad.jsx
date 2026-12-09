import { useMemo } from "react";
import { Line } from "@react-three/drei";
import { latLonToXZ } from "../utils/coordinates";

function GeoRoad({ feature }) {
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
      line.map(([lon, lat]) => {
        const [x, z] = latLonToXZ(lat, lon);

        return [x, 0.15, z];
      })
    );
  }, [feature]);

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