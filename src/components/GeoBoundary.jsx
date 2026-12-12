import { useMemo } from "react";
import { Line } from "@react-three/drei";
import { latLonToXZ } from "../utils/coordinates";
import { getTerrainHeight } from "../utils/terrain";

function GeoBoundary({ feature, terrain }) {
  const lines = useMemo(() => {
    const geometry = feature.geometry;

    if (!geometry) return [];

    let polygons = [];

    if (geometry.type === "Polygon") {
      polygons = [geometry.coordinates];
    } else if (geometry.type === "MultiPolygon") {
      polygons = geometry.coordinates;
    }

    return polygons.map((polygon) => {
      const ring = polygon[0];
      const points = [];

      for (let i = 0; i < ring.length - 1; i++) {
        const [lon1, lat1] = ring[i];
        const [lon2, lat2] = ring[i + 1];

        const [x1, z1] = latLonToXZ(lat1, lon1);
        const [x2, z2] = latLonToXZ(lat2, lon2);

        const distance = Math.hypot(x2 - x1, z2 - z1);

        const steps = Math.max(1, Math.ceil(distance / 5));

        for (let j = 0; j <= steps; j++) {
          const t = j / steps;

          const lon = lon1 + (lon2 - lon1) * t;
          const lat = lat1 + (lat2 - lat1) * t;

          const [x, z] = latLonToXZ(lat, lon);

          const elevation = terrain
            ? getTerrainHeight(terrain, lon, lat)
            : 0;

          points.push([x, (elevation ?? 0) + 1.2, z]);
        }
      }

      return points;
    });
  }, [feature, terrain]);

  return (
    <group>
      {lines.map((points, index) =>
        points.length > 1 ? (
          <Line
            key={index}
            points={points}
            color="#15803d"
            lineWidth={3}
          />
        ) : null
      )}
    </group>
  );
}

export default GeoBoundary;