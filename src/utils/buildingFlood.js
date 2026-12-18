import {
  getFloodDepth,
  getFloodSeverity,
  getFloodColor,
} from "./flood.js";

export function calculateBuildingFlood(
  groundElevation,
  buildingHeight,
  waterElevation
) {
  if (
    !Number.isFinite(groundElevation) ||
    !Number.isFinite(buildingHeight) ||
    !Number.isFinite(waterElevation) ||
    buildingHeight <= 0
  ) {
    return null;
  }

  const floodDepth = getFloodDepth(
    groundElevation,
    waterElevation
  );

  const submergedHeight = Math.min(
    floodDepth,
    buildingHeight
  );

  const submergedPercentage =
    (submergedHeight / buildingHeight) * 100;

  const remainingHeight = Math.max(
    0,
    buildingHeight - floodDepth
  );

  let status = "Dry";

  if (floodDepth >= buildingHeight) {
    status = "Fully Submerged";
  } else if (floodDepth > 0) {
    status = "Partially Submerged";
  }

  return {
    groundElevation,
    buildingHeight,
    waterElevation,
    floodDepth,
    submergedHeight,
    submergedPercentage,
    remainingHeight,
    flooded: floodDepth > 0,
    severity: getFloodSeverity(floodDepth),
    color: getFloodColor(floodDepth),
    status,
  };
}