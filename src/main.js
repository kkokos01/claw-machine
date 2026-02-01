import { createScene } from './scene/setup.js';
import { syncPhysicsToVisual } from './scene/sync.js';
import { createWorld } from './physics/world.js';
import { setupContactMaterials } from './physics/materials.js';
import { createCabinet } from './objects/cabinet.js';
import { createRails } from './objects/rails.js';
import { createClaw } from './objects/claw.js';
import { createPrizes } from './objects/prizes.js';
import { createChute } from './objects/chute.js';
import { createGame } from './game.js';
import { FIXED_TIMESTEP, PRE_SIMULATION_STEPS } from './constants.js';

const canvas = document.getElementById('game-canvas');
const { scene, camera, renderer } = createScene(canvas);
const world = createWorld();
setupContactMaterials(world);

// Create objects
createCabinet(scene, world);
const rails = createRails(scene);
const claw = createClaw(scene);
const { prizes, syncList } = createPrizes(scene, world);
const chute = createChute(scene, world);

// Pre-simulate physics to settle prizes
for (let i = 0; i < PRE_SIMULATION_STEPS; i++) {
  world.step(FIXED_TIMESTEP);
}
syncPhysicsToVisual(syncList);

// Create game state machine (pass scene for reparenting meshes)
const game = createGame(claw, prizes, rails, world, scene);

// Debug access
window._dbg = { game, claw, prizes, world };

// Game loop
let lastTime = performance.now();

function loop(time) {
  requestAnimationFrame(loop);

  const dt = Math.min((time - lastTime) / 1000, 0.05);
  lastTime = time;

  world.step(FIXED_TIMESTEP, dt, 3);
  syncPhysicsToVisual(syncList);
  game.update(dt);

  // Animate chute arrow
  if (chute.arrow?.userData.update) {
    chute.arrow.userData.update(time / 1000);
  }

  renderer.render(scene, camera);
}

requestAnimationFrame(loop);
