import { setupInteractive3DCards, toggleSingleStudioCard, flipAllStudioCards } from './components/cards3d.js';
import { regenerateAllQRCodes } from './components/qr.js';
import {
  switchExperience,
  showWebSubView,
  highlightOnboardingCard,
  submitAccountAndCardRequest,
  selectWebCard,
  verifyWeb2FA,
  logoutWebPortal,
  renderWebMovements
} from './views/web.view.js';
import {
  triggerBiometricAuth,
  unlockMobileApp,
  lockMobileApp,
  switchMobileTab,
  selectMobileCard,
  flipMobileCard,
  toggleFreezeCard,
  renderMobileMovements
} from './views/mobile.view.js';
import {
  toggleBalanceVisibility,
  toggleHideCard,
  setTransferMode,
  selectContactForTransfer,
  initiateTransfer,
  confirmPendingTransfer,
  shareReceipt,
  downloadReceiptExcel,
  handleDownloadExcel,
  openContactModal,
  openManageContactsModal,
  openDownloadModal,
  closeModal,
  saveNewContact,
  removeContact,
  payUtilityService,
  syncAlertsFromUI,
  saveMinBalance,
  refreshAllUI
} from './views/operations.view.js';

// Exponer en window las funciones invocadas desde atributos HTML (onclick, onchange, oninput)
Object.assign(window, {
  switchExperience,
  showWebSubView,
  toggleSingleStudioCard,
  flipAllStudioCards,
  regenerateAllQRCodes,
  highlightOnboardingCard,
  submitAccountAndCardRequest,
  selectWebCard,
  verifyWeb2FA: () => verifyWeb2FA(refreshAllUI),
  logoutWebPortal,
  renderWebMovements,
  triggerBiometricAuth: (method) => triggerBiometricAuth(method, refreshAllUI),
  unlockMobileApp: (method) => unlockMobileApp(method, refreshAllUI),
  lockMobileApp,
  switchMobileTab,
  selectMobileCard,
  flipMobileCard,
  toggleFreezeCard,
  renderMobileMovements,
  toggleBalanceVisibility,
  toggleHideCard,
  setTransferMode,
  selectContactForTransfer,
  initiateTransfer,
  confirmPendingTransfer,
  shareReceipt,
  downloadReceiptExcel,
  handleDownloadExcel,
  openContactModal,
  openManageContactsModal,
  openDownloadModal,
  closeModal,
  saveNewContact,
  removeContact,
  payUtilityService,
  syncAlertsFromUI,
  saveMinBalance
});

// Inicialización al cargar el DOM
document.addEventListener('DOMContentLoaded', () => {
  setupInteractive3DCards();
  regenerateAllQRCodes();
  refreshAllUI();

  // Si se abre mediante el código QR (?app=1), activa la vista móvil a pantalla completa
  const params = new URLSearchParams(window.location.search);
  if (params.get('app') === '1') {
    switchExperience('mobile');
    const frame = document.getElementById('mobile-device-frame');
    const container = document.getElementById('experience-mobile');
    container.className = 'min-h-[calc(100vh-49px)] bg-carbon flex items-stretch justify-center';
    frame.className = 'w-full max-w-md min-h-[calc(100vh-49px)] bg-alabaster relative overflow-hidden flex flex-col';
  }
});
