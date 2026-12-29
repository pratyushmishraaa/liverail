import { useRef, useEffect, useMemo } from 'react';
import { useThree, useFrame } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { IndiaMap }       from './IndiaMap.jsx';
import { TrainRoute }     from './TrainRoute.jsx';
import { TrainModel }     from './TrainModel.jsx';
import { StationMarkers } from './StationMarkers.jsx';
import { buildRouteCurve, lonLatToXZ } from '../lib/trainGeometry.js';
import { trainState } from '../lib/trainState.js';

export function Scene({ trainInfo, liveStatus, followTrain, showRoute, paused, speedMultiplier }) {
  const controlsRef = useRef();
  const { camera }  = useThree();

  const coordinates = trainInfo?.routeGeometry?.coordinates;
  const stops       = trainInfo?.stops ?? [];
  const curve       = useMemo(() => buildRouteCurve(coordinates), [coordinates]);

  const totalKm = useMemo(() => {
    if (trainInfo?.totalDistanceKm) return trainInfo.totalDistanceKm;
    return stops[stops.length - 1]?.distanceFromOriginKm ?? 0;
  }, [stops, trainInfo]);

  const distanceKm   = liveStatus?.distanceFromOriginKm
                    ?? liveStatus?.currentLocation?.distanceFromOriginKm ?? null;
  const nextHaltCode  = liveStatus?.nextHalt?.stationCode ?? null;
  const currentCode   = liveStatus?.currentLocation?.stationCode ?? null;

  const passedStations = useMemo(() => {
    const set = new Set();
    if (distanceKm == null) return set;
    for (const s of stops) {
      if ((s.distanceFromOriginKm ?? Infinity) < distanceKm) set.add(s.stationCode);
    }
    return set;
  }, [stops, distanceKm]);

  // Fit whole route into view
  useEffect(() => {
    if (!showRoute || !coordinates?.length || !controlsRef.current) return;
    let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
    for (const [lon, lat] of coordinates) {
      const [x, z] = lonLatToXZ(lon, lat);
      minX = Math.min(minX, x); maxX = Math.max(maxX, x);
      minZ = Math.min(minZ, z); maxZ = Math.max(maxZ, z);
    }
    const cx = (minX + maxX) / 2, cz = (minZ + maxZ) / 2;
    const span = Math.max(maxX - minX, maxZ - minZ);
    camera.position.set(cx, span * 0.65, cz + span * 0.5);
    controlsRef.current.target.set(cx, 0, cz);
    controlsRef.current.update();
  }, [showRoute, coordinates, camera]);

  // Follow camera — reads trainState written by TrainModel every frame
  const camOffset = useRef(new THREE.Vector3());
  useFrame((_, delta) => {
    if (!followTrain || showRoute || !trainState.hasData) return;

    const trainPos = trainState.position;
    const trainQuat = trainState.quaternion;

    // Offset: 5 units behind, 2.5 up — in the train's local space
    const back = new THREE.Vector3(0, 0, -5).applyQuaternion(trainQuat);
    const up   = new THREE.Vector3(0, 2.5, 0);
    const ideal = trainPos.clone().add(back).add(up);

    camOffset.current.lerp(ideal, Math.min(1, delta * 2));
    camera.position.copy(camOffset.current);
    camera.lookAt(trainPos);

    if (controlsRef.current) controlsRef.current.target.copy(trainPos);
  });

  useEffect(() => {
    camera.position.set(0, 28, 20);
    camera.lookAt(0, 0, 0);
  }, [camera]);

  return (
    <>
      <ambientLight intensity={0.6} />
      <directionalLight position={[20, 40, 20]} intensity={0.5} color="#93c5fd" />
      <pointLight position={[0, 10, 0]} intensity={0.3} color="#3b82f6" distance={90} />

      {/* No stars when map is visible — they compete with the map */}

      {/* Ground — matches land colour so the map feels continuous */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.06, 0]}>
        <planeGeometry args={[400, 400]} />
        <meshBasicMaterial color="#030e1c" />
      </mesh>

      <IndiaMap />
      {coordinates && <TrainRoute coordinates={coordinates} />}
      <StationMarkers stops={stops} nextHaltCode={nextHaltCode} currentCode={currentCode} passedStations={passedStations} />

      {curve && (
        <TrainModel
          curve={curve}
          liveStatus={liveStatus}
          totalKm={totalKm}
          paused={paused}
          speedMultiplier={speedMultiplier}
        />
      )}

      <OrbitControls
        ref={controlsRef}
        enablePan enableZoom enableRotate
        minDistance={0.5} maxDistance={120}
        maxPolarAngle={Math.PI / 2.05}
        dampingFactor={0.07} enableDamping
      />
    </>
  );
}
