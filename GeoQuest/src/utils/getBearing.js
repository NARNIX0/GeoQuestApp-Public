// returns compass bearing in degrees (0–360) from point 1 to point 2
export default function getBearing(lat1, lon1, lat2, lon2) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const toDeg = (rad) => (rad * 180) / Math.PI;

  const dLon = toRad(lon2 - lon1);
  const rLat1 = toRad(lat1);
  const rLat2 = toRad(lat2);

  const x = Math.sin(dLon) * Math.cos(rLat2);
  const y =
    Math.cos(rLat1) * Math.sin(rLat2) -
    Math.sin(rLat1) * Math.cos(rLat2) * Math.cos(dLon);

  const bearing = (toDeg(Math.atan2(x, y)) + 360) % 360;  // +360 divided 360 keeps the result positive
  return bearing;
}

// maps a raw bearing to a readable direction label
export function bearingToLabel(bearing) {
  if (bearing >= 337.5 || bearing < 22.5) return 'North';
  if (bearing < 67.5) return 'North-East';
  if (bearing < 112.5) return 'East';
  if (bearing < 157.5) return 'South-East';
  if (bearing < 202.5) return 'South';
  if (bearing < 247.5) return 'South-West';
  if (bearing < 292.5) return 'West';
  return 'North-West';
}
