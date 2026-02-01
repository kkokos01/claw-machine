const arrowEl = document.getElementById('drop-arrow');

export function showDropArrow() {
  arrowEl.classList.remove('hidden');
}

export function hideDropArrow() {
  arrowEl.classList.add('hidden');
}
