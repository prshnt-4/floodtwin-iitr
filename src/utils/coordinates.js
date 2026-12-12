const EARTH_RADIUS = 6371000;

export const ORIGIN = {
  lat: 29.8665,
  lon: 77.8975,
};

const toRadians = (degrees) => {
  return degrees * (Math.PI / 180);
};

const toDegrees = (radians) => {
  return radians * (180 / Math.PI);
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

export function xzToLatLon(x, z) {
  const lat =
    ORIGIN.lat +
    toDegrees(-z / EARTH_RADIUS);

  const lon =
    ORIGIN.lon +
    toDegrees(
      x /
        (EARTH_RADIUS *
          Math.cos(toRadians(ORIGIN.lat)))
    );

  return { lat, lon };
}