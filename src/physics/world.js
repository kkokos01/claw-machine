import * as CANNON from 'cannon-es';
import { GRAVITY, PHYSICS_STEPS } from '../constants.js';

export function createWorld() {
  const world = new CANNON.World();
  world.gravity.set(0, GRAVITY, 0);
  world.solver.iterations = PHYSICS_STEPS;
  world.allowSleep = true;
  world.broadphase = new CANNON.SAPBroadphase(world);
  return world;
}
