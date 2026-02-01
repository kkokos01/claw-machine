import * as THREE from 'three';
import { CABINET, CLAW, RAIL_BOUNDS } from '../constants.js';

export function createRails(scene) {
  const railMat = new THREE.MeshStandardMaterial({
    color: 0x888899,
    metalness: 0.8,
    roughness: 0.2,
  });

  const railY = CLAW.railY;
  const railRadius = 0.03;

  // X-axis rails (2 parallel rails along X)
  for (const z of [RAIL_BOUNDS.minZ, RAIL_BOUNDS.maxZ]) {
    const rail = new THREE.Mesh(
      new THREE.CylinderGeometry(railRadius, railRadius, CABINET.width - 0.4, 8),
      railMat
    );
    rail.rotation.z = Math.PI / 2;
    rail.position.set(0, railY, z);
    scene.add(rail);
  }

  // Z-axis rail (crossbar that moves along X, visual only - we'll update its position)
  const crossbar = new THREE.Mesh(
    new THREE.CylinderGeometry(railRadius, railRadius, CABINET.depth - 0.4, 8),
    railMat
  );
  crossbar.rotation.x = Math.PI / 2;
  crossbar.position.set(0, railY, 0);
  scene.add(crossbar);

  return { crossbar };
}
