import { useMemo, useState } from "react";
import * as THREE from "three";
import { latLonToXZ } from "../utils/coordinates.js";
import {
  getBuildingHeight,
  getBuildingPolygons,
  getPolygonTerrainHeight,
  getBuildingBaseElevation,
} from "../utils/buildings.js";
import {
  calculateBuildingFlood,
} from "../utils/buildingFlood.js";

export { getBuildingHeight } from "../utils/buildings.js";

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
  terrain,
  waterElevation,
  visualizationMode = "elevation",
  selected = false,
  onSelect,
}) {
  const [hovered, setHovered] = useState(false);

  const height = getBuildingHeight(feature.properties);

  const groundElevation = useMemo(
    () => getBuildingBaseElevation(feature, terrain),
    [feature, terrain]
  );

  const flood = useMemo(
    () =>
      calculateBuildingFlood(
        groundElevation,
        height,
        waterElevation
      ),
    [groundElevation, height, waterElevation]
  );

  const shapes = useMemo(() => {
    const polygons = getBuildingPolygons(feature);

    return polygons.map((polygon) => ({
      shape: createShape(polygon),
      elevation: getPolygonTerrainHeight(
        polygon,
        terrain
      ),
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

  let color = "#c4a484";

  if (visualizationMode === "flood") {
    color = flood?.color ?? "#94a3b8";
  }

  if (hovered) {
    color = "#f59e0b";
  }

  if (selected) {
    color = "#facc15";
  }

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