import { BankingApiService } from '../services/api.service.js';
import { formatCLP } from '../utils/formatters.js';
import { exportStatementToExcel, exportReceiptToExcel } from '../utils/excel.export.js';
import { showToast } from '../components/toast.js';
import { regenerateAllQRCodes } from '../components/qr.js';
import { renderWebMovements } from './web.view.js';
import { renderMobileMovements } from './mobile.view.js';

let mobileTransferMode = 'third';
let pendingTransfer = null;
let lastReceipt = null;

export function updateBalanceDisplays() {
  const text = BankingApiService.state.hideBalance ? '$ •••••••' : formatCLP(BankingApiService.state.balance);
  document.querySelectorAll('[data-balance-display]').forEach(el => { el.textContent = text; });
  const eyeBtn = document.getElementById('web-eye-btn');
  if (eyeBtn) eyeBtn.textContent = BankingApiService.state.hideBalance ? 'Mostrar saldo' : 'Ocultar saldo';
}

export function toggleBalanceVisibility() {
  BankingApiService.state.hideBalance = !BankingApiService.state.hideBalance;
  updateBalanceDisplays();
}

export function toggleHideCard(isHidden) {
  BankingApiService.state.hideCard = isHidden;
  document.querySelectorAll('.hide-card-toggle').forEach(chk => { chk.checked = isHidden; });

  const webOverlay = document.getElementById('web-card-hidden-overlay');
  const mobOverlay = document.getElementById('mobile-card-hidden-overlay');

  if (isHidden) {
    webOverlay.classList.remove('hidden');
    mobOverlay.classList.remove('hidden');
    showToast('Tarjeta Oculta', 'Los datos de tu tarjeta están protegidos.');
  } else {
    webOverlay.classList.add('hidden');
    mobOverlay.classList.add('hidden');
  }
}

export function renderContactsUI() {
  const { contacts, ownAccounts } = BankingApiService.state;

  const carousel = document.getElementById('mobile-contacts-carousel');
  if (carousel) {
    carousel.innerHTML = contacts.map(c => `
      <button onclick="selectContactForTransfer('${c.id}')" class="flex flex-col items-center gap-1 shrink-0 w-16 group">
        <span class="w-11 h-11 rounded-full bg-carbon text-champagne font-bold text-xs flex items-center justify-center border border-champagne/30 group-hover:scale-105 transition">${c.initials}</span>
        <span class="text-[10px] text-slateDark font-medium truncate w-full text-center">${c.name.split(' ')[0]}</span>
      </button>
    `).join('');
  }

  const mobSelect = document.getElementById('mobile-transfer-dest');
  if (mobSelect) {
    const listToUse = mobileTransferMode === 'own' ? ownAccounts : contacts;
    mobSelect.innerHTML = listToUse.map(item => `<option value="${item.id}">${item.name} · ${item.bank}</option>`).join('');
  }

  const webSelect = document.getElementById('web-transfer-dest');
  if (webSelect) {
    webSelect.innerHTML = [...ownAccounts, ...contacts].map(item => `<option value="${item.id}">${item.name} (${item.bank})</option>`).join('');
  }

  const manageList = document.getElementById('manage-contacts-list');
  if (manageList) {
    manageList.innerHTML = contacts.map(c => `
      <div class="py-2.5 flex items-center justify-between">
        <div>
          <p class="font-bold text-carbon">${c.name}</p>
          <p class="text-[11px] font-mono text-gray-500">${c.bank} · ${c.account}</p>
        </div>
        <button onclick="removeContact('${c.id}')" class="text-red-500 hover:underline font-semibold">Eliminar</button>
      </div>
    `).join('');
  }
}

export function setTransferMode(mode) {
  mobileTransferMode = mode;
  const btnThird = document.getElementById('btn-tx-third');
  const btnOwn = document.getElementById('btn-tx-own');
  if (mode === 'third') {
    btnThird.className = 'py-2 rounded-lg text-xs font-bold bg-carbon text-white transition';
    btnOwn.className = 'py-2 rounded-lg text-xs font-semibold text-gray-600 transition';
  } else {
    btnOwn.className = 'py-2 rounded-lg text-xs font-bold bg-carbon text-white transition';
    btnThird.className = 'py-2 rounded-lg text-xs font-semibold text-gray-600 transition';
  }
  renderContactsUI();
}

export function selectContactForTransfer(contactId) {
  setTransferMode('third');
  document.getElementById('mobile-transfer-dest').value = contactId;
  document.getElementById('mobile-transfer-amount').focus();
}

export function initiateTransfer(source) {
  const destId = document.getElementById(source === 'web' ? 'web-transfer-dest' : 'mobile-transfer-dest').value;
  const amount = Number(document.getElementById(source === 'web' ? 'web-transfer-amount' : 'mobile-transfer-amount').value);
  const memo = document.getElementById(source === 'web' ? 'web-transfer-memo' : 'mobile-transfer-memo').value.trim();

  if (!amount || amount <= 0) {
    showToast('Monto inválido', 'Ingresa un monto mayor a $0.', 'alert');
    return;
  }
  if (amount > BankingApiService.state.balance) {
    showToast('Saldo insuficiente', 'El monto supera tu saldo disponible.', 'alert');
    return;
  }

  const allRecipients = [...BankingApiService.state.ownAccounts, ...BankingApiService.state.contacts];
  const recipient = allRecipients.find(r => r.id === destId);
  pendingTransfer = { recipient, amount, memo, source };

  if (recipient.isOwn) {
    executeTransfer();
  } else {
    document.getElementById('modal-2fa-summary').textContent =
      `Vas a transferir ${formatCLP(amount)} a ${recipient.name} (${recipient.bank}).`;
    document.getElementById('modal-transfer-2fa').classList.remove('hidden');
  }
}

export function confirmPendingTransfer() {
  const otp = document.getElementById('tx-otp-code').value.trim();
  if (otp.length < 4) {
    showToast('Clave 2FA inválida', 'Ingresa tu código dinámico.', 'alert');
    return;
  }
  closeModal('modal-transfer-2fa');
  executeTransfer();
}

async function executeTransfer() {
  if (!pendingTransfer) return;
  try {
    const receipt = await BankingApiService.createTransfer(pendingTransfer);
    lastReceipt = receipt;

    document.getElementById(pendingTransfer.source === 'web' ? 'web-transfer-amount' : 'mobile-transfer-amount').value = '';
    document.getElementById(pendingTransfer.source === 'web' ? 'web-transfer-memo' : 'mobile-transfer-memo').value = '';

    refreshAllUI();
    openReceiptModal(receipt);

    const { notifyTransactions, minBalanceThreshold } = BankingApiService.state.alerts;
    if (notifyTransactions) {
      showToast('Aviso de movimiento', 'La actividad se actualizó en esta vista previa.');
    }
    if (BankingApiService.state.balance < minBalanceThreshold) {
      showToast('Alerta de Saldo Mínimo', `Tu saldo bajó de ${formatCLP(minBalanceThreshold)}.`, 'alert');
    }
  } catch (err) {
    showToast('Error', err.message, 'alert');
  } finally {
    pendingTransfer = null;
  }
}

export function openReceiptModal(receipt) {
  document.getElementById('receipt-op-id').textContent = `Operación #${receipt.opId} · ${receipt.date}`;
  document.getElementById('receipt-details').innerHTML = `
    <div class="flex justify-between py-1 border-b border-gray-100"><span class="text-gray-500">Monto</span><span class="font-mono font-bold text-carbon text-sm">${formatCLP(receipt.amount)}</span></div>
    <div class="flex justify-between py-1 border-b border-gray-100"><span class="text-gray-500">Destinatario</span><span class="font-semibold text-carbon">${receipt.recipient.name}</span></div>
    <div class="flex justify-between py-1 border-b border-gray-100"><span class="text-gray-500">Banco / Cuenta</span><span class="font-mono text-carbon">${receipt.recipient.bank} · ${receipt.recipient.account}</span></div>
    <div class="flex justify-between py-1"><span class="text-gray-500">Glosa</span><span class="text-carbon">${receipt.memo}</span></div>
  `;
  document.getElementById('modal-receipt').classList.remove('hidden');
}

export async function shareReceipt() {
  if (!lastReceipt) return;
  const text = `Comprobante Banco Equilibrio · Vista previa
No acredita una transferencia bancaria.
Op: #${lastReceipt.opId}
Destinatario: ${lastReceipt.recipient.name}
Monto: ${formatCLP(lastReceipt.amount)}`;
  if (navigator.share) {
    try { await navigator.share({ title: 'Comprobante Banco Equilibrio · Vista previa', text }); return; } catch (_) {}
  }
  await navigator.clipboard.writeText(text);
  showToast('Comprobante Copiado', 'Listo para compartir por WhatsApp o Correo.');
}

export function downloadReceiptExcel() {
  exportReceiptToExcel(lastReceipt);
}

export function handleDownloadExcel(source) {
  const month = document.getElementById(source === 'web' ? 'web-excel-month' : 'mobile-excel-month').value;
  const items = BankingApiService.filterMovements({ month });
  exportStatementToExcel(items, month);
}

export function openContactModal() { document.getElementById('modal-add-contact').classList.remove('hidden'); }
export function openManageContactsModal() { document.getElementById('modal-manage-contacts').classList.remove('hidden'); }
export function openDownloadModal() {
  regenerateAllQRCodes();
  document.getElementById('modal-download-app').classList.remove('hidden');
}
export function closeModal(id) { document.getElementById(id).classList.add('hidden'); }

export async function saveNewContact() {
  const name = document.getElementById('new-contact-name').value.trim();
  const bank = document.getElementById('new-contact-bank').value;
  const account = document.getElementById('new-contact-account').value.trim();
  if (!name || !account) {
    showToast('Datos incompletos', 'Ingresa nombre y número de cuenta.', 'alert');
    return;
  }
  await BankingApiService.addContact({ name, bank, account });
  document.getElementById('new-contact-name').value = '';
  document.getElementById('new-contact-account').value = '';
  closeModal('modal-add-contact');
  renderContactsUI();
  showToast('Contacto Guardado', `${name} agregado a contactos frecuentes.`);
}

export async function removeContact(id) {
  await BankingApiService.deleteContact(id);
  renderContactsUI();
  showToast('Contacto Eliminado', 'Agenda actualizada.');
}

export async function payUtilityService(serviceName, amount) {
  if (amount > BankingApiService.state.balance) {
    showToast('Saldo insuficiente', 'No tienes saldo suficiente.', 'alert');
    return;
  }
  const receipt = await BankingApiService.createTransfer({
    recipient: { name: serviceName, bank: 'Convenio Servicios', account: 'Pago Automático', isOwn: true },
    amount,
    memo: 'Pago Servicio Digital'
  });
  lastReceipt = receipt;
  refreshAllUI();
  openReceiptModal(receipt);
}

export function syncAlertsFromUI(txEnabled, minVal) {
  if (txEnabled !== null) {
    BankingApiService.state.alerts.notifyTransactions = txEnabled;
    document.querySelectorAll('.alert-tx-toggle').forEach(el => { el.checked = txEnabled; });
    showToast('Preferencia Guardada', 'La configuración se aplica durante esta sesión.');
  }
  if (minVal !== null) {
    BankingApiService.state.alerts.minBalanceThreshold = Number(minVal);
    document.getElementById('web-min-balance-input').value = minVal;
    document.getElementById('mobile-min-balance-input').value = minVal;
  }
}

export function saveMinBalance(source) {
  const val = document.getElementById(source === 'web' ? 'web-min-balance-input' : 'mobile-min-balance-input').value;
  syncAlertsFromUI(null, val);
  showToast('Umbral Actualizado', `Se mostrará un aviso en esta vista previa si el saldo baja de ${formatCLP(val)}.`);
}

export function refreshAllUI() {
  updateBalanceDisplays();
  renderMobileMovements();
  renderWebMovements();
  renderContactsUI();
}
