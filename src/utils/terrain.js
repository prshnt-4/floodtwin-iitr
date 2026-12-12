export async function loadTerrain() {
  const response = await fetch(
    `${import.meta.env.BASE_URL}data/terrain.json`
  );

  if (!response.ok) {
    throw new Error("Failed to load terrain data");
  }

  return response.json();
}

export function getElevation(terrain, longitude, latitude) {
  if (!terrain) return null;

  const {
    bounds,
    resolution,
    width,
    height,
    elevations,
  } = terrain;

  if (
    longitude < bounds.west ||
    longitude > bounds.east ||
    latitude < bounds.south ||
    latitude > bounds.north
  ) {
    return null;
  }

  const col = Math.max(
    0,
    Math.min(
      width - 1,
      (longitude - bounds.west) / resolution.longitude - 0.5
    )
  );

  const row = Math.max(
    0,
    Math.min(
      height - 1,
      (bounds.north - latitude) / resolution.latitude - 0.5
    )
  );

  const x0 = Math.floor(col);
  const y0 = Math.floor(row);

  const x1 = Math.min(x0 + 1, width - 1);
  const y1 = Math.min(y0 + 1, height - 1);

  const dx = col - x0;
  const dy = row - y0;

  const e00 = elevations[y0][x0];
  const e10 = elevations[y0][x1];
  const e01 = elevations[y1][x0];
  const e11 = elevations[y1][x1];

  return (
    e00 * (1 - dx) * (1 - dy) +
    e10 * dx * (1 - dy) +
    e01 * (1 - dx) * dy +
    e11 * dx * dy
  );
}

export function getTerrainHeight(terrain, longitude, latitude) {
  const elevation = getElevation(
    terrain,
    longitude,
    latitude
  );

  if (elevation === null) return null;

  return elevation - terrain.referenceElevation;
}
