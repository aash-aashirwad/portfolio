interface RepositoryStats {
  stars: number;
  forks: number;
  pushedAt: string | null;
}

interface ProjectStatsFile {
  repositories: Record<string, RepositoryStats>;
}

const dateFormatter = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
  timeZone: 'UTC'
});

const isRecord = (value: unknown): value is Record<string, unknown> => (
  typeof value === 'object' && value !== null
);

const isCount = (value: unknown): value is number => (
  typeof value === 'number' && Number.isInteger(value) && value >= 0
);

const isStatsFile = (value: unknown): value is ProjectStatsFile => {
  if (!isRecord(value) || !isRecord(value.repositories)) return false;
  return Object.entries(value.repositories).every(([repository, stats]) => (
    /^[\w.-]+\/[\w.-]+$/.test(repository)
    && isRecord(stats)
    && isCount(stats.stars)
    && isCount(stats.forks)
    && (stats.pushedAt === null || (
      typeof stats.pushedAt === 'string' && !Number.isNaN(Date.parse(stats.pushedAt))
    ))
  ));
};

const createMetric = (value: number, label: string): HTMLSpanElement => {
  const metric = document.createElement('span');
  const count = document.createElement('strong');
  metric.className = 'project-stat';
  count.textContent = value.toLocaleString('en-IN');
  metric.append(count, document.createTextNode(` ${label}`));
  return metric;
};

const renderRepository = (container: HTMLDivElement, repository: RepositoryStats): void => {
  const items: HTMLElement[] = [
    createMetric(repository.stars, 'stars'),
    createMetric(repository.forks, 'forks')
  ];

  if (repository.pushedAt) {
    const updated = document.createElement('time');
    updated.dateTime = repository.pushedAt;
    updated.textContent = `Updated ${dateFormatter.format(new Date(repository.pushedAt))}`;
    items.push(updated);
  }

  container.classList.remove('has-error');
  container.replaceChildren(...items);
};

const showUnavailable = (container: HTMLDivElement): void => {
  container.classList.add('has-error');
  container.textContent = 'GitHub stats unavailable';
};

export const initializeProjectStats = async (): Promise<void> => {
  const containers = new Map<string, HTMLDivElement>();

  document.querySelectorAll<HTMLDetailsElement>('.project-timeline[data-repository]').forEach((timeline) => {
    const repository = timeline.dataset.repository;
    if (!repository || !/^[\w.-]+\/[\w.-]+$/.test(repository) || containers.has(repository)) return;

    const container = document.createElement('div');
    container.className = 'project-stats mono';
    container.setAttribute('aria-label', 'GitHub repository statistics');
    container.textContent = 'Loading GitHub stats…';
    timeline.before(container);
    containers.set(repository, container);
  });

  if (containers.size === 0) return;

  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 10000);

  try {
    const response = await fetch('/project-stats.json', {
      signal: controller.signal,
      headers: { Accept: 'application/json' }
    });
    if (!response.ok) throw new Error(`Stats feed returned ${response.status}`);

    const data: unknown = await response.json();
    if (!isStatsFile(data)) throw new Error('Stats feed returned an unexpected format');

    containers.forEach((container, repository) => {
      const stats = data.repositories[repository];
      if (stats) renderRepository(container, stats);
      else showUnavailable(container);
    });
  } catch {
    containers.forEach(showUnavailable);
  } finally {
    window.clearTimeout(timeout);
  }
};
