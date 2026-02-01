import * as THREE from 'three';
import * as CANNON from 'cannon-es';
import { CABINET, CHUTE } from '../constants.js';
import { platformMaterial, wallMaterial } from '../physics/materials.js';

export function createCabinet(scene, world) {
  const { width, depth, height, wallThickness, platformY, platformThickness } = CABINET;

  const frameMat = new THREE.MeshStandardMaterial({
    color: 0xcc3300,
    metalness: 0.7,
    roughness: 0.3,
  });

  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x88ccff,
    metalness: 0.0,
    roughness: 0.05,
    transmission: 0.92,
    opacity: 0.12,
    transparent: true,
    side: THREE.DoubleSide,
  });

  function addFrame(w, h, d, x, y, z) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), frameMat);
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    scene.add(mesh);
  }

  function addWallPhysics(w, h, d, x, y, z) {
    const body = new CANNON.Body({
      mass: 0,
      shape: new CANNON.Box(new CANNON.Vec3(w / 2, h / 2, d / 2)),
      material: wallMaterial,
    });
    body.position.set(x, y, z);
    world.addBody(body);
  }

  const cy = platformY + height / 2;
  const hw = width / 2;
  const hd = depth / 2;
  const pillarSize = wallThickness * 2.5;

  // 4 vertical frame pillars (corners)
  for (const [px, pz] of [[hw, hd], [-hw, hd], [hw, -hd], [-hw, -hd]]) {
    addFrame(pillarSize, height, pillarSize, px, cy, pz);
  }

  // Top and bottom horizontal frame rails
  for (const fy of [platformY, platformY + height]) {
    addFrame(width + pillarSize, pillarSize, pillarSize, 0, fy, hd);
    addFrame(width + pillarSize, pillarSize, pillarSize, 0, fy, -hd);
    addFrame(pillarSize, pillarSize, depth, hw, fy, 0);
    addFrame(pillarSize, pillarSize, depth, -hw, fy, 0);
  }

  // Glass panels — front, left, right
  const glassH = height - 0.3;
  const frontGlass = new THREE.Mesh(
    new THREE.PlaneGeometry(width - pillarSize * 2, glassH),
    glassMat
  );
  frontGlass.position.set(0, cy, hd - 0.01);
  scene.add(frontGlass);

  const leftGlass = new THREE.Mesh(
    new THREE.PlaneGeometry(depth - pillarSize * 2, glassH),
    glassMat
  );
  leftGlass.rotation.y = Math.PI / 2;
  leftGlass.position.set(-hw + 0.01, cy, 0);
  scene.add(leftGlass);

  const rightGlass = new THREE.Mesh(
    new THREE.PlaneGeometry(depth - pillarSize * 2, glassH),
    glassMat
  );
  rightGlass.rotation.y = -Math.PI / 2;
  rightGlass.position.set(hw - 0.01, cy, 0);
  scene.add(rightGlass);

  // Back panel (dark solid)
  const backMat = new THREE.MeshStandardMaterial({ color: 0x1a1a2e, roughness: 0.9 });
  const backPanel = new THREE.Mesh(
    new THREE.PlaneGeometry(width - pillarSize * 2, glassH),
    backMat
  );
  backPanel.rotation.y = Math.PI;
  backPanel.position.set(0, cy, -hd + 0.01);
  scene.add(backPanel);

  // Platform (floor) — visual mesh
  const platMesh = new THREE.Mesh(
    new THREE.BoxGeometry(width, platformThickness, depth),
    new THREE.MeshStandardMaterial({ color: 0x222244, roughness: 0.8 })
  );
  platMesh.position.set(0, platformY, 0);
  platMesh.receiveShadow = true;
  scene.add(platMesh);

  // Platform physics — split into pieces to leave a gap for the chute hole
  // Main platform body (full size — the chute detection is handled by game logic,
  // not by a physical hole. Prize is teleported/removed when won.)
  const platBody = new CANNON.Body({
    mass: 0,
    shape: new CANNON.Box(new CANNON.Vec3(width / 2, platformThickness / 2, depth / 2)),
    material: platformMaterial,
  });
  platBody.position.set(0, platformY, 0);
  world.addBody(platBody);

  // Containment walls (invisible physics)
  const wallH = height;
  addWallPhysics(wallThickness, wallH, depth, -hw - wallThickness / 2, cy, 0);
  addWallPhysics(wallThickness, wallH, depth, hw + wallThickness / 2, cy, 0);
  addWallPhysics(width, wallH, wallThickness, 0, cy, -hd - wallThickness / 2);
  addWallPhysics(width, wallH, wallThickness, 0, cy, hd + wallThickness / 2);

  // Base/stand below the cabinet
  const baseMat = new THREE.MeshStandardMaterial({
    color: 0x882200,
    metalness: 0.6,
    roughness: 0.4,
  });
  const baseHeight = 0.8;
  const base = new THREE.Mesh(
    new THREE.BoxGeometry(width + 0.1, baseHeight, depth + 0.1),
    baseMat
  );
  base.position.set(0, platformY - baseHeight / 2, 0);
  base.receiveShadow = true;
  scene.add(base);

  // Prize retrieval slot (front of base)
  const slotMat = new THREE.MeshStandardMaterial({
    color: 0x111122,
    roughness: 0.9,
  });
  const slot = new THREE.Mesh(
    new THREE.BoxGeometry(1.2, 0.5, 0.15),
    slotMat
  );
  slot.position.set(CHUTE.x, platformY - 0.5, hd + 0.08);
  scene.add(slot);

  // "PRIZES" label area on front of base
  const labelMat = new THREE.MeshStandardMaterial({
    color: 0xff4488,
    emissive: 0xff2266,
    emissiveIntensity: 0.3,
  });
  const label = new THREE.Mesh(
    new THREE.BoxGeometry(1.4, 0.08, 0.02),
    labelMat
  );
  label.position.set(CHUTE.x, platformY - 0.2, hd + 0.07);
  scene.add(label);
}
