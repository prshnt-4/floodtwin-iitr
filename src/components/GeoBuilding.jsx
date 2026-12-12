import { useMemo, useState } from "react";
import * as THREE from "three";
import { latLonToXZ } from "../utils/coordinates";
import { getTerrainHeight } from "../utils/terrain";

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

function ringToPoints(ring) {
  return ring.map(([lon, lat]) => {
    const [x, z] = latLonToXZ(lat, lon);

    return new THREE.Vector2(x, -z);
  });
}

function createShape(polygon) {
  const shape = new THREE.Shape(
    ringToPoints(polygon[0])
  );

  polygon.slice(1).forEach((ring) => {
    const hole = new THREE.Path(
      ringToPoints(ring)
    );

    shape.holes.push(hole);
  });

  return shape;
}

function getPolygonElevation(polygon, terrain) {
  if (!terrain) return 0;

  const ring = polygon[0];

  const elevations = ring
    .map(([lon, lat]) =>
      getTerrainHeight(terrain, lon, lat)
    )
    .filter(Number.isFinite);

  if (elevations.length === 0) return 0;

  return (
    elevations.reduce((sum, value) => sum + value, 0) /
    elevations.length
  );
}

function GeoBuilding({
  feature,
  terrain,
  selected = false,
  onSelect,
}) {
  const [hovered, setHovered] = useState(false);

  const height = getBuildingHeight(feature.properties);

  const shapes = useMemo(() => {
    const geometry = feature.geometry;

    if (!geometry) return [];

    let polygons = [];

    if (geometry.type === "Polygon") {
      polygons = [geometry.coordinates];
    }

    if (geometry.type === "MultiPolygon") {
      polygons = geometry.coordinates;
    }

    return polygons.map((polygon) => ({
      shape: createShape(polygon),
      elevation: getPolygonElevation(polygon, terrain),
    }));
  }, [feature, terrain]);

  const extrudeSettings = useMemo(
    () => ({
      depth: height,
      bevelEnabled: false,
      steps: 1,
    }),
    [height]
  );

  const color = selected
    ? "#2563eb"
    : hovered
      ? "#f59e0b"
      : "#c4a484";

  if (shapes.length === 0) return null;

  return (
    <group
      onClick={(event) => {
        event.stopPropagation();
        onSelect?.(feature);
      }}
      onPointerOver={(event) => {
        event.stopPropagation();
        setHovered(true);
      }}
      onPointerOut={() => {
        setHovered(false);
      }}
    >
      {shapes.map(({ shape, elevation }, index) => (
        <mesh
          key={index}
          position={[0, elevation, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
        >
          <extrudeGeometry
            args={[shape, extrudeSettings]}
          />

          <meshStandardMaterial
            color={color}
            roughness={0.8}
          />
        </mesh>
      ))}
    </group>
  );
}

export default GeoBuilding;