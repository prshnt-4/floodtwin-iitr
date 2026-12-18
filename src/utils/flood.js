export function getFloodDepth(groundElevation, waterElevation) {
  if (
    !Number.isFinite(groundElevation) ||
    !Number.isFinite(waterElevation)
  ) {
    return null;
  }

  return Math.max(0, waterElevation - groundElevation);
}

export function isFlooded(groundElevation, waterElevation) {
  const depth = getFloodDepth(
    groundElevation,
    waterElevation
  );

  if (depth === null) return null;

  return depth > 0;
}

export function getWaterSurfaceHeight(terrain, waterElevation) {
  if (
    !terrain ||
    !Number.isFinite(terrain.referenceElevation) ||
    !Number.isFinite(waterElevation)
  ) {
    return null;
  }

  return waterElevation - terrain.referenceElevation;
}

export function getFloodSeverity(depth) {
  if (!Number.isFinite(depth) || depth < 0) {
    return "Unknown";
  }

  if (depth === 0) return "Dry";
  if (depth <= 0.3) return "Low";
  if (depth <= 1) return "Moderate";
  if (depth <= 2) return "High";

  return "Severe";
}

export function getFloodColor(depth) {
  const severity = getFloodSeverity(depth);

  const colors = {
    Dry: "#22c55e",
    Low: "#38bdf8",
    Moderate: "#2563eb",
    High: "#7c3aed",
    Severe: "#dc2626",
    Unknown: "#94a3b8",
  };

  return colors[severity];
}