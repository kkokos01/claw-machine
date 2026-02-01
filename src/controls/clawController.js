import { CLAW, RAIL_BOUNDS } from '../constants.js';
import { getMovement } from './input.js';

export function updateClawMovement(claw, dt) {
  const move = getMovement();
  const pos = claw.group.position;

  pos.x += move.x * CLAW.speed * dt;
  pos.z += move.z * CLAW.speed * dt;

  // Clamp to rail bounds
  pos.x = Math.max(RAIL_BOUNDS.minX, Math.min(RAIL_BOUNDS.maxX, pos.x));
  pos.z = Math.max(RAIL_BOUNDS.minZ, Math.min(RAIL_BOUNDS.maxZ, pos.z));
}
