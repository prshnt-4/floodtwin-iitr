import { useMemo, useState } from "react";
import * as THREE from "three";
import { latLonToXZ } from "../utils/coordinates";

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

function GeoBuilding({
  feature,
  selected = false,
  onSelect,
}) {
  const [hovered, setHovered] = useState(false);

  const height = getBuildingHeight(feature.properties);

  const shapes = useMemo(() => {
    const geometry = feature.geometry;

    if (!geometry) return [];

    if (geometry.type === "Polygon") {
      return [createShape(geometry.coordinates)];
    }

    if (geometry.type === "MultiPolygon") {
      return geometry.coordinates.map(createShape);
    }

    return [];
  }, [feature]);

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
      {shapes.map((shape, index) => (
        <mesh
          key={index}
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