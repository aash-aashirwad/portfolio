export const initializeArchitecture = (): void => {
  document.querySelectorAll<HTMLElement>('[data-architecture]').forEach((architecture) => {
    const nodes = Array.from(architecture.querySelectorAll<HTMLButtonElement>('[data-architecture-node]'));
    const detail = architecture.querySelector<HTMLParagraphElement>('[data-architecture-detail]');
    if (!detail) return;

    nodes.forEach((node) => {
      node.addEventListener('click', () => {
        nodes.forEach((item) => item.setAttribute('aria-pressed', String(item === node)));
        detail.textContent = node.dataset.description ?? '';
      });
    });
  });
};
