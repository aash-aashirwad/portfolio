export const initializeCommandPalette = (): void => {
  const dialog = document.getElementById('command-palette');
  const trigger = document.getElementById('command-trigger');
  const input = document.getElementById('command-input');
  const empty = document.getElementById('command-empty');
  if (!(dialog instanceof HTMLDialogElement) || !(trigger instanceof HTMLButtonElement)) return;
  if (!(input instanceof HTMLInputElement) || !empty) return;

  const items = Array.from(dialog.querySelectorAll<HTMLButtonElement>('[data-command]'));
  let activeItem: HTMLButtonElement | null = null;

  input.setAttribute('role', 'combobox');
  input.setAttribute('aria-autocomplete', 'list');
  input.setAttribute('aria-controls', 'command-list');
  input.setAttribute('aria-expanded', 'false');
  dialog.querySelector('#command-list')?.setAttribute('role', 'listbox');
  items.forEach((item, index) => {
    item.id = `command-option-${index}`;
    item.setAttribute('role', 'option');
    item.setAttribute('aria-selected', 'false');
  });

  const visibleItems = (): HTMLButtonElement[] => items.filter((item) => !item.hidden);

  const setActive = (item: HTMLButtonElement | null): void => {
    items.forEach((candidate) => {
      const isActive = candidate === item;
      candidate.classList.toggle('is-active', isActive);
      candidate.setAttribute('aria-selected', String(isActive));
    });
    activeItem = item;
    if (item) input.setAttribute('aria-activedescendant', item.id);
    else input.removeAttribute('aria-activedescendant');
    item?.scrollIntoView({ block: 'nearest' });
  };

  const filterItems = (): void => {
    const query = input.value.trim().toLowerCase();
    items.forEach((item) => {
      const searchable = `${item.textContent ?? ''} ${item.dataset.keywords ?? ''}`.toLowerCase();
      item.hidden = query.length > 0 && !searchable.includes(query);
    });
    empty.hidden = visibleItems().length > 0;
    setActive(visibleItems()[0] ?? null);
  };

  const openPalette = (): void => {
    if (dialog.open) return;
    input.value = '';
    filterItems();
    dialog.showModal();
    input.setAttribute('aria-expanded', 'true');
    input.focus();
  };

  const navigate = (selector: string): void => {
    const target = document.querySelector<HTMLElement>(selector);
    if (!target) return;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    dialog.close();
    history.replaceState(null, '', selector);
    target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
    target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
    target.addEventListener('blur', () => target.removeAttribute('tabindex'), { once: true });
  };

  const runCommand = (item: HTMLButtonElement): void => {
    const command = item.dataset.command;
    if (command === 'navigate' && item.dataset.target) {
      navigate(item.dataset.target);
      return;
    }

    dialog.close();
    if (command === 'copy-email') {
      document.getElementById('copy-email')?.click();
    } else if (command === 'download-resume') {
      const link = document.createElement('a');
      link.href = '/Ashirbad-Mishra-Resume.pdf';
      link.download = 'Ashirbad-Mishra-Resume.pdf';
      document.body.appendChild(link);
      link.click();
      link.remove();
    } else if (command === 'toggle-theme') {
      document.getElementById('theme-toggle')?.click();
    }
  };

  trigger.addEventListener('click', openPalette);

  document.addEventListener('keydown', (event) => {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      if (dialog.open) dialog.close();
      else openPalette();
    }
  });

  input.addEventListener('input', filterItems);
  input.addEventListener('keydown', (event) => {
    const visible = visibleItems();
    const currentIndex = activeItem ? visible.indexOf(activeItem) : -1;

    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      if (visible.length === 0) return;
      const direction = event.key === 'ArrowDown' ? 1 : -1;
      const nextIndex = (currentIndex + direction + visible.length) % visible.length;
      setActive(visible[nextIndex]);
    } else if (event.key === 'Enter') {
      event.preventDefault();
      activeItem?.click();
    }
  });

  items.forEach((item) => {
    item.addEventListener('pointermove', () => setActive(item));
    item.addEventListener('click', () => runCommand(item));
  });

  dialog.addEventListener('close', () => input.setAttribute('aria-expanded', 'false'));

  dialog.addEventListener('click', (event) => {
    if (event.target !== dialog) return;
    const bounds = dialog.getBoundingClientRect();
    const inside = event.clientX >= bounds.left && event.clientX <= bounds.right
      && event.clientY >= bounds.top && event.clientY <= bounds.bottom;
    if (!inside) dialog.close();
  });
};
