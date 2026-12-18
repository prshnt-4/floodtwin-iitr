import { useMemo, useEffect } from "react";
import * as THREE from "three";
import { latLonToXZ } from "../utils/coordinates.js";
import {
  getFloodDepth,
  getFloodColor,
} from "../utils/flood.js";

function getElevationColor(elevation, min, max) {
  const t = THREE.MathUtils.clamp(
    (elevation - min) / (max - min || 1),
    0,
    1
  );

  const colors = [
    new THREE.Color("#2563eb"),
    new THREE.Color("#22c55e"),
    new THREE.Color("#eab308"),
    new THREE.Color("#f97316"),
    new THREE.Color("#dc2626"),
  ];

  const scaled = t * (colors.length - 1);

  const index = Math.min(
    Math.floor(scaled),
    colors.length - 2
  );

  return colors[index]
    .clone()
    .lerp(colors[index + 1], scaled - index);
}

function Terrain({
  terrain,
  onTerrainClick,
  waterElevation,
  visualizationMode = "elevation",
}) {
  const geometry = useMemo(() => {
    if (!terrain) return null;

    const {
      width,
      height,
      bounds,
      resolution,
      elevations,
      referenceElevation,
    } = terrain;

    const vertices = [];
    const indices = [];

    for (let row = 0; row < height; row++) {
      for (let col = 0; col < width; col++) {
        const latitude =
          bounds.north -
          (row + 0.5) * resolution.latitude;

        const longitude =
          bounds.west +
          (col + 0.5) * resolution.longitude;

        const [x, z] = latLonToXZ(
          latitude,
          longitude
        );

        const elevation = elevations[row][col];

        const y = elevation - referenceElevation;

        vertices.push(x, y, z);
      }
    }

    for (let row = 0; row < height - 1; row++) {
      for (let col = 0; col < width - 1; col++) {
        const a = row * width + col;
        const b = a + 1;
        const c = a + width;
        const d = c + 1;

        indices.push(a, c, b);
        indices.push(b, c, d);
      }
    }

    const meshGeometry = new THREE.BufferGeometry();

    meshGeometry.setAttribute(
      "position",
      new THREE.Float32BufferAttribute(vertices, 3)
    );

    meshGeometry.setAttribute(
      "color",
      new THREE.Float32BufferAttribute(
        new Float32Array(width * height * 3),
        3
      )
    );

    meshGeometry.setIndex(indices);
    meshGeometry.computeVertexNormals();

    return meshGeometry;
  }, [terrain]);

  useEffect(() => {
    if (!geometry || !terrain) return;

    const {
      width,
      height,
      elevations,
      minElevation,
      maxElevation,
    } = terrain;

    const colorAttribute =
      geometry.getAttribute("color");

    for (let row = 0; row < height; row++) {
      for (let col = 0; col < width; col++) {
        const elevation = elevations[row][col];

        let color;

        if (visualizationMode === "flood") {
          const depth = getFloodDepth(
            elevation,
            waterElevation
          );

          color = new THREE.Color(
            getFloodColor(depth)
          );
        } else {
          color = getElevationColor(
            elevation,
            minElevation,
            maxElevation
          );
        }

        const index = row * width + col;

        colorAttribute.setXYZ(
          index,
          color.r,
          color.g,
          color.b
        );
      }
    }

    colorAttribute.needsUpdate = true;
  }, [geometry, terrain, waterElevation, visualizationMode]);

  useEffect(() => {
    return () => geometry?.dispose();
  }, [geometry]);

  if (!geometry) return null;

  return (
    <mesh
      geometry={geometry}
      onClick={(event) => {
        if (event.delta > 5) return;

        event.stopPropagation();

        const { x, y, z } = event.point;

        onTerrainClick?.({ x, y, z });
      }}
    >
      <meshBasicMaterial
        vertexColors={true}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
}

export default Terrain;