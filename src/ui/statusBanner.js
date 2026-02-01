const banner = document.getElementById('status-banner');
let hideTimeout = null;

export function showBanner(text, type = 'info', duration = 2000) {
  if (hideTimeout) clearTimeout(hideTimeout);
  banner.textContent = text;
  banner.className = type;
  hideTimeout = setTimeout(() => {
    banner.className = 'hidden';
  }, duration);
}

export function hideBanner() {
  if (hideTimeout) clearTimeout(hideTimeout);
  banner.className = 'hidden';
}
