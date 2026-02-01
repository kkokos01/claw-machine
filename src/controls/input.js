const keys = {};
const justPressed = {};

window.addEventListener('keydown', (e) => {
  keys[e.code] = true;
  justPressed[e.code] = true;
});

window.addEventListener('keyup', (e) => {
  keys[e.code] = false;
});

export function isDown(code) {
  return !!keys[code];
}

export function consumeKey(code) {
  if (justPressed[code]) {
    justPressed[code] = false;
    return true;
  }
  return false;
}

export function getMovement() {
  let x = 0, z = 0;
  if (isDown('KeyA') || isDown('ArrowLeft')) x = -1;
  if (isDown('KeyD') || isDown('ArrowRight')) x = 1;
  if (isDown('KeyW') || isDown('ArrowUp')) z = -1;
  if (isDown('KeyS') || isDown('ArrowDown')) z = 1;
  return { x, z };
}
