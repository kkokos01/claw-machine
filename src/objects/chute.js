import * as THREE from 'three';
import * as CANNON from 'cannon-es';
import { CHUTE, CABINET } from '../constants.js';
import { wallMaterial } from '../physics/materials.js';

export function createChute(scene, world) {
  const { x, z, width, depth, wallHeight, wallThickness } = CHUTE;
  const baseY = CABINET.platformY - CABINET.platformThickness / 2;

  // Glowing ring around the chute hole on the platform surface
  const ringGeo = new THREE.RingGeometry(0.3, 0.5, 24);
  const ringMat = new THREE.MeshStandardMaterial({
    color: 0x00ffcc,
    emissive: 0x00ffcc,
    emissiveIntensity: 0.4,
    side: THREE.DoubleSide,
  });
  const ring = new THREE.Mesh(ringGeo, ringMat);
  ring.rotation.x = -Math.PI / 2;
  ring.position.set(x, CABINET.platformY + CABINET.platformThickness / 2 + 0.01, z);
  scene.add(ring);

  // Dark hole visual (a dark disc on the platform)
  const holeGeo = new THREE.CircleGeometry(0.3, 24);
  const holeMat = new THREE.MeshStandardMaterial({
    color: 0x050510,
    side: THREE.DoubleSide,
  });
  const hole = new THREE.Mesh(holeGeo, holeMat);
  hole.rotation.x = -Math.PI / 2;
  hole.position.set(x, CABINET.platformY + CABINET.platformThickness / 2 + 0.005, z);
  scene.add(hole);

  // Small funnel walls below the platform (invisible to player, guides physics)
  const funnelMat = new THREE.MeshStandardMaterial({
    color: 0x333355,
    roughness: 0.8,
  });

  // Visual chute tube extending below
  const tubeGeo = new THREE.CylinderGeometry(0.35, 0.3, 0.6, 16, 1, true);
  const tubeMat = new THREE.MeshStandardMaterial({
    color: 0x222244,
    side: THREE.DoubleSide,
    roughness: 0.8,
  });
  const tube = new THREE.Mesh(tubeGeo, tubeMat);
  tube.position.set(x, baseY - 0.3, z);
  scene.add(tube);

  // Animated arrow above chute
  const arrowMat = new THREE.MeshStandardMaterial({
    color: 0x00ffcc,
    emissive: 0x00ffcc,
    emissiveIntensity: 0.6,
  });
  const arrow = new THREE.Mesh(
    new THREE.ConeGeometry(0.12, 0.25, 3),
    arrowMat
  );
  arrow.position.set(x, CABINET.platformY + 1.0, z);
  arrow.rotation.x = Math.PI; // point down
  scene.add(arrow);

  // Animate arrow bob
  const arrowBaseY = arrow.position.y;
  arrow.userData.update = (time) => {
    arrow.position.y = arrowBaseY + Math.sin(time * 3) * 0.15;
  };

  // No physics walls around the chute hole — prizes that land on the platform
  // near the hole just need to be detected by Y-threshold.
  // We do NOT block the hole area, so prizes can fall through if released above it.

  return { arrow };
}
