import { latLonToXZ } from "./coordinates.js";
import { getFloodDepth } from "./flood.js";

export function calculateFloodStats(terrain, waterElevation) {
  if (!terrain || !Number.isFinite(waterElevation)) {
    return null;
  }

  const {
    width,
    height,
    bounds,
    resolution,
    elevations,
  } = terrain;

  const centerLat = (bounds.north + bounds.south) / 2;
  const centerLon = (bounds.east + bounds.west) / 2;

  const [x1, z1] = latLonToXZ(centerLat, centerLon);

  const [x2, z2] = latLonToXZ(
    centerLat + resolution.latitude,
    centerLon + resolution.longitude
  );

  const cellWidth = Math.abs(x2 - x1);
  const cellHeight = Math.abs(z2 - z1);
  const cellArea = cellWidth * cellHeight;

  let validCells = 0;
  let floodedCells = 0;
  let dryCells = 0;
  let totalDepth = 0;
  let maxDepth = 0;
  let waterVolume = 0;

  for (let row = 0; row < height; row++) {
    for (let col = 0; col < width; col++) {
      const elevation = elevations[row][col];

      if (
        !Number.isFinite(elevation) ||
        elevation === terrain.noDataValue ||
        elevation === -32768
      ) {
        continue;
      }

      validCells++;

      const depth = getFloodDepth(
        elevation,
        waterElevation
      );

      if (depth > 0) {
        floodedCells++;
        totalDepth += depth;
        maxDepth = Math.max(maxDepth, depth);
        waterVolume += depth * cellArea;
      } else {
        dryCells++;
      }
    }
  }

  const totalArea = validCells * cellArea;
  const floodedArea = floodedCells * cellArea;
  const dryArea = dryCells * cellArea;

  return {
    validCells,
    floodedCells,
    dryCells,
    cellArea,
    totalArea,
    floodedArea,
    dryArea,
    floodedPercentage:
      validCells > 0
        ? (floodedCells / validCells) * 100
        : 0,
    maxDepth,
    averageDepth:
      floodedCells > 0
        ? totalDepth / floodedCells
        : 0,
    waterVolume,
  };
}