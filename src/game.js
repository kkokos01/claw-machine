import {
  CLAW, CHUTE, CABINET, GRIP_POWER, GRIP_POWER_FINAL, STARTING_CREDITS,
  CHUTE_EVAL_FRAMES, CHUTE_Y_THRESHOLD,
  DROP_CHECK_HEIGHT_RATIO, DROP_CHECK_FINAL_RATIO,
} from './constants.js';
import { consumeKey } from './controls/input.js';
import { updateClawMovement } from './controls/clawController.js';
import { updateClawProngs } from './objects/claw.js';
import { updateCredits, updateGripPower, addWonPrize, resetHud } from './ui/hud.js';
import { showBanner, hideBanner } from './ui/statusBanner.js';
import { showDropArrow, hideDropArrow } from './effects/dropArrow.js';

const S = {
  POSITIONING: 'POSITIONING',
  DROPPING: 'DROPPING',
  CLOSING: 'CLOSING',
  LIFTING: 'LIFTING',
  MOVING_TO_CHUTE: 'MOVING_TO_CHUTE',
  RELEASING: 'RELEASING',
  EVALUATING: 'EVALUATING',
  RETURNING: 'RETURNING',
};

export function createGame(claw, prizes, rails, world, scene) {
  let state = S.POSITIONING;
  let credits = STARTING_CREDITS;
  let grabbedPrize = null;
  let dropCheck1Done = false;
  let dropCheck2Done = false;
  let evalFrames = 0;
  let releasedPrize = null;
  const wonPrizes = [];
  let dropXZ = { x: 0, z: 0 };

  updateCredits(credits);
  updateGripPower(GRIP_POWER);

  // Find the nearest grabbable prize to the claw's prong tips
  function findNearestPrize() {
    const cx = claw.group.position.x;
    const cz = claw.group.position.z;
    const tipY = claw.group.position.y - CLAW.shaftLength - CLAW.prongLength;
    let best = null;
    let bestDist = CLAW.grabRadius;

    for (const p of prizes) {
      if (p.grabbed || p.won) continue;
      const dx = p.body.position.x - cx;
      const dz = p.body.position.z - cz;
      const horizDist = Math.sqrt(dx * dx + dz * dz);
      // Use prize's own radius for grab detection — small prizes are harder to grab
      const effectiveGrabRadius = CLAW.grabRadius + p.radius * 0.3;
      if (horizDist < effectiveGrabRadius && horizDist < bestDist + p.radius) {
        const dy = Math.abs(p.body.position.y - tipY);
        // Vertical tolerance scaled by prize size
        if (dy < 0.4 + p.radius) {
          bestDist = horizDist;
          best = p;
        }
      }
    }
    return best;
  }

  function grabPrize(prize) {
    grabbedPrize = prize;
    prize.grabbed = true;
    world.removeBody(prize.body);
    scene.remove(prize.mesh);
    prize.mesh.position.set(0, -CLAW.shaftLength - CLAW.prongLength + 0.05, 0);
    prize.mesh.quaternion.set(0, 0, 0, 1);
    claw.group.add(prize.mesh);
  }

  function releasePrize(worldX, worldY, worldZ) {
    if (!grabbedPrize) return;
    const prize = grabbedPrize;
    claw.group.remove(prize.mesh);
    scene.add(prize.mesh);
    prize.mesh.position.set(worldX, worldY, worldZ);
    prize.body.position.set(worldX, worldY, worldZ);
    prize.body.velocity.set(0, -1, 0); // slight downward nudge
    prize.body.angularVelocity.set(
      (Math.random() - 0.5) * 3,
      (Math.random() - 0.5) * 3,
      (Math.random() - 0.5) * 3
    );
    prize.body.quaternion.set(0, 0, 0, 1);
    prize.body.wakeUp();
    world.addBody(prize.body);
    prize.grabbed = false;
    releasedPrize = prize;
    grabbedPrize = null;
  }

  function removePrizeFromGame(prize) {
    prize.won = true;
    if (prize.mesh.parent) prize.mesh.parent.remove(prize.mesh);
    if (world.bodies.includes(prize.body)) world.removeBody(prize.body);
  }

  function resetGame() {
    state = S.POSITIONING;
    credits = STARTING_CREDITS;
    dropCheck1Done = false;
    dropCheck2Done = false;
    evalFrames = 0;
    wonPrizes.length = 0;

    if (grabbedPrize) {
      claw.group.remove(grabbedPrize.mesh);
      grabbedPrize.grabbed = false;
      grabbedPrize = null;
    }
    releasedPrize = null;

    claw.group.position.set(0, CLAW.restY, 0);
    claw.targetAngle = CLAW.openAngle;

    const hw = CABINET.width / 2 - 0.4;
    const hd = CABINET.depth / 2 - 0.3;

    for (let i = 0; i < prizes.length; i++) {
      const p = prizes[i];
      if (p.mesh.parent) p.mesh.parent.remove(p.mesh);
      if (world.bodies.includes(p.body)) world.removeBody(p.body);

      p.grabbed = false;
      p.won = false;

      const x = (Math.random() - 0.5) * hw * 2;
      const z = (Math.random() - 0.5) * hd * 2;
      const y = 0.5 + Math.random() * 2.5 + i * 0.15;

      p.body.position.set(x, y, z);
      p.body.velocity.set(0, 0, 0);
      p.body.angularVelocity.set(0, 0, 0);
      p.body.quaternion.setFromEuler(
        Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI
      );
      p.body.wakeUp();
      world.addBody(p.body);

      p.mesh.position.set(x, y, z);
      p.mesh.quaternion.copy(p.body.quaternion);
      scene.add(p.mesh);
    }

    for (let i = 0; i < 200; i++) {
      world.step(1 / 60);
    }
    for (const p of prizes) {
      p.mesh.position.copy(p.body.position);
      p.mesh.quaternion.copy(p.body.quaternion);
    }

    updateCredits(credits);
    resetHud();
    hideBanner();
    hideDropArrow();
  }

  function finishRound() {
    credits--;
    updateCredits(credits);
    releasedPrize = null;
    evalFrames = 0;
    state = S.RETURNING;
    claw.targetAngle = CLAW.openAngle;

    if (credits <= 0) {
      setTimeout(() => showBanner('GAME OVER — Press R to restart', 'fail', 5000), 2600);
    }
  }

  function update(dt) {
    if (consumeKey('KeyR')) {
      resetGame();
      return;
    }

    updateClawProngs(claw, dt);

    if (rails.crossbar) {
      rails.crossbar.position.x = claw.group.position.x;
    }

    switch (state) {
      case S.POSITIONING: {
        if (credits <= 0) return;
        updateClawMovement(claw, dt);
        claw.group.position.y = CLAW.restY;
        claw.targetAngle = CLAW.openAngle;

        if (consumeKey('Space')) {
          state = S.DROPPING;
          dropXZ = { x: claw.group.position.x, z: claw.group.position.z };
          dropCheck1Done = false;
          dropCheck2Done = false;
          showBanner('DROPPING...', 'dropping', 3000);
        }
        break;
      }

      case S.DROPPING: {
        claw.group.position.y -= CLAW.dropSpeed * dt;
        claw.group.position.x = dropXZ.x;
        claw.group.position.z = dropXZ.z;

        if (claw.group.position.y <= CLAW.dropTargetY) {
          claw.group.position.y = CLAW.dropTargetY;
          state = S.CLOSING;
          claw.targetAngle = CLAW.closeAngle;
          showBanner('GRABBING...', 'info', 2000);
        }
        break;
      }

      case S.CLOSING: {
        if (Math.abs(claw.currentAngle - CLAW.closeAngle) < 0.05) {
          const prize = findNearestPrize();
          if (prize) {
            grabPrize(prize);
            showBanner('GOT IT!', 'success', 1200);
          } else {
            showBanner('MISSED!', 'fail', 1200);
          }
          state = S.LIFTING;
        }
        break;
      }

      case S.LIFTING: {
        claw.group.position.y += CLAW.liftSpeed * dt;

        if (grabbedPrize) {
          const progress = (claw.group.position.y - CLAW.dropTargetY) /
            (CLAW.restY - CLAW.dropTargetY);

          // First drop check — early in the lift (weak grip, prize slips)
          if (!dropCheck1Done && progress >= DROP_CHECK_HEIGHT_RATIO) {
            dropCheck1Done = true;
            // Larger/heavier prizes are harder to hold
            const sizePenalty = grabbedPrize.size === 'large' ? 0.15 :
                               grabbedPrize.size === 'small' ? -0.1 : 0;
            if (Math.random() >= (GRIP_POWER - sizePenalty)) {
              showBanner('SLIPPED!', 'fail', 1500);
              const tipY = claw.group.position.y - CLAW.shaftLength - CLAW.prongLength;
              releasePrize(claw.group.position.x, tipY, claw.group.position.z);
              claw.targetAngle = CLAW.openAngle;
            }
          }

          // Second drop check — near the top (another chance to lose it)
          if (!dropCheck2Done && grabbedPrize && progress >= DROP_CHECK_FINAL_RATIO) {
            dropCheck2Done = true;
            const sizePenalty = grabbedPrize.size === 'large' ? 0.1 : 0;
            if (Math.random() >= (GRIP_POWER_FINAL - sizePenalty)) {
              showBanner('DROPPED IT!', 'fail', 1500);
              const tipY = claw.group.position.y - CLAW.shaftLength - CLAW.prongLength;
              releasePrize(claw.group.position.x, tipY, claw.group.position.z);
              claw.targetAngle = CLAW.openAngle;
            }
          }
        }

        if (claw.group.position.y >= CLAW.restY) {
          claw.group.position.y = CLAW.restY;
          if (grabbedPrize) {
            state = S.MOVING_TO_CHUTE;
            showBanner('MOVING TO DROP...', 'dropping', 3000);
            showDropArrow();
          } else {
            finishRound();
            if (credits > 0) showBanner('TRY AGAIN!', 'fail', 1500);
          }
        }
        break;
      }

      case S.MOVING_TO_CHUTE: {
        const tx = CHUTE.x;
        const tz = CHUTE.z;
        const pos = claw.group.position;
        const dx = tx - pos.x;
        const dz = tz - pos.z;
        const dist = Math.sqrt(dx * dx + dz * dz);

        if (dist < 0.08) {
          pos.x = tx;
          pos.z = tz;
          state = S.RELEASING;
          hideDropArrow();
        } else {
          const speed = CLAW.speed * 0.7;
          pos.x += (dx / dist) * speed * dt;
          pos.z += (dz / dist) * speed * dt;
        }
        break;
      }

      case S.RELEASING: {
        claw.targetAngle = CLAW.openAngle;
        if (Math.abs(claw.currentAngle - CLAW.openAngle) < 0.1) {
          if (grabbedPrize) {
            const tipY = claw.group.position.y - CLAW.shaftLength - CLAW.prongLength;
            releasePrize(CHUTE.x, tipY, CHUTE.z);
            showBanner('RELEASING...', 'dropping', 2000);
          }
          state = S.EVALUATING;
          evalFrames = 0;
        }
        break;
      }

      case S.EVALUATING: {
        evalFrames++;
        if (releasedPrize) {
          const dx = releasedPrize.body.position.x - CHUTE.x;
          const dz = releasedPrize.body.position.z - CHUTE.z;
          const horizDist = Math.sqrt(dx * dx + dz * dz);

          if (evalFrames > 30 && horizDist < CHUTE.holeRadius) {
            showBanner('★ GOT ONE! ★', 'success', 2500);
            removePrizeFromGame(releasedPrize);
            addWonPrize(releasedPrize.type);
            wonPrizes.push(releasedPrize);
            releasedPrize = null;
            finishRound();
            break;
          }
        }

        if (evalFrames >= CHUTE_EVAL_FRAMES) {
          showBanner('TRY AGAIN!', 'fail', 1500);
          releasedPrize = null;
          finishRound();
        }
        break;
      }

      case S.RETURNING: {
        const pos = claw.group.position;
        const dx = 0 - pos.x;
        const dz = 0 - pos.z;
        const dist = Math.sqrt(dx * dx + dz * dz);
        pos.y = CLAW.restY;

        if (dist < 0.08) {
          pos.x = 0;
          pos.z = 0;
          state = S.POSITIONING;
        } else {
          const speed = CLAW.speed * 0.8;
          pos.x += (dx / dist) * speed * dt;
          pos.z += (dz / dist) * speed * dt;
        }
        break;
      }
    }
  }

  return { update, resetGame, get state() { return state; } };
}
