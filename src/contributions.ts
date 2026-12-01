type ContributionLevel = 0 | 1 | 2 | 3 | 4;

interface ContributionDay {
  date: string;
  count: number;
  level: ContributionLevel;
}

interface ContributionResponse {
  total: { lastYear: number };
  contributions: ContributionDay[];
}

const API_URL = 'https://github-contributions-api.jogruber.de/v4/aash-aashirwad?y=last';
const monthFormatter = new Intl.DateTimeFormat('en-US', { month: 'short', timeZone: 'UTC' });
const dateFormatter = new Intl.DateTimeFormat('en-US', {
  weekday: 'short',
  month: 'short',
  day: 'numeric',
  year: 'numeric',
  timeZone: 'UTC'
});

const getElement = <T extends HTMLElement>(id: string): T => {
  const element = document.getElementById(id);
  if (!element) throw new Error(`Missing contribution element: #${id}`);
  return element as T;
};

const isRecord = (value: unknown): value is Record<string, unknown> => (
  typeof value === 'object' && value !== null
);

const isContributionResponse = (value: unknown): value is ContributionResponse => {
  if (!isRecord(value) || !isRecord(value.total) || !Array.isArray(value.contributions)) return false;
  if (typeof value.total.lastYear !== 'number' || !Number.isInteger(value.total.lastYear) || value.total.lastYear < 0) return false;
  if (value.contributions.length === 0 || value.contributions.length > 400) return false;

  return value.contributions.every((day) => (
    isRecord(day)
    && typeof day.date === 'string'
    && /^\d{4}-\d{2}-\d{2}$/.test(day.date)
    && !Number.isNaN(Date.parse(`${day.date}T00:00:00Z`))
    && typeof day.count === 'number'
    && Number.isInteger(day.count)
    && day.count >= 0
    && typeof day.level === 'number'
    && Number.isInteger(day.level)
    && day.level >= 0
    && day.level <= 4
  ));
};

const parseDate = (date: string): Date => new Date(`${date}T00:00:00Z`);

const renderGraph = (data: ContributionResponse): void => {
  const graph = getElement<HTMLDivElement>('contribution-graph');
  const months = getElement<HTMLDivElement>('contribution-months');
  const firstWeekday = parseDate(data.contributions[0].date).getUTCDay();
  const cells = document.createDocumentFragment();
  const monthLabels = document.createDocumentFragment();

  for (let index = 0; index < firstWeekday; index += 1) {
    const placeholder = document.createElement('span');
    placeholder.className = 'contribution-day is-placeholder';
    cells.appendChild(placeholder);
  }

  let previousMonth = -1;
  data.contributions.forEach((day, index) => {
    const date = parseDate(day.date);
    const cell = document.createElement('span');
    const contributionLabel = `${day.count} contribution${day.count === 1 ? '' : 's'}`;
    cell.className = 'contribution-day';
    cell.dataset.level = String(day.level);
    cell.title = `${contributionLabel} · ${dateFormatter.format(date)}`;
    cells.appendChild(cell);

    const month = date.getUTCMonth();
    if (month !== previousMonth) {
      const label = document.createElement('span');
      const weekIndex = Math.floor((index + firstWeekday) / 7);
      label.textContent = monthFormatter.format(date);
      label.style.left = `${weekIndex * 16}px`;
      monthLabels.appendChild(label);
      previousMonth = month;
    }
  });

  graph.replaceChildren(cells);
  graph.dataset.loaded = 'true';
  months.replaceChildren(monthLabels);
};

export const loadContributions = async (): Promise<void> => {
  const summary = getElement<HTMLParagraphElement>('contribution-summary');
  const panel = summary.closest('.github-panel');
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 10000);

  try {
    const response = await fetch(API_URL, {
      signal: controller.signal,
      headers: { Accept: 'application/json' }
    });
    if (!response.ok) throw new Error(`Contribution feed returned ${response.status}`);

    const data: unknown = await response.json();
    if (!isContributionResponse(data)) throw new Error('Contribution feed returned an unexpected format');

    renderGraph(data);
    summary.textContent = `${data.total.lastYear.toLocaleString('en-IN')} contributions in the last year`;
    panel?.classList.remove('has-error');
  } catch {
    getElement<HTMLDivElement>('contribution-graph').replaceChildren();
    getElement<HTMLDivElement>('contribution-months').replaceChildren();
    summary.textContent = 'Live contribution data is unavailable. Visit GitHub for the latest activity.';
    panel?.classList.add('has-error');
  } finally {
    window.clearTimeout(timeout);
  }
};
