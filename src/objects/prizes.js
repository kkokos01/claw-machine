import * as THREE from 'three';
import * as CANNON from 'cannon-es';
import { PRIZE, PRIZE_SIZES, CABINET } from '../constants.js';
import { prizeMaterial } from '../physics/materials.js';

// --- Prize type definitions ---
// Each has a size category, visual builder, and name
const PRIZE_TYPES = [
  // Small spiky balls
  { name: 'Pink Spiky', size: 'small', color: 0xff66aa, build: 'spiky' },
  { name: 'Green Spiky', size: 'small', color: 0x44dd66, build: 'spiky' },
  { name: 'Blue Spiky', size: 'small', color: 0x4488ff, build: 'spiky' },
  { name: 'Yellow Spiky', size: 'small', color: 0xffdd44, build: 'spiky' },
  // Medium stuffed animals
  { name: 'Pink Bear', size: 'medium', color: 0xff88bb, build: 'bear' },
  { name: 'Blue Bunny', size: 'medium', color: 0x5599ff, build: 'bunny' },
  { name: 'Orange Cat', size: 'medium', color: 0xff8833, build: 'cat' },
  { name: 'Purple Blob', size: 'medium', color: 0xaa44ff, build: 'blob' },
  { name: 'Red Dog', size: 'medium', color: 0xdd3344, build: 'bear' },
  { name: 'Teal Fish', size: 'medium', color: 0x44cccc, build: 'blob' },
  // Large balls / prizes
  { name: 'Orange Ball', size: 'large', color: 0xff6622, build: 'ball' },
  { name: 'Basketball', size: 'large', color: 0xee7722, build: 'basketball' },
  { name: 'Green Ball', size: 'large', color: 0x33cc55, build: 'ball' },
  { name: 'Big Pink', size: 'large', color: 0xff44aa, build: 'ball' },
];

// --- Visual mesh builders ---

function buildSpiky(radius, color) {
  const group = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.7, metalness: 0.05 });

  // Core sphere
  const core = new THREE.Mesh(new THREE.SphereGeometry(radius * 0.8, 12, 8), mat);
  core.castShadow = true;
  group.add(core);

  // Spikes
  const spikeMat = new THREE.MeshStandardMaterial({ color, roughness: 0.5 });
  const spikeCount = 14;
  for (let i = 0; i < spikeCount; i++) {
    const phi = Math.acos(1 - 2 * (i + 0.5) / spikeCount);
    const theta = Math.PI * (1 + Math.sqrt(5)) * i;
    const spike = new THREE.Mesh(
      new THREE.ConeGeometry(radius * 0.15, radius * 0.4, 4),
      spikeMat
    );
    spike.position.set(
      radius * 0.75 * Math.sin(phi) * Math.cos(theta),
      radius * 0.75 * Math.cos(phi),
      radius * 0.75 * Math.sin(phi) * Math.sin(theta)
    );
    spike.lookAt(spike.position.clone().multiplyScalar(2));
    group.add(spike);
  }
  return group;
}

function buildBear(radius, color) {
  const group = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.8, metalness: 0.0 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x222222 });
  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xffffff });

  // Body
  const body = new THREE.Mesh(new THREE.SphereGeometry(radius, 14, 10), mat);
  body.castShadow = true;
  group.add(body);

  // Ears
  const earMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(color).multiplyScalar(0.7),
    roughness: 0.8,
  });
  for (const side of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(radius * 0.35, 8, 6), earMat);
    ear.position.set(side * radius * 0.65, radius * 0.75, 0);
    group.add(ear);
  }

  // Eyes
  for (const side of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(radius * 0.12, 6, 4), darkMat);
    eye.position.set(side * radius * 0.3, radius * 0.2, radius * 0.85);
    group.add(eye);
    const highlight = new THREE.Mesh(new THREE.SphereGeometry(radius * 0.05, 4, 3), whiteMat);
    highlight.position.set(side * radius * 0.3 + side * 0.02, radius * 0.25, radius * 0.92);
    group.add(highlight);
  }

  // Nose
  const nose = new THREE.Mesh(new THREE.SphereGeometry(radius * 0.1, 6, 4), darkMat);
  nose.position.set(0, radius * 0.0, radius * 0.92);
  group.add(nose);

  // Mouth
  const mouth = new THREE.Mesh(
    new THREE.TorusGeometry(radius * 0.08, radius * 0.02, 4, 8, Math.PI),
    darkMat
  );
  mouth.position.set(0, -radius * 0.12, radius * 0.88);
  mouth.rotation.x = 0.2;
  group.add(mouth);

  return group;
}

function buildBunny(radius, color) {
  const group = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.8 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x222222 });
  const pinkMat = new THREE.MeshStandardMaterial({ color: 0xff99bb });

  const body = new THREE.Mesh(new THREE.SphereGeometry(radius, 14, 10), mat);
  body.castShadow = true;
  group.add(body);

  // Tall ears
  for (const side of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.CapsuleGeometry(radius * 0.12, radius * 0.6, 4, 8), mat);
    ear.position.set(side * radius * 0.35, radius * 1.0, 0);
    ear.rotation.z = side * 0.15;
    group.add(ear);
    // Inner ear
    const inner = new THREE.Mesh(new THREE.CapsuleGeometry(radius * 0.06, radius * 0.4, 4, 6), pinkMat);
    inner.position.set(side * radius * 0.35, radius * 1.0, radius * 0.05);
    inner.rotation.z = side * 0.15;
    group.add(inner);
  }

  // Eyes
  for (const side of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(radius * 0.1, 6, 4), darkMat);
    eye.position.set(side * radius * 0.28, radius * 0.15, radius * 0.88);
    group.add(eye);
  }

  // Nose
  const nose = new THREE.Mesh(new THREE.SphereGeometry(radius * 0.06, 4, 3), pinkMat);
  nose.position.set(0, 0, radius * 0.95);
  group.add(nose);

  return group;
}

function buildCat(radius, color) {
  const group = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.75 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x222222 });

  const body = new THREE.Mesh(new THREE.SphereGeometry(radius, 14, 10), mat);
  body.castShadow = true;
  group.add(body);

  // Pointy ears
  for (const side of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(radius * 0.2, radius * 0.4, 3), mat);
    ear.position.set(side * radius * 0.5, radius * 0.8, 0);
    ear.rotation.z = side * -0.2;
    group.add(ear);
  }

  // Slit eyes
  for (const side of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(radius * 0.1, 6, 4), darkMat);
    eye.position.set(side * radius * 0.3, radius * 0.15, radius * 0.85);
    eye.scale.set(1, 0.6, 1);
    group.add(eye);
  }

  // Nose
  const nose = new THREE.Mesh(
    new THREE.ConeGeometry(radius * 0.06, radius * 0.06, 3),
    new THREE.MeshStandardMaterial({ color: 0xff8899 })
  );
  nose.position.set(0, -0.01, radius * 0.93);
  nose.rotation.x = Math.PI;
  group.add(nose);

  // Whiskers (thin cylinders)
  const whiskerMat = new THREE.MeshStandardMaterial({ color: 0x888888 });
  for (const side of [-1, 1]) {
    for (const yOff of [-0.02, 0.02]) {
      const w = new THREE.Mesh(
        new THREE.CylinderGeometry(0.004, 0.004, radius * 0.6, 3),
        whiskerMat
      );
      w.position.set(side * radius * 0.4, yOff, radius * 0.8);
      w.rotation.z = Math.PI / 2 + side * 0.15;
      group.add(w);
    }
  }

  return group;
}

function buildBlob(radius, color) {
  const group = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.6, metalness: 0.05 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x222222 });
  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xffffff });

  // Slightly squished sphere
  const body = new THREE.Mesh(new THREE.SphereGeometry(radius, 14, 10), mat);
  body.scale.set(1, 0.9, 1);
  body.castShadow = true;
  group.add(body);

  // Big goofy eyes
  for (const side of [-1, 1]) {
    const eyeWhite = new THREE.Mesh(new THREE.SphereGeometry(radius * 0.18, 8, 6), whiteMat);
    eyeWhite.position.set(side * radius * 0.3, radius * 0.25, radius * 0.78);
    group.add(eyeWhite);
    const pupil = new THREE.Mesh(new THREE.SphereGeometry(radius * 0.09, 6, 4), darkMat);
    pupil.position.set(side * radius * 0.3, radius * 0.22, radius * 0.92);
    group.add(pupil);
  }

  // Smile
  const smile = new THREE.Mesh(
    new THREE.TorusGeometry(radius * 0.12, radius * 0.025, 4, 8, Math.PI),
    darkMat
  );
  smile.position.set(0, -radius * 0.1, radius * 0.85);
  smile.rotation.x = 0.3;
  group.add(smile);

  return group;
}

function buildBall(radius, color) {
  const group = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({
    color,
    roughness: 0.3,
    metalness: 0.1,
  });
  const ball = new THREE.Mesh(new THREE.SphereGeometry(radius, 16, 12), mat);
  ball.castShadow = true;
  group.add(ball);

  // Stripe
  const stripeMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(color).multiplyScalar(0.6),
    roughness: 0.3,
  });
  const stripe = new THREE.Mesh(
    new THREE.TorusGeometry(radius * 0.98, radius * 0.04, 6, 24),
    stripeMat
  );
  group.add(stripe);

  return group;
}

function buildBasketball(radius, color) {
  const group = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({
    color: 0xdd6611,
    roughness: 0.5,
    metalness: 0.0,
  });
  const ball = new THREE.Mesh(new THREE.SphereGeometry(radius, 16, 12), mat);
  ball.castShadow = true;
  group.add(ball);

  // Seam lines
  const seamMat = new THREE.MeshStandardMaterial({ color: 0x331100 });
  // Horizontal seam
  const hSeam = new THREE.Mesh(
    new THREE.TorusGeometry(radius * 1.005, radius * 0.015, 4, 32),
    seamMat
  );
  group.add(hSeam);
  // Vertical seam
  const vSeam = new THREE.Mesh(
    new THREE.TorusGeometry(radius * 1.005, radius * 0.015, 4, 32),
    seamMat
  );
  vSeam.rotation.y = Math.PI / 2;
  group.add(vSeam);

  return group;
}

const BUILDERS = {
  spiky: buildSpiky,
  bear: buildBear,
  bunny: buildBunny,
  cat: buildCat,
  blob: buildBlob,
  ball: buildBall,
  basketball: buildBasketball,
};

function createPrizeMesh(type) {
  const sizeInfo = PRIZE_SIZES[type.size];
  const builder = BUILDERS[type.build];
  const group = builder(sizeInfo.radius, type.color);
  group.userData.prizeType = type.name;
  group.userData.size = type.size;
  return group;
}

export function createPrizes(scene, world) {
  const prizes = [];
  const syncList = [];

  const total = PRIZE.count;
  const hw = CABINET.width / 2 - 0.4;
  const hd = CABINET.depth / 2 - 0.3;

  for (let i = 0; i < total; i++) {
    const typeIdx = i % PRIZE_TYPES.length;
    const type = PRIZE_TYPES[typeIdx];
    const sizeInfo = PRIZE_SIZES[type.size];

    const mesh = createPrizeMesh(type);

    // Randomized spawn positions — scattered across the cabinet footprint
    // Stagger heights so they rain down and pile naturally
    const x = (Math.random() - 0.5) * hw * 2;
    const z = (Math.random() - 0.5) * hd * 2;
    const y = 0.5 + Math.random() * 2.5 + i * 0.15; // stagger upward

    mesh.position.set(x, y, z);
    // Random initial rotation for variety
    mesh.rotation.set(
      Math.random() * Math.PI,
      Math.random() * Math.PI,
      Math.random() * Math.PI
    );
    scene.add(mesh);

    const body = new CANNON.Body({
      mass: sizeInfo.mass,
      shape: new CANNON.Sphere(sizeInfo.radius),
      material: prizeMaterial,
      linearDamping: PRIZE.linearDamping,
      angularDamping: PRIZE.angularDamping,
      sleepSpeedLimit: 0.08,
      sleepTimeLimit: 1.5,
    });
    body.position.set(x, y, z);
    body.quaternion.setFromEuler(
      Math.random() * Math.PI,
      Math.random() * Math.PI,
      Math.random() * Math.PI
    );
    world.addBody(body);

    prizes.push({
      mesh, body,
      type: type.name,
      size: type.size,
      radius: sizeInfo.radius,
      grabbed: false,
      won: false,
    });
    syncList.push({ mesh, body });
  }

  return { prizes, syncList };
}
