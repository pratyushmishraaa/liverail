import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { lonLatToXZ } from '../lib/trainGeometry.js';

/*
  Pure 3D dots — NO Html labels at all.
  Labels cluttered the entire screen. The journey strip at the bottom
  already shows station names. Here we only show:
  - Small dim dot  : passed halt
  - Medium blue dot: upcoming halt
  - Large cyan dot + pulse ring : next halt
  - Large green dot + pulse ring: current station
*/

function HaltDot({ stop, isNext, isCurrent, isPassed }) {
  const ringRef = useRef();

  useFrame(({ clock }) => {
    if (!ringRef.current) return;
    const s = 1 + Math.sin(clock.elapsedTime * 2.5) * 0.4;
    ringRef.current.scale.set(s, s, s);
    ringRef.current.material.opacity = 0.6 - Math.sin(clock.elapsedTime * 2.5) * 0.3;
  });

  const lon = stop.lng ?? stop.lon ?? stop.longitude;
  const lat = stop.lat ?? stop.latitude;
  if (lon == null || lat == null) return null;

  const [x, z] = lonLatToXZ(lon, lat);

  const color  = isCurrent ? '#10b981'
    : isNext   ? '#06b6d4'
    : isPassed ? '#1e2d42'
    : '#1e3a5f';

  const radius = isCurrent ? 0.07
    : isNext   ? 0.055
    : isPassed ? 0.025
    : 0.035;

  const emissive = isCurrent || isNext ? color : '#000000';
  const emissiveIntensity = isCurrent ? 1.5 : isNext ? 1.0 : 0;

  return (
    <group position={[x, 0, z]}>
      {/* Dot */}
      <mesh position={[0, 0.02, 0]}>
        <sphereGeometry args={[radius, 8, 8]} />
        <meshStandardMaterial
          color={color}
          emissive={emissive}
          emissiveIntensity={emissiveIntensity}
        />
      </mesh>

      {/* Pulse ring for current / next only */}
      {(isCurrent || isNext) && (
        <mesh ref={ringRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0]}>
          <ringGeometry args={[radius * 1.6, radius * 2.2, 24]} />
          <meshBasicMaterial color={color} transparent opacity={0.5} />
        </mesh>
      )}
    </group>
  );
}

export function StationMarkers({ stops, nextHaltCode, currentCode, passedStations }) {
  // Only render halt stations — non-halt intermediate stops create noise
  const halts = stops?.filter(s => s.isHalt) ?? [];
  if (!halts.length) return null;

  return (
    <group>
      {halts.map((stop, i) => (
        <HaltDot
          key={stop.stationCode ?? i}
          stop={stop}
          isNext={stop.stationCode === nextHaltCode}
          isCurrent={stop.stationCode === currentCode}
          isPassed={passedStations?.has(stop.stationCode)}
        />
      ))}
    </group>
  );
}
