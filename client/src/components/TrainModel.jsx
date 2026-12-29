import { useRef, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { getTrainTransform, distanceToT } from '../lib/trainGeometry.js';
import { trainState } from '../lib/trainState.js';

const BODY_COLOR   = '#0f1829';
const ACCENT_COLOR = '#3b82f6';
const WINDOW_COLOR = '#67e8f9';
const WHEEL_COLOR  = '#64748b';
const STRIPE_COLOR = '#06b6d4';

function Engine() {
  return (
    <group>
      <mesh position={[0, 0.09, 0]}>
        <boxGeometry args={[0.13, 0.1, 0.44]} />
        <meshStandardMaterial color={BODY_COLOR} metalness={0.9} roughness={0.15} />
      </mesh>
      {/* Nose */}
      <mesh position={[0, 0.09, 0.27]}>
        <coneGeometry args={[0.055, 0.12, 6]} />
        <meshStandardMaterial color={ACCENT_COLOR} emissive={ACCENT_COLOR} emissiveIntensity={0.6} metalness={0.8} roughness={0.2} />
      </mesh>
      {/* Accent stripe */}
      <mesh position={[0, 0.145, 0]}>
        <boxGeometry args={[0.131, 0.014, 0.44]} />
        <meshStandardMaterial color={STRIPE_COLOR} emissive={STRIPE_COLOR} emissiveIntensity={1.2} />
      </mesh>
      {/* Headlight */}
      <mesh position={[0, 0.1, 0.34]}>
        <sphereGeometry args={[0.022, 8, 8]} />
        <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={3} />
      </mesh>
      {/* Windows */}
      {[-0.1, 0, 0.1].map((z, i) => (
        <mesh key={i} position={[0.067, 0.12, z]}>
          <boxGeometry args={[0.004, 0.028, 0.048]} />
          <meshStandardMaterial color={WINDOW_COLOR} emissive={WINDOW_COLOR} emissiveIntensity={0.8} transparent opacity={0.9} />
        </mesh>
      ))}
      {/* Wheels */}
      {[-0.15, -0.04, 0.07, 0.17].map((z, i) => (
        <group key={i} position={[0, 0.03, z]}>
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.028, 0.028, 0.15, 10]} />
            <meshStandardMaterial color={WHEEL_COLOR} metalness={0.95} roughness={0.2} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function Coach({ offset, isLast = false }) {
  return (
    <group position={[0, 0, offset]}>
      <mesh position={[0, 0.08, 0]}>
        <boxGeometry args={[0.11, 0.082, 0.36]} />
        <meshStandardMaterial color="#0d1a30" metalness={0.7} roughness={0.3} />
      </mesh>
      <mesh position={[0, 0.135, 0]}>
        <boxGeometry args={[0.112, 0.014, 0.36]} />
        <meshStandardMaterial color="#080f1e" metalness={0.8} roughness={0.2} />
      </mesh>
      {/* Blue accent stripe */}
      <mesh position={[0, 0.1, 0]}>
        <boxGeometry args={[0.112, 0.01, 0.36]} />
        <meshStandardMaterial color={STRIPE_COLOR} emissive={STRIPE_COLOR} emissiveIntensity={0.5} />
      </mesh>
      {/* Windows */}
      {[-0.13, -0.07, 0, 0.07, 0.13].map((z, i) => (
        <mesh key={i} position={[0.057, 0.09, z]}>
          <boxGeometry args={[0.004, 0.024, 0.038]} />
          <meshStandardMaterial color={WINDOW_COLOR} emissive={WINDOW_COLOR} emissiveIntensity={0.5} transparent opacity={0.75} />
        </mesh>
      ))}
      {/* Wheels */}
      {[-0.13, 0.13].map((z, i) => (
        <group key={i} position={[0, 0.03, z]}>
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.024, 0.024, 0.13, 10]} />
            <meshStandardMaterial color={WHEEL_COLOR} metalness={0.95} roughness={0.2} />
          </mesh>
        </group>
      ))}
      {isLast && (
        <mesh position={[0, 0.08, -0.19]}>
          <sphereGeometry args={[0.018, 8, 8]} />
          <meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={2.5} />
        </mesh>
      )}
    </group>
  );
}

function LiveBeacon({ isLive }) {
  const ref = useRef();
  useFrame(({ clock }) => {
    if (!ref.current) return;
    const s = 1 + Math.sin(clock.elapsedTime * 2.5) * 0.35;
    ref.current.scale.set(s, s, s);
    ref.current.material.opacity = 0.55 - Math.sin(clock.elapsedTime * 2.5) * 0.25;
  });
  return (
    <mesh ref={ref} position={[0, 0.38, 0]}>
      <sphereGeometry args={[0.07, 12, 12]} />
      <meshBasicMaterial color={isLive ? '#10b981' : '#f59e0b'} transparent opacity={0.55} />
    </mesh>
  );
}

export function TrainModel({ curve, liveStatus, totalKm, paused, speedMultiplier = 1 }) {
  const groupRef = useRef();

  const snapshot = useRef({
    distanceKm:     0,
    speedKmh:       0,
    nextHaltDistKm: Infinity,
  });
  const simDistRef  = useRef(null);
  const firstFrame  = useRef(true);
  const smoothPos   = useRef(new THREE.Vector3());
  const smoothQuat  = useRef(new THREE.Quaternion());

  useEffect(() => {
    if (!liveStatus) return;
    const loc      = liveStatus.currentLocation ?? {};
    const dist     = liveStatus.distanceFromOriginKm ?? loc.distanceFromOriginKm ?? snapshot.current.distanceKm;
    const speed    = loc.speedKmh ?? liveStatus.speedKmh ?? 0;
    const nextDist = liveStatus.nextHalt?.distance ?? Infinity;
    snapshot.current = { distanceKm: dist, speedKmh: speed, nextHaltDistKm: nextDist };
    simDistRef.current = dist;
  }, [liveStatus]);

  useEffect(() => { firstFrame.current = true; trainState.hasData = false; }, [curve]);

  useFrame((_, delta) => {
    if (!curve || !groupRef.current || paused) return;

    const snap = snapshot.current;
    if (simDistRef.current === null) simDistRef.current = snap.distanceKm;

    // Dead-reckoning: advance by speed × time × multiplier
    simDistRef.current = Math.min(
      simDistRef.current + snap.speedKmh * (delta / 3600) * speedMultiplier,
      snap.nextHaltDistKm
    );

    const t = distanceToT(simDistRef.current, totalKm);
    if (!isFinite(t) || t < 0 || t > 1) return;

    const transform = getTrainTransform(curve, t);
    if (!transform) return;

    if (firstFrame.current) {
      smoothPos.current.copy(transform.position);
      smoothQuat.current.copy(transform.quaternion);
      firstFrame.current = false;
    } else {
      smoothPos.current.lerp(transform.position, Math.min(1, delta * 2.5));
      smoothQuat.current.slerp(transform.quaternion, Math.min(1, delta * 2.5));
    }

    groupRef.current.position.copy(smoothPos.current);
    groupRef.current.quaternion.copy(smoothQuat.current);

    // Write actual rendered position to shared state so Scene camera can follow it
    trainState.position.copy(smoothPos.current);
    trainState.quaternion.copy(smoothQuat.current);
    trainState.hasData = true;
  });

  const isLive = liveStatus?.isLive ?? false;

  return (
    <group ref={groupRef}>
      {/* Ground glow */}
      <mesh position={[0, -0.015, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.35, 32]} />
        <meshBasicMaterial color={isLive ? '#10b981' : '#3b82f6'} transparent opacity={0.2} />
      </mesh>
      <Engine />
      {Array.from({ length: 5 }, (_, i) => (
        <Coach key={i} offset={-(0.44 + i * 0.38)} isLast={i === 4} />
      ))}
      <LiveBeacon isLive={isLive} />
    </group>
  );
}
