const initializeScrollProgress = (): void => {
  const progress = document.querySelector<HTMLElement>('[data-scroll-progress]');
  if (!progress) return;

  let frame = 0;
  const update = (): void => {
    const available = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = available > 0 ? Math.min(1, Math.max(0, window.scrollY / available)) : 0;
    progress.style.transform = `scaleX(${ratio})`;
    frame = 0;
  };
  const requestUpdate = (): void => {
    if (!frame) frame = window.requestAnimationFrame(update);
  };

  update();
  window.addEventListener('scroll', requestUpdate, { passive: true });
  window.addEventListener('resize', requestUpdate, { passive: true });
};

const initializeCompanion = (): void => {
  const button = document.querySelector<HTMLButtonElement>('[data-companion]');
  const message = document.querySelector<HTMLElement>('[data-companion-message]');
  if (!button || !message) return;

  const messages = [
    'Three systems. Real trade-offs. Open a project and inspect the architecture.',
    'LoopGate pauses for a human before the agent continues.',
    'Ctrl or Command + K is the fastest way around.',
    'Your idea plus 60 seconds makes a useful first brief.'
  ];
  let index = 0;

  button.addEventListener('click', () => {
    index = (index + 1) % messages.length;
    message.textContent = messages[index];
    button.setAttribute('aria-label', `Bit says: ${messages[index]} Activate for another note.`);
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      button.animate(
        [{ transform: 'translateY(0)' }, { transform: 'translateY(-5px)' }, { transform: 'translateY(0)' }],
        { duration: 260, easing: 'ease-out' }
      );
    }
  });
};

export const initializePixelExperience = (): void => {
  initializeScrollProgress();
  initializeCompanion();
};
