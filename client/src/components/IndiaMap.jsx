import { useMemo } from 'react';
import * as THREE from 'three';
import { lonLatToXZ } from '../lib/trainGeometry.js';

/*
  India map context layer.
  - Filled land plane (dark teal tint) so it doesn't look like outer space
  - Clear border outline
  - Major state boundaries for geographic context
  - River network hint (Ganga, Godavari, Krishna, Narmada)
  - Dot grid as a subtle graticule
*/

// ── India coastline + land border (closed polygon, lon/lat) ─────────────────
const INDIA_BORDER = [
  // South tip going clockwise
  [80.3,8.1],[79.9,9.2],[80.3,9.8],[80.6,11.4],[80.3,13.0],
  [80.1,13.6],[80.0,14.5],[80.3,15.9],[80.4,16.3],[80.6,17.0],
  [81.5,18.0],[82.3,18.8],[82.9,20.2],[83.5,21.0],[84.0,21.8],
  [85.1,23.5],[86.0,24.5],[87.0,26.6],[88.0,27.2],[88.4,27.5],
  [89.0,27.8],[90.4,26.9],[91.6,26.4],[92.6,26.9],[93.5,27.0],
  [94.6,27.5],[95.5,27.0],[96.5,27.3],[97.4,28.4],[97.3,29.5],
  [96.0,29.8],[95.0,29.0],[93.0,28.5],[91.5,27.5],[90.0,27.0],
  [89.0,27.0],[88.9,26.5],[88.6,25.0],[88.0,24.5],[87.5,24.0],
  [87.0,23.0],[86.5,22.0],[86.0,21.0],[87.5,19.5],[88.0,18.9],
  [87.3,17.8],[85.0,16.0],[83.5,15.0],[82.0,15.0],
  [80.5,13.5],[79.8,11.8],[79.9,10.3],[80.5,9.5],[80.1,8.8],
  [77.5,8.1],[76.5,8.3],[75.0,8.9],[73.8,10.5],[72.5,13.0],
  [70.5,15.0],[70.0,17.0],[69.5,18.5],[69.0,20.0],[68.0,22.0],
  [67.3,23.5],[68.0,24.5],[69.5,24.9],[71.5,24.3],[72.0,25.5],
  [72.5,26.0],[71.0,27.0],[70.5,27.5],[70.0,29.5],[70.5,30.5],
  [71.5,31.5],[73.0,32.5],[74.5,33.0],[74.5,34.5],[75.5,35.5],
  [77.0,36.0],[78.5,36.5],[79.5,34.5],[80.5,33.0],[81.0,31.5],
  [80.0,29.5],[79.0,28.5],[77.5,27.5],[77.0,26.0],[76.5,25.0],
  [76.5,24.0],[75.5,23.0],[74.5,22.5],[73.5,22.0],[72.0,22.5],
  [70.5,23.0],[68.1,23.6],[67.5,22.8],[68.2,20.9],[69.1,20.1],
  [70.0,20.3],[70.5,21.6],[71.5,22.7],[72.6,21.6],[72.9,20.1],
  [73.0,18.5],[73.4,17.0],[74.1,15.4],[74.3,14.7],[74.9,13.1],
  [75.4,12.0],[76.6,10.5],[77.4,9.2],[78.1,8.4],[80.3,8.1],
];

// Major approximate state boundary segments [from, to] lon/lat
const STATE_LINES = [
  // Rajasthan / Gujarat
  [[74.5,24.0],[70.5,23.0]],
  // Rajasthan / MP
  [[74.5,24.0],[77.5,24.0],[79.0,26.0]],
  // MP / Maharashtra
  [[74.5,21.5],[79.0,21.0],[81.0,20.5]],
  // Maharashtra / Karnataka
  [[74.0,17.0],[77.0,17.5],[78.5,17.0]],
  // Karnataka / TN
  [[77.5,12.0],[77.0,13.5],[77.5,14.5]],
  // TN / AP
  [[79.0,13.5],[80.5,14.5],[80.5,16.0]],
  // AP / Odisha
  [[83.0,18.5],[83.5,19.5],[84.5,20.0]],
  // Odisha / WB  
  [[85.5,22.5],[86.5,24.0],[87.5,24.5]],
  // UP / MP
  [[77.5,27.5],[79.5,26.5],[81.0,26.0],[83.0,25.5]],
  // Bihar / Jharkhand
  [[83.0,25.5],[84.5,24.5],[86.0,24.0]],
  // Punjab / Haryana
  [[74.5,30.5],[76.5,30.0],[77.5,30.0]],
  // Haryana / UP
  [[77.5,30.0],[77.5,29.0],[78.0,27.5]],
];

// Major rivers (approximate polylines)
const RIVERS = [
  // Ganga
  [[78.0,30.5],[79.0,27.5],[81.0,26.5],[83.5,25.5],[85.0,25.5],[87.0,25.0],[88.0,24.5],[89.0,24.0]],
  // Yamuna
  [[77.5,30.0],[78.0,28.5],[77.5,27.5],[78.5,25.5],[79.0,26.5]],
  // Godavari
  [[80.0,20.5],[81.5,18.5],[82.5,17.5],[82.0,16.5]],
  // Krishna
  [[76.5,17.5],[78.5,16.5],[80.0,16.0],[80.8,15.5]],
  // Narmada
  [[74.5,21.8],[76.5,22.5],[78.0,22.5],[80.5,22.0]],
  // Brahmaputra
  [[89.5,26.5],[91.0,26.5],[93.0,27.0],[95.0,27.5]],
];

function buildLineSegmentsGeo(polylines) {
  const positions = [];
  for (const line of polylines) {
    for (let i = 0; i < line.length - 1; i++) {
      const [ax, az] = lonLatToXZ(line[i][0],   line[i][1]);
      const [bx, bz] = lonLatToXZ(line[i+1][0], line[i+1][1]);
      positions.push(ax, 0.01, az, bx, 0.01, bz);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  return geo;
}

function buildBorderGeo() {
  const pts = INDIA_BORDER.map(([lon, lat]) => {
    const [x, z] = lonLatToXZ(lon, lat);
    return [x, 0.015, z];
  });
  const positions = [];
  for (let i = 0; i < pts.length - 1; i++) {
    positions.push(...pts[i], ...pts[i + 1]);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  return geo;
}

function buildLandShape() {
  // Flat polygon fill using the border points as a Shape
  const shape = new THREE.Shape();
  const first = lonLatToXZ(INDIA_BORDER[0][0], INDIA_BORDER[0][1]);
  shape.moveTo(first[0], -first[1]);
  for (let i = 1; i < INDIA_BORDER.length; i++) {
    const [x, z] = lonLatToXZ(INDIA_BORDER[i][0], INDIA_BORDER[i][1]);
    shape.lineTo(x, -z);
  }
  shape.closePath();
  const geo = new THREE.ShapeGeometry(shape, 64);
  // ShapeGeometry is in XY — rotate to XZ plane
  geo.rotateX(-Math.PI / 2);
  return geo;
}

function buildGridGeo() {
  const pts = [];
  for (let lon = 68; lon <= 97; lon += 2) {
    for (let lat = 8; lat <= 37; lat += 2) {
      const [x, z] = lonLatToXZ(lon, lat);
      pts.push(x, 0.005, z);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  return geo;
}

// Pre-build all geometries once at module load
const landGeo      = buildLandShape();
const borderGeo    = buildBorderGeo();
const stateGeo     = buildLineSegmentsGeo(STATE_LINES);
const riverGeo     = buildLineSegmentsGeo(RIVERS);
const gridGeo      = buildGridGeo();

export function IndiaMap() {
  return (
    <group>
      {/* Land fill — subtle teal tint so it looks like a map, not space */}
      <mesh geometry={landGeo} position={[0, -0.01, 0]}>
        <meshBasicMaterial color="#051525" transparent opacity={0.95} />
      </mesh>

      {/* Grid dots — graticule */}
      <points geometry={gridGeo}>
        <pointsMaterial color="#0a2340" size={0.05} transparent opacity={0.6} sizeAttenuation />
      </points>

      {/* Rivers — very dim blue */}
      <lineSegments geometry={riverGeo}>
        <lineBasicMaterial color="#0d3357" transparent opacity={0.5} />
      </lineSegments>

      {/* State boundaries — slightly brighter */}
      <lineSegments geometry={stateGeo}>
        <lineBasicMaterial color="#0f3d6b" transparent opacity={0.55} />
      </lineSegments>

      {/* India border — clearly visible */}
      <lineSegments geometry={borderGeo}>
        <lineBasicMaterial color="#1d6fa4" transparent opacity={0.85} />
      </lineSegments>
    </group>
  );
}
