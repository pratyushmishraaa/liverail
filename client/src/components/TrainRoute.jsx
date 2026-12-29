import { useMemo } from 'react';
import * as THREE from 'three';
import { buildRouteCurve } from '../lib/trainGeometry.js';

/*
  Route rendered as a bright Line (not a thick tube) so it looks like
  a route on a map, not a 3D pipe. A subtle wider glow line sits behind it.
*/

function buildLineGeo(coordinates) {
  if (!coordinates?.length) return null;
  const pts = coordinates.map(([lon, lat]) => {
    // reuse the same projection as trainGeometry
    const LON_CENTER = 82.5, LAT_CENTER = 22.5, SCALE = 2.2;
    const x =  (lon - LON_CENTER) * SCALE;
    const z = -(lat - LAT_CENTER) * SCALE;
    return new THREE.Vector3(x, 0.03, z);
  });
  const geo = new THREE.BufferGeometry().setFromPoints(pts);
  return geo;
}

export function TrainRoute({ coordinates }) {
  const lineGeo = useMemo(() => buildLineGeo(coordinates), [coordinates]);
  if (!lineGeo) return null;

  return (
    <group>
      {/* Wide soft glow — drawn first (behind) */}
      <line geometry={lineGeo}>
        <lineBasicMaterial color="#06b6d4" transparent opacity={0.12} linewidth={4} />
      </line>

      {/* Crisp bright route line on top */}
      <line geometry={lineGeo}>
        <lineBasicMaterial color="#38bdf8" transparent opacity={0.9} linewidth={1} />
      </line>
    </group>
  );
}
