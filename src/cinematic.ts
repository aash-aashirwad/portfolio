interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
}

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');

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

const initializePointerAura = (): void => {
  const aura = document.querySelector<HTMLElement>('[data-pointer-aura]');
  if (!aura || reduceMotion.matches || !finePointer.matches) return;

  let frame = 0;
  let x = -400;
  let y = -400;
  const render = (): void => {
    aura.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    aura.classList.add('is-visible');
    frame = 0;
  };

  window.addEventListener('pointermove', (event) => {
    x = event.clientX;
    y = event.clientY;
    if (!frame) frame = window.requestAnimationFrame(render);
  }, { passive: true });
  document.documentElement.addEventListener('mouseleave', () => aura.classList.remove('is-visible'));
};

const initializeTilt = (): void => {
  if (reduceMotion.matches || !finePointer.matches) return;

  document.querySelectorAll<HTMLElement>('[data-tilt]').forEach((element) => {
    element.addEventListener('pointermove', (event) => {
      const bounds = element.getBoundingClientRect();
      const x = (event.clientX - bounds.left) / bounds.width;
      const y = (event.clientY - bounds.top) / bounds.height;
      element.style.setProperty('--tilt-x', `${(0.5 - y) * 2.4}deg`);
      element.style.setProperty('--tilt-y', `${(x - 0.5) * 2.4}deg`);
      element.style.setProperty('--spot-x', `${x * 100}%`);
      element.style.setProperty('--spot-y', `${y * 100}%`);
    });
    element.addEventListener('pointerleave', () => {
      element.style.setProperty('--tilt-x', '0deg');
      element.style.setProperty('--tilt-y', '0deg');
      element.style.setProperty('--spot-x', '50%');
      element.style.setProperty('--spot-y', '50%');
    });
  });
};

const initializeHeroStatus = (): void => {
  const status = document.querySelector<HTMLElement>('[data-hero-status]');
  if (!status || reduceMotion.matches) return;

  const messages = ['03 PROJECTS INDEXED', 'SOURCES CONNECTED', 'OPEN TO WORK'];
  let index = 0;
  window.setInterval(() => {
    if (document.hidden) return;
    index = (index + 1) % messages.length;
    status.textContent = messages[index];
    status.animate(
      [{ opacity: 0, transform: 'translateY(4px)' }, { opacity: 1, transform: 'translateY(0)' }],
      { duration: 280, easing: 'ease-out' }
    );
  }, 2800);
};

const colorChannels = (color: string): string => {
  const hex = color.trim().match(/^#([\da-f]{6})$/i)?.[1];
  if (!hex) return '156, 230, 185';
  return [0, 2, 4].map((offset) => Number.parseInt(hex.slice(offset, offset + 2), 16)).join(', ');
};

const initializeNeuralCanvas = (): void => {
  const canvas = document.querySelector<HTMLCanvasElement>('[data-neural-canvas]');
  const hero = canvas?.closest<HTMLElement>('.hero');
  if (!(canvas instanceof HTMLCanvasElement) || !hero) return;
  const context = canvas.getContext('2d');
  if (!context) return;

  let width = 0;
  let height = 0;
  let particles: Particle[] = [];
  let animationFrame = 0;
  let inView = true;
  let accent = colorChannels(getComputedStyle(document.documentElement).getPropertyValue('--accent'));
  const pointer = { x: 0, y: 0, active: false };

  const makeParticles = (): void => {
    const count = width < 600 ? 18 : Math.min(38, Math.floor(width / 30));
    particles = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.16,
      vy: (Math.random() - 0.5) * 0.16
    }));
  };

  const resize = (): void => {
    const bounds = hero.getBoundingClientRect();
    const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
    width = Math.max(1, bounds.width);
    height = Math.max(1, bounds.height);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    makeParticles();
    if (reduceMotion.matches) draw(false);
  };

  const draw = (move = true): void => {
    context.clearRect(0, 0, width, height);
    const connectionDistance = width < 600 ? 105 : 145;

    particles.forEach((particle, index) => {
      if (move) {
        particle.x += particle.vx;
        particle.y += particle.vy;
        if (particle.x < -10) particle.x = width + 10;
        if (particle.x > width + 10) particle.x = -10;
        if (particle.y < -10) particle.y = height + 10;
        if (particle.y > height + 10) particle.y = -10;

        if (pointer.active) {
          const dx = pointer.x - particle.x;
          const dy = pointer.y - particle.y;
          const distance = Math.hypot(dx, dy);
          if (distance > 1 && distance < 170) {
            particle.x -= (dx / distance) * 0.22;
            particle.y -= (dy / distance) * 0.22;
          }
        }
      }

      for (let next = index + 1; next < particles.length; next += 1) {
        const other = particles[next];
        const distance = Math.hypot(particle.x - other.x, particle.y - other.y);
        if (distance >= connectionDistance) continue;
        context.beginPath();
        context.moveTo(particle.x, particle.y);
        context.lineTo(other.x, other.y);
        context.strokeStyle = `rgba(${accent}, ${(1 - distance / connectionDistance) * 0.17})`;
        context.lineWidth = 0.7;
        context.stroke();
      }

      context.beginPath();
      context.arc(particle.x, particle.y, index % 5 === 0 ? 2 : 1.15, 0, Math.PI * 2);
      context.fillStyle = `rgba(${accent}, ${index % 5 === 0 ? 0.48 : 0.25})`;
      context.fill();
    });
  };

  const animate = (): void => {
    animationFrame = 0;
    if (!inView || document.hidden || reduceMotion.matches) return;
    draw();
    animationFrame = window.requestAnimationFrame(animate);
  };

  const start = (): void => {
    if (!animationFrame && inView && !document.hidden && !reduceMotion.matches) {
      animationFrame = window.requestAnimationFrame(animate);
    }
  };

  hero.addEventListener('pointermove', (event) => {
    const bounds = hero.getBoundingClientRect();
    pointer.x = event.clientX - bounds.left;
    pointer.y = event.clientY - bounds.top;
    pointer.active = true;
  }, { passive: true });
  hero.addEventListener('pointerleave', () => { pointer.active = false; });
  document.addEventListener('visibilitychange', start);
  new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    if (inView) start();
  }).observe(hero);
  new MutationObserver(() => {
    accent = colorChannels(getComputedStyle(document.documentElement).getPropertyValue('--accent'));
    if (reduceMotion.matches) draw(false);
  }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  new ResizeObserver(resize).observe(hero);
  resize();
  start();
};

export const initializeCinematicExperience = (): void => {
  initializeScrollProgress();
  initializePointerAura();
  initializeTilt();
  initializeHeroStatus();
  initializeNeuralCanvas();
};
