type Theme = 'light' | 'dark';

const getElement = <T extends HTMLElement>(id: string): T => {
  const element = document.getElementById(id);
  if (!element) throw new Error(`Missing required element: #${id}`);
  return element as T;
};

const root = document.documentElement;

const header = getElement<HTMLElement>('site-header');
const themeToggle = getElement<HTMLButtonElement>('theme-toggle');
const themeColor = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
const menuToggle = getElement<HTMLButtonElement>('menu-toggle');
const navLinks = getElement<HTMLElement>('nav-links');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

if (!themeColor) throw new Error('Missing theme color metadata');

const updateThemeControl = (): void => {
  const isDark = root.dataset.theme !== 'light';
  const nextTheme: Theme = isDark ? 'light' : 'dark';
  const label = `Switch to ${nextTheme} mode`;
  themeToggle.setAttribute('aria-label', label);
  themeToggle.setAttribute('title', label);
  themeColor.setAttribute('content', isDark ? '#0b100d' : '#f5f5f0');
};

updateThemeControl();

themeToggle.addEventListener('click', () => {
  const nextTheme: Theme = root.dataset.theme === 'light' ? 'dark' : 'light';
  root.dataset.theme = nextTheme;
  updateThemeControl();
  try {
    localStorage.setItem('portfolio-theme', nextTheme);
  } catch {
    // The selected theme still applies when storage is unavailable.
  }
});

const closeMenu = (): void => {
  navLinks.classList.remove('is-open');
  header.classList.remove('menu-open');
  menuToggle.setAttribute('aria-expanded', 'false');
  menuToggle.setAttribute('aria-label', 'Open navigation menu');
};

menuToggle.addEventListener('click', () => {
  const willOpen = menuToggle.getAttribute('aria-expanded') !== 'true';
  navLinks.classList.toggle('is-open', willOpen);
  header.classList.toggle('menu-open', willOpen);
  menuToggle.setAttribute('aria-expanded', String(willOpen));
  menuToggle.setAttribute('aria-label', willOpen ? 'Close navigation menu' : 'Open navigation menu');
});

navLinks.querySelectorAll('a').forEach((link) => link.addEventListener('click', closeMenu));

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
    closeMenu();
    menuToggle.focus();
  }
});

document.addEventListener('click', (event) => {
  if (event.target instanceof Node && !header.contains(event.target)) closeMenu();
});

window.addEventListener('resize', () => {
  if (window.innerWidth > 800) closeMenu();
});

const updateHeader = (): void => {
  header.classList.toggle('scrolled', window.scrollY > 12);
};
updateHeader();
window.addEventListener('scroll', updateHeader, { passive: true });

const revealItems = document.querySelectorAll<HTMLElement>('.reveal');
if ('IntersectionObserver' in window && !reduceMotion.matches) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -40px' });
  revealItems.forEach((item) => revealObserver.observe(item));
} else {
  revealItems.forEach((item) => item.classList.add('is-visible'));
}

const sections = document.querySelectorAll<HTMLElement>('main section[id]');
const navigationItems = document.querySelectorAll<HTMLAnchorElement>('.nav-link');
if ('IntersectionObserver' in window) {
  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      navigationItems.forEach((link) => {
        const isCurrent = link.getAttribute('href') === `#${entry.target.id}`;
        if (isCurrent) link.setAttribute('aria-current', 'true');
        else link.removeAttribute('aria-current');
      });
    });
  }, { rootMargin: '-25% 0px -60%', threshold: 0 });
  sections.forEach((section) => sectionObserver.observe(section));
}

const copyButton = getElement<HTMLButtonElement>('copy-email');
const copyLabel = getElement<HTMLSpanElement>('copy-email-label');
const copyStatus = getElement<HTMLSpanElement>('copy-status');
let copyResetTimer = 0;

const fallbackCopy = (text: string): void => {
  const textArea = document.createElement('textarea');
  textArea.value = text;
  textArea.setAttribute('readonly', '');
  textArea.style.position = 'fixed';
  textArea.style.opacity = '0';
  document.body.appendChild(textArea);
  textArea.select();
  const copied = document.execCommand('copy');
  textArea.remove();
  if (!copied) throw new Error('Copy command was unavailable');
};

copyButton.addEventListener('click', async () => {
  const email = copyButton.dataset.email;
  if (!email) return;

  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(email);
    } else {
      fallbackCopy(email);
    }
    copyLabel.textContent = 'Email copied';
    copyStatus.textContent = 'Email address copied to clipboard.';
  } catch {
    copyLabel.textContent = email;
    copyStatus.textContent = `Copy this email address: ${email}`;
  }

  window.clearTimeout(copyResetTimer);
  copyResetTimer = window.setTimeout(() => {
    copyLabel.textContent = 'Copy email';
    copyStatus.textContent = '';
  }, 3000);
});

getElement<HTMLSpanElement>('current-year').textContent = String(new Date().getFullYear());
