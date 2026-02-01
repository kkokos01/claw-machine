import * as THREE from 'three';
import { CLAW } from '../constants.js';

// Each prong has two segments:
//   Upper arm: attached to hub, rotates outward (shoulder pivot)
//   Lower arm: attached to upper arm end, rotates inward (elbow pivot)
// When open: upper rotates out, lower hangs straight
// When closed: upper rotates in, lower curls inward to "cup" the prize

const UPPER_LENGTH = CLAW.prongLength * 0.55;
const LOWER_LENGTH = CLAW.prongLength * 0.5;

// Angle ranges for the two joints
const SHOULDER_OPEN = 0.75;   // how far upper arm tilts outward when open
const SHOULDER_CLOSED = 0.08; // nearly vertical when closed
const ELBOW_OPEN = 0.0;       // lower arm hangs straight when open
const ELBOW_CLOSED = -0.9;    // lower arm curls inward when closed (wrapping)

export function createClaw(scene) {
  const group = new THREE.Group();

  const metalMat = new THREE.MeshStandardMaterial({
    color: 0xccccdd,
    metalness: 0.85,
    roughness: 0.15,
  });

  const jointMat = new THREE.MeshStandardMaterial({
    color: 0xaaaabb,
    metalness: 0.9,
    roughness: 0.2,
  });

  const tipMat = new THREE.MeshStandardMaterial({
    color: 0xffdd00,
    metalness: 0.3,
    roughness: 0.4,
    emissive: 0xffaa00,
    emissiveIntensity: 0.2,
  });

  // Connector block (rides on rail)
  const connector = new THREE.Mesh(
    new THREE.BoxGeometry(0.15, 0.1, 0.15),
    metalMat
  );
  connector.position.y = 0;
  group.add(connector);

  // Vertical shaft
  const shaft = new THREE.Mesh(
    new THREE.CylinderGeometry(CLAW.shaftRadius, CLAW.shaftRadius, CLAW.shaftLength, 8),
    metalMat
  );
  shaft.position.y = -CLAW.shaftLength / 2;
  group.add(shaft);

  // Hub at bottom of shaft
  const hub = new THREE.Mesh(
    new THREE.SphereGeometry(0.07, 12, 8),
    jointMat
  );
  hub.position.y = -CLAW.shaftLength;
  group.add(hub);

  // 3 articulated prongs, 120° apart
  const prongData = []; // { shoulderPivot, elbowPivot }

  for (let i = 0; i < 3; i++) {
    const yAngle = (i * Math.PI * 2) / 3;

    // --- Shoulder pivot (at hub) ---
    const shoulderPivot = new THREE.Group();
    shoulderPivot.position.y = -CLAW.shaftLength;
    shoulderPivot.rotation.y = yAngle;
    shoulderPivot.rotation.z = SHOULDER_OPEN;

    // Upper arm
    const upperArm = new THREE.Mesh(
      new THREE.CylinderGeometry(CLAW.prongRadius, CLAW.prongRadius * 1.1, UPPER_LENGTH, 6),
      metalMat
    );
    upperArm.position.set(0.03, -UPPER_LENGTH / 2, 0);
    shoulderPivot.add(upperArm);

    // Elbow joint sphere (at the end of upper arm)
    const elbowBall = new THREE.Mesh(
      new THREE.SphereGeometry(CLAW.prongRadius * 1.8, 8, 6),
      jointMat
    );
    elbowBall.position.set(0.03, -UPPER_LENGTH, 0);
    shoulderPivot.add(elbowBall);

    // --- Elbow pivot (at end of upper arm) ---
    const elbowPivot = new THREE.Group();
    elbowPivot.position.set(0.03, -UPPER_LENGTH, 0);
    elbowPivot.rotation.z = ELBOW_OPEN;

    // Lower arm
    const lowerArm = new THREE.Mesh(
      new THREE.CylinderGeometry(CLAW.prongRadius * 0.7, CLAW.prongRadius * 0.5, LOWER_LENGTH, 6),
      metalMat
    );
    lowerArm.position.set(0.02, -LOWER_LENGTH / 2, 0);
    elbowPivot.add(lowerArm);

    // Yellow tip
    const tip = new THREE.Mesh(
      new THREE.SphereGeometry(CLAW.tipRadius, 8, 6),
      tipMat
    );
    tip.position.set(0.02, -LOWER_LENGTH, 0);
    elbowPivot.add(tip);

    shoulderPivot.add(elbowPivot);
    group.add(shoulderPivot);

    prongData.push({ shoulderPivot, elbowPivot });
  }

  group.position.set(0, CLAW.restY, 0);
  scene.add(group);

  return {
    group,
    prongData,
    // Normalized 0-1 where 0=closed, 1=open
    openAmount: 1.0,
    targetOpen: 1.0,
    get position() { return group.position; },
    // Legacy compat — game.js sets targetAngle and reads currentAngle
    get currentAngle() { return this.openAmount * CLAW.openAngle; },
    set currentAngle(v) { this.openAmount = v / CLAW.openAngle; },
    get targetAngle() { return this.targetOpen * CLAW.openAngle; },
    set targetAngle(v) { this.targetOpen = Math.max(0, Math.min(1, v / CLAW.openAngle)); },
  };
}

export function updateClawProngs(claw, dt) {
  // Animate openAmount toward targetOpen
  const diff = claw.targetOpen - claw.openAmount;
  if (Math.abs(diff) < 0.01) {
    claw.openAmount = claw.targetOpen;
  } else {
    const speed = 2.5; // normalized units/sec
    claw.openAmount += Math.sign(diff) * speed * dt;
    if (diff > 0 && claw.openAmount > claw.targetOpen) claw.openAmount = claw.targetOpen;
    if (diff < 0 && claw.openAmount < claw.targetOpen) claw.openAmount = claw.targetOpen;
  }

  const t = claw.openAmount; // 0=closed, 1=open

  // Interpolate joint angles
  const shoulderAngle = SHOULDER_CLOSED + (SHOULDER_OPEN - SHOULDER_CLOSED) * t;
  const elbowAngle = ELBOW_CLOSED + (ELBOW_OPEN - ELBOW_CLOSED) * t;

  for (const { shoulderPivot, elbowPivot } of claw.prongData) {
    shoulderPivot.rotation.z = shoulderAngle;
    elbowPivot.rotation.z = elbowAngle;
  }
}
