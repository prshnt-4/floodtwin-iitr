const EARTH_RADIUS = 6371000;

// Local reference point near IIT Roorkee campus
export const ORIGIN = {
  lat: 29.8665,
  lon: 77.8975,
};

const toRadians = (degrees) => {
  return degrees * (Math.PI / 180);
};

export function latLonToXZ(lat, lon) {
  const deltaLat = toRadians(lat - ORIGIN.lat);
  const deltaLon = toRadians(lon - ORIGIN.lon);

  const x =
    EARTH_RADIUS *
    deltaLon *
    Math.cos(toRadians(ORIGIN.lat));

  const z = -EARTH_RADIUS * deltaLat;

  return [x, z];
}