function getDefaultAppMobileUrl() {
  const url = new URL(window.location.href);
  url.searchParams.set('app', '1');
  return url.toString();
}

function renderQRCodeInElement(elementId, urlText, size) {
  const container = document.getElementById(elementId);
  if (!container || typeof QRCode === 'undefined') return;
  container.innerHTML = '';
  new QRCode(container, {
    text: urlText,
    width: size,
    height: size,
    colorDark: '#121417',
    colorLight: '#ffffff',
    correctLevel: QRCode.CorrectLevel.M
  });
}

export function regenerateAllQRCodes() {
  const inputEl = document.getElementById('qr-custom-url');
  const targetUrl = (inputEl && inputEl.value.trim()) ? inputEl.value.trim() : getDefaultAppMobileUrl();
  if (inputEl && !inputEl.value.trim()) inputEl.value = targetUrl;

  renderQRCodeInElement('banner-qrcode', targetUrl, 120);
  renderQRCodeInElement('modal-qrcode', targetUrl, 160);
}
