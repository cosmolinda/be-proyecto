export function showToast(title, message, type = 'info') {
  const container = document.getElementById('toast-container');
  if (!container) return;

  const el = document.createElement('div');
  const borderClass = type === 'alert' ? 'border-amber-500' : 'border-champagne';
  el.className = `pointer-events-auto bg-carbon text-white border-l-4 ${borderClass} rounded-xl p-3.5 shadow-xl text-xs transition-all duration-300`;
  el.innerHTML = `<p class="font-bold text-champagne">${title}</p><p class="text-gray-200 mt-0.5">${message}</p>`;
  container.appendChild(el);

  setTimeout(() => {
    el.style.opacity = '0';
    setTimeout(() => el.remove(), 300);
  }, 3800);
}
