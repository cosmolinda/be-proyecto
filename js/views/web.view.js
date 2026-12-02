import { BankingApiService, virtualCardsData } from '../services/api.service.js';
import { formatCLP } from '../utils/formatters.js';
import { showToast } from '../components/toast.js';
import { selectMobileCard } from './mobile.view.js';

export function switchExperience(mode) {
  const webEl = document.getElementById('experience-web');
  const mobEl = document.getElementById('experience-mobile');
  const btnWeb = document.getElementById('btn-mode-web');
  const btnMob = document.getElementById('btn-mode-mobile');

  if (mode === 'web') {
    syncUserProfileDisplays();
    webEl.classList.remove('hidden');
    mobEl.classList.add('hidden');
    btnWeb.className = 'px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all bg-champagne text-carbon shadow';
    btnMob.className = 'px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all text-gray-300 hover:text-white';
  } else {
    webEl.classList.add('hidden');
    mobEl.classList.remove('hidden');
    btnMob.className = 'px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all bg-champagne text-carbon shadow';
    btnWeb.className = 'px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all text-gray-300 hover:text-white';
  }
}

export function showWebSubView(subView) {
  const landing = document.getElementById('web-landing-view');
  const onboarding = document.getElementById('web-onboarding-view');
  const portal = document.getElementById('web-portal-view');

  const publicLinks = document.getElementById('web-public-links');
  const btnDownload = document.getElementById('btn-header-download');
  const btnPortal = document.getElementById('btn-web-portal');

  landing.classList.add('hidden');
  onboarding.classList.add('hidden');
  portal.classList.add('hidden');

  if (subView === 'landing') {
    landing.classList.remove('hidden');
    publicLinks.classList.remove('hidden');
    btnDownload.classList.remove('hidden');
    btnPortal.classList.remove('hidden');
  } else if (subView === 'onboarding') {
    onboarding.classList.remove('hidden');
    publicLinks.classList.remove('hidden');
    btnDownload.classList.remove('hidden');
    btnPortal.classList.remove('hidden');
    document.getElementById('onboarding-step-1').classList.remove('hidden');
    document.getElementById('onboarding-success').classList.add('hidden');
  } else if (subView === 'portal') {
    portal.classList.remove('hidden');
    publicLinks.classList.add('hidden');
    btnDownload.classList.add('hidden');
    btnPortal.classList.add('hidden');
  }
}

export function highlightOnboardingCard(index) {
  [0, 1, 2].forEach(i => {
    const opt = document.getElementById('ob-card-opt-' + i);
    if (!opt) return;
    opt.className = i === index
      ? 'cursor-pointer border-2 border-carbon bg-alabaster rounded-2xl p-3.5 flex flex-col justify-between transition shadow-sm'
      : 'cursor-pointer border border-gray-200 bg-white rounded-2xl p-3.5 flex flex-col justify-between transition';
  });
}

export function submitAccountAndCardRequest() {
  const chosenRadio = document.querySelector('input[name="ob-card-choice"]:checked');
  const cardIndex = chosenRadio ? Number(chosenRadio.value) : 0;

  BankingApiService.state.selectedCardIndex = cardIndex;
  syncUserProfileDisplays();
  selectMobileCard(cardIndex);

  const cardName = virtualCardsData[cardIndex].name;
  document.getElementById('onboarding-step-1').classList.add('hidden');
  document.getElementById('onboarding-success').classList.remove('hidden');
  document.getElementById('onboarding-summary-text').textContent =
    `Diseño seleccionado: ${cardName}. Tu preferencia se conservará durante esta sesión.`;

  showToast('Diseño actualizado', `Seleccionaste ${cardName}.`);
}

export function syncUserProfileDisplays() {
  const { userName, userId, selectedCardIndex, cardFrozen } = BankingApiService.state;
  const firstName = userName.split(' ')[0];
  const initials = userName.split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase();
  const cardInfo = virtualCardsData[selectedCardIndex];

  document.querySelectorAll('[data-user-card-name]').forEach(el => { el.textContent = userName.toUpperCase(); });
  document.querySelectorAll('[data-user-signature]').forEach(el => { el.textContent = userName; });

  document.getElementById('web-login-user-display').value = `${userId} · ${userName}`;
  document.getElementById('web-welcome-title').textContent = `Hola, ${userName}`;
  document.getElementById('mobile-lock-greeting').textContent = `Hola, ${firstName}`;
  document.getElementById('mobile-header-greeting').textContent = `Hola, ${firstName}`;
  document.getElementById('mobile-user-initials').textContent = initials;

  document.getElementById('web-card-tier-badge').textContent = cardInfo.name;
  document.getElementById('web-card-number-display').textContent = cardInfo.number;
  const webCard = document.getElementById('web-virtual-card-box');
  webCard.className = `relative rounded-2xl ${cardInfo.bgClass} p-5 transition-all duration-300 overflow-hidden`;
  webCard.style.opacity = cardFrozen ? '0.45' : '1';
  const mobileCard = document.getElementById('mobile-card-3d-inner');
  if (mobileCard) mobileCard.style.opacity = cardFrozen ? '0.45' : '1';
  document.querySelectorAll('.freeze-card-toggle').forEach(toggle => { toggle.checked = cardFrozen; });

  [0, 1, 2].forEach(i => {
    const button = document.getElementById(`web-card-btn-${i}`);
    if (!button) return;
    button.className = i === selectedCardIndex
      ? 'px-2.5 py-1 rounded-lg text-[10px] font-semibold bg-carbon text-white'
      : 'px-2.5 py-1 rounded-lg text-[10px] font-semibold bg-gray-200 text-gray-700';
  });
}

export function selectWebCard(index) {
  if (!virtualCardsData[index]) return;
  BankingApiService.state.selectedCardIndex = index;
  selectMobileCard(index);
  syncUserProfileDisplays();
}

export function verifyWeb2FA(onSuccessCallback) {
  const code = document.getElementById('web-otp-input').value.trim();
  if (code !== '482910') {
    showToast('Clave temporal incorrecta', 'Usa la clave indicada en pantalla. No ingreses claves reales.', 'alert');
    return;
  }
  document.getElementById('web-2fa-gate').classList.add('hidden');
  document.getElementById('web-dashboard-content').classList.remove('hidden');
  if (typeof onSuccessCallback === 'function') onSuccessCallback();
  showToast('Sesión iniciada', 'Vista previa local: no se conecta con servicios bancarios.');
}

export function logoutWebPortal() {
  document.getElementById('web-2fa-gate').classList.remove('hidden');
  document.getElementById('web-dashboard-content').classList.add('hidden');
  showWebSubView('landing');
}

export function renderWebMovements() {
  const tbody = document.getElementById('web-movements-tbody');
  if (!tbody) return;

  const filtered = BankingApiService.filterMovements({
    text: document.getElementById('web-search-text').value,
    month: 'ALL',
    type: document.getElementById('web-filter-type').value,
    min: document.getElementById('web-filter-min').value,
    max: document.getElementById('web-filter-max').value
  });

  if (!filtered.length) {
    tbody.innerHTML = `<tr><td colspan="4" class="py-6 text-center text-xs text-gray-400">Sin movimientos encontrados.</td></tr>`;
    return;
  }

  tbody.innerHTML = filtered.map(m => `
    <tr class="hover:bg-alabaster/80 transition">
      <td class="py-3 px-2 text-xs text-gray-500 font-mono">${m.date}</td>
      <td class="py-3 px-2 text-xs font-semibold text-carbon">${m.desc}</td>
      <td class="py-3 px-2"><span class="px-2.5 py-0.5 rounded-full text-[11px] bg-gray-100 text-gray-600">${m.category}</span></td>
      <td class="py-3 px-2 text-right font-mono text-xs font-bold ${m.type === 'in' ? 'text-emerald-600' : 'text-carbon'}">
        ${m.type === 'in' ? '+' : '-'}${formatCLP(m.amount)}
      </td>
    </tr>
  `).join('');
}
