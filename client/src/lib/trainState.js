/*
  Shared mutable ref that TrainModel writes to every frame.
  Scene reads it for camera follow without prop-drilling or re-renders.
*/
import * as THREE from 'three';

export const trainState = {
  position:   new THREE.Vector3(),
  quaternion: new THREE.Quaternion(),
  hasData:    false,
};
