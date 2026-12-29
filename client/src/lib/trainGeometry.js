import * as THREE from 'three';

// India centre for coordinate projection
const LON_CENTER = 82.5;
const LAT_CENTER = 22.5;
const SCALE      = 2.2;

export function lonLatToXZ(lon, lat) {
  const x =  (lon - LON_CENTER) * SCALE;
  const z = -(lat - LAT_CENTER) * SCALE;
  return [x, z];
}

export function buildRouteCurve(coordinates) {
  if (!coordinates?.length) return null;
  const points = coordinates.map(([lon, lat]) => {
    const [x, z] = lonLatToXZ(lon, lat);
    return new THREE.Vector3(x, 0, z);
  });
  return new THREE.CatmullRomCurve3(points, false, 'catmullrom', 0.3);
}

export function buildRouteGeometry(curve, segments = 800) {
  if (!curve) return null;
  return new THREE.TubeGeometry(curve, segments, 0.015, 6, false);
}

export function getTrainTransform(curve, t) {
  if (!curve) return null;
  const clampedT   = Math.max(0, Math.min(1, t));
  const position   = curve.getPoint(clampedT);
  const tangent    = curve.getTangent(clampedT);
  const quaternion = new THREE.Quaternion();
  quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), tangent.normalize());
  return { position, quaternion };
}

export function distanceToT(distanceKm, totalKm) {
  if (!totalKm || totalKm <= 0) return 0;
  return Math.min(distanceKm / totalKm, 1);
}
