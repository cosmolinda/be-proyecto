export function setupInteractive3DCards() {
  document.querySelectorAll('.interactive-3d-card').forEach(scene => {
    const tiltEl = scene.querySelector('.card-3d-tilt');
    const sheenEls = scene.querySelectorAll('.card-sheen');

    const handleMove = (clientX, clientY) => {
      const rect = scene.getBoundingClientRect();
      const x = (clientX - rect.left) / rect.width;
      const y = (clientY - rect.top) / rect.height;
      const rotateY = (x - 0.5) * 24;
      const rotateX = (0.5 - y) * 20;

      tiltEl.style.transform = `rotateX(${rotateX.toFixed(1)}deg) rotateY(${rotateY.toFixed(1)}deg) scale3d(1.02, 1.02, 1.02)`;
      sheenEls.forEach(s => {
        s.style.transform = `translateX(${((x - 0.5) * 35).toFixed(1)}%)`;
      });
    };

    const resetMove = () => {
      tiltEl.style.transform = 'rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';
      sheenEls.forEach(s => {
        s.style.transform = 'translateX(0%)';
      });
    };

    scene.addEventListener('touchmove', (e) => {
      if (e.touches.length > 0) {
        handleMove(e.touches[0].clientX, e.touches[0].clientY);
      }
    }, { passive: true });
    scene.addEventListener('touchend', resetMove);

    scene.addEventListener('pointermove', (e) => handleMove(e.clientX, e.clientY));
    scene.addEventListener('pointerleave', resetMove);
  });
}

export function toggleSingleStudioCard(sceneEl) {
  const flipEl = sceneEl.querySelector('.studio-flip-target');
  if (flipEl) flipEl.classList.toggle('is-flipped');
}

export function flipAllStudioCards() {
  const allCards = document.querySelectorAll('.studio-flip-target');
  const anyNotFlipped = Array.from(allCards).some(c => !c.classList.contains('is-flipped'));
  allCards.forEach(card => {
    if (anyNotFlipped) card.classList.add('is-flipped');
    else card.classList.remove('is-flipped');
  });
}
