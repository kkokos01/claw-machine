import { GRIP_POWER } from '../constants.js';

const creditsEl = document.getElementById('credits-value');
const gripBarEl = document.getElementById('grip-bar-fill');
const gripValueEl = document.getElementById('grip-value');
const prizeListEl = document.getElementById('prize-list');

export function updateCredits(n) {
  creditsEl.textContent = n;
}

export function updateGripPower(power) {
  const pct = Math.round(power * 100);
  gripBarEl.style.width = pct + '%';
  gripValueEl.textContent = pct + '%';
}

export function addWonPrize(name) {
  const li = document.createElement('li');
  li.textContent = '★ ' + name;
  prizeListEl.appendChild(li);
}

export function resetHud() {
  prizeListEl.innerHTML = '';
  updateGripPower(GRIP_POWER);
}
