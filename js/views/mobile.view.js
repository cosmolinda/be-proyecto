import { BankingApiService, virtualCardsData } from '../services/api.service.js';
import { formatCLP } from '../utils/formatters.js';
import { showToast } from '../components/toast.js';

export function triggerBiometricAuth(method, onUnlockCallback) {
  const scanBar = document.getElementById('biometric-scan-bar');
  const statusText = document.getElementById('biometric-status-text');
  scanBar.classList.remove('hidden');
  statusText.textContent = `Verificando ${method}...`;
  statusText.className = 'text-xs text-champagne font-semibold';

  setTimeout(() => {
    scanBar.classList.add('hidden');
    unlockMobileApp(method, onUnlockCallback);
  }, 800);
}

export function unlockMobileApp(method, onUnlockCallback) {
  document.getElementById('mobile-lock-screen').classList.add('hidden');
  document.getElementById('mobile-app-shell').classList.remove('hidden');
  if (typeof onUnlockCallback === 'function') onUnlockCallback();
  showToast(`Acceso de vista previa: ${method}`, 'No se verificó tu identidad.');
}

export function lockMobileApp() {
  document.getElementById('mobile-lock-screen').classList.remove('hidden');
  document.getElementById('mobile-app-shell').classList.add('hidden');
  document.getElementById('biometric-status-text').textContent = 'Selecciona un método de acceso';
  document.getElementById('biometric-status-text').className = 'text-xs text-gray-300';
}

export function switchMobileTab(tabId) {
  document.querySelectorAll('.mobile-tab-pane').forEach(p => p.classList.add('hidden'));
  const target = document.getElementById('tab-' + tabId);
  if (target) target.classList.remove('hidden');

  document.querySelectorAll('.mobile-nav-btn').forEach(btn => {
    if (btn.dataset.tab === tabId) {
      btn.classList.remove('text-gray-400', 'font-medium');
      btn.classList.add('text-carbon', 'font-bold');
    } else {
      btn.classList.add('text-gray-400', 'font-medium');
      btn.classList.remove('text-carbon', 'font-bold');
    }
  });
}

export function selectMobileCard(index) {
  const card = virtualCardsData[index];
  if (!card) return;

  BankingApiService.state.selectedCardIndex = index;
  const front = document.getElementById('mobile-card-front');
  const inner = document.getElementById('mobile-card-3d-inner');
  inner.classList.remove('is-flipped');

  front.className = `card-face ${card.bgClass} p-5 flex flex-col justify-between border`;
  document.getElementById('mcard-monogram').className = card.embossClass;
  document.getElementById('mcard-tier-label').className = `text-[10px] ${card.tierColor} mt-0.5`;
  document.getElementById('mcard-tier-label').textContent = card.name;
  document.getElementById('mcard-front-digits').textContent = card.number;
  document.getElementById('mcard-number').textContent = card.number;
  document.getElementById('mcard-exp').textContent = card.exp;
  document.getElementById('mcard-cvv').textContent = card.cvv;

  [0, 1, 2].forEach(i => {
    const b = document.getElementById('mcard-btn-' + i);
    if (!b) return;
    b.className = i === index
      ? 'px-2.5 py-1 rounded-lg text-[10px] font-semibold bg-carbon text-white'
      : 'px-2.5 py-1 rounded-lg text-[10px] font-semibold bg-gray-200 text-gray-700';
  });
}

export function flipMobileCard() {
  if (BankingApiService.state.hideCard) {
    showToast('Tarjeta Oculta', 'Desactiva "Ocultar tarjeta" para girarla.', 'alert');
    return;
  }
  document.getElementById('mobile-card-3d-inner').classList.toggle('is-flipped');
}

export function toggleFreezeCard(isFrozen) {
  BankingApiService.state.cardFrozen = isFrozen;
  ['mobile-card-3d-inner', 'web-virtual-card-box'].forEach(id => {
    const card = document.getElementById(id);
    if (card) card.style.opacity = isFrozen ? '0.45' : '1';
  });
  document.querySelectorAll('.freeze-card-toggle').forEach(toggle => { toggle.checked = isFrozen; });
  showToast(
    isFrozen ? 'Tarjeta pausada en pantalla' : 'Tarjeta visible',
    'Este cambio solo se muestra en la vista previa.'
  );
}

export function renderMobileMovements() {
  const list = document.getElementById('mobile-movements-list');
  if (!list) return;

  const filtered = BankingApiService.filterMovements({
    text: document.getElementById('mobile-search-text').value,
    month: document.getElementById('mobile-filter-month').value,
    type: document.getElementById('mobile-filter-type').value,
    min: document.getElementById('mobile-filter-min').value,
    max: document.getElementById('mobile-filter-max').value
  });

  if (!filtered.length) {
    list.innerHTML = `<p class="text-xs text-gray-400 text-center py-6">Sin resultados para tu búsqueda.</p>`;
    return;
  }

  list.innerHTML = filtered.map(m => `
    <div class="py-3 flex items-center justify-between gap-2">
      <div class="min-w-0">
        <p class="text-xs font-semibold text-carbon truncate">${m.desc}</p>
        <p class="text-[10px] font-mono text-gray-400">${m.date} · ${m.category}</p>
      </div>
      <span class="font-mono text-xs font-bold shrink-0 ${m.type === 'in' ? 'text-emerald-600' : 'text-carbon'}">
        ${m.type === 'in' ? '+' : '-'}${formatCLP(m.amount)}
      </span>
    </div>
  `).join('');
}
