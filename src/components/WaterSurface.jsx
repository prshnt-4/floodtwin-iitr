import { useMemo } from "react";
import * as THREE from "three";
import { latLonToXZ } from "../utils/coordinates";
import { getWaterSurfaceHeight } from "../utils/flood";

function WaterSurface({ terrain, waterElevation }) {
  const surface = useMemo(() => {
    if (!terrain) return null;

    const { bounds, resolution } = terrain;

    const [west, north] = latLonToXZ(
      bounds.north - resolution.latitude / 2,
      bounds.west + resolution.longitude / 2
    );

    const [east, south] = latLonToXZ(
      bounds.south + resolution.latitude / 2,
      bounds.east - resolution.longitude / 2
    );

    return {
      width: Math.abs(east - west),
      depth: Math.abs(south - north),
      centerX: (west + east) / 2,
      centerZ: (north + south) / 2,
    };
  }, [terrain]);

  if (!surface || !terrain) return null;

  const waterY = getWaterSurfaceHeight(
    terrain,
    waterElevation
  );

  if (
    waterY === null ||
    waterElevation <= terrain.minElevation
  ) {
    return null;
  }

  return (
    <mesh
      position={[
        surface.centerX,
        waterY,
        surface.centerZ,
      ]}
      rotation={[-Math.PI / 2, 0, 0]}
      raycast={() => null}
      renderOrder={2}
    >
      <planeGeometry
        args={[surface.width, surface.depth]}
      />

      <meshBasicMaterial
        color="#0284c7"
        transparent
        opacity={0.55}
        depthWrite={false}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
}

export default WaterSurface;
