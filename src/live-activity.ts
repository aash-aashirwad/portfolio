interface GitHubEvent {
  id: string;
  type: string;
  repo: { name: string };
  created_at: string;
  payload: Record<string, unknown>;
}

interface ActivityCache {
  timestamp: number;
  event: GitHubEvent;
}

const API_URL = 'https://api.github.com/users/aash-aashirwad/events/public?per_page=10';
const CACHE_KEY = 'portfolio-github-activity-v1';
const REFRESH_INTERVAL = 5 * 60 * 1000;

const isRecord = (value: unknown): value is Record<string, unknown> => (
  typeof value === 'object' && value !== null
);

const parseEvent = (value: unknown): GitHubEvent | null => {
  if (!isRecord(value) || !isRecord(value.repo)) return null;
  if (typeof value.id !== 'string' || typeof value.type !== 'string' || !/^[A-Za-z]+Event$/.test(value.type)) return null;
  if (typeof value.repo.name !== 'string' || !/^[\w.-]+\/[\w.-]+$/.test(value.repo.name)) return null;
  if (typeof value.created_at !== 'string' || Number.isNaN(Date.parse(value.created_at))) return null;

  return {
    id: value.id,
    type: value.type,
    repo: { name: value.repo.name },
    created_at: value.created_at,
    payload: isRecord(value.payload) ? value.payload : {}
  };
};

const describeEvent = (event: GitHubEvent): string => {
  const payload = event.payload;
  const action = typeof payload.action === 'string' && payload.action ? payload.action : 'updated';

  if (event.type === 'PushEvent') {
    const ref = typeof payload.ref === 'string' ? payload.ref : '';
    const branch = ref.split('/').pop() || 'main';
    const commits = Array.isArray(payload.commits) ? payload.commits.length : 0;
    return `Pushed ${commits > 0 ? `${commits} commit${commits === 1 ? '' : 's'}` : 'new commits'} to ${branch}.`;
  }
  if (event.type === 'CreateEvent') {
    const refType = typeof payload.ref_type === 'string' ? payload.ref_type : 'repository';
    const ref = typeof payload.ref === 'string' && payload.ref ? ` ${payload.ref}` : '';
    return `Created ${refType}${ref}.`;
  }
  if (event.type === 'PullRequestEvent') {
    const pullRequest = isRecord(payload.pull_request) ? payload.pull_request : null;
    const number = pullRequest && typeof pullRequest.number === 'number' ? ` #${pullRequest.number}` : '';
    return `${action[0].toUpperCase()}${action.slice(1)} pull request${number}.`;
  }
  if (event.type === 'IssuesEvent') {
    const issue = isRecord(payload.issue) ? payload.issue : null;
    const number = issue && typeof issue.number === 'number' ? ` #${issue.number}` : '';
    return `${action[0].toUpperCase()}${action.slice(1)} issue${number}.`;
  }
  if (event.type === 'ReleaseEvent') {
    const release = isRecord(payload.release) ? payload.release : null;
    const tag = release && typeof release.tag_name === 'string' ? ` ${release.tag_name}` : '';
    return `Published release${tag}.`;
  }
  if (event.type === 'WatchEvent') return 'Starred this public repository.';
  if (event.type === 'ForkEvent') return 'Forked this public repository.';
  if (event.type === 'PublicEvent') return 'Made this repository public.';
  return `${event.type.replace(/Event$/, '')} activity on this repository.`;
};

const relativeTime = (date: string): string => {
  const seconds = Math.max(0, Math.floor((Date.now() - Date.parse(date)) / 1000));
  if (seconds < 60) return 'just now';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
};

const readCache = (): ActivityCache | null => {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const value: unknown = JSON.parse(raw);
    if (!isRecord(value) || typeof value.timestamp !== 'number' || !Number.isFinite(value.timestamp)) return null;
    const event = parseEvent(value.event);
    return event ? { timestamp: value.timestamp, event } : null;
  } catch {
    return null;
  }
};

export const initializeLiveActivity = (): void => {
  const state = document.querySelector<HTMLElement>('[data-activity-state]');
  const kind = document.querySelector<HTMLElement>('[data-activity-kind]');
  const title = document.querySelector<HTMLElement>('[data-activity-title]');
  const detail = document.querySelector<HTMLElement>('[data-activity-detail]');
  const link = document.querySelector<HTMLAnchorElement>('[data-activity-link]');
  const time = document.querySelector<HTMLTimeElement>('[data-activity-time]');
  const refresh = document.querySelector<HTMLButtonElement>('[data-activity-refresh]');
  const content = document.querySelector<HTMLElement>('[data-activity-content]');
  if (!state || !kind || !title || !detail || !link || !time || !refresh || !content) return;

  let currentEvent: GitHubEvent | null = null;
  let lastSync = 0;
  let loading = false;

  const renderEvent = (cached: boolean): void => {
    if (!currentEvent) return;
    kind.textContent = `${currentEvent.type.replace(/Event$/, '').replace(/([a-z])([A-Z])/g, '$1 $2').toUpperCase()} / PUBLIC`;
    title.textContent = currentEvent.repo.name;
    detail.textContent = describeEvent(currentEvent);
    link.href = `https://github.com/${currentEvent.repo.name}`;
    link.textContent = 'Open repository ↗';
    time.dateTime = currentEvent.created_at;
    time.textContent = `${relativeTime(currentEvent.created_at)} · ${cached ? 'cached activity' : 'auto-synced'}`;
    state.textContent = cached ? 'CACHED' : 'LIVE';
    state.dataset.state = cached ? 'cached' : 'live';
  };

  const showUnavailable = (): void => {
    if (currentEvent) {
      renderEvent(true);
      state.textContent = 'OFFLINE';
      state.dataset.state = 'offline';
      return;
    }
    kind.textContent = 'GITHUB / CONNECTION UNAVAILABLE';
    title.textContent = 'Live activity is temporarily unavailable.';
    detail.textContent = 'The public GitHub profile is still available directly.';
    link.href = 'https://github.com/aash-aashirwad';
    link.textContent = 'Open GitHub profile ↗';
    time.textContent = 'Automatic retry on the next refresh';
    time.removeAttribute('datetime');
    state.textContent = 'OFFLINE';
    state.dataset.state = 'offline';
  };

  const loadActivity = async (): Promise<void> => {
    if (loading) return;
    loading = true;
    refresh.disabled = true;
    content.setAttribute('aria-busy', 'true');
    state.textContent = 'SYNCING';
    state.dataset.state = 'syncing';
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 10000);

    try {
      const response = await fetch(API_URL, {
        signal: controller.signal,
        headers: { Accept: 'application/vnd.github+json' }
      });
      if (!response.ok) throw new Error(`GitHub returned ${response.status}`);
      const data: unknown = await response.json();
      if (!Array.isArray(data)) throw new Error('Unexpected activity response');
      const events = data.map(parseEvent).filter((event): event is GitHubEvent => event !== null);
      if (!events[0]) throw new Error('No supported public activity');
      currentEvent = events[0];
      lastSync = Date.now();
      renderEvent(false);
      try {
        const cache: ActivityCache = { timestamp: lastSync, event: currentEvent };
        localStorage.setItem(CACHE_KEY, JSON.stringify(cache));
      } catch {
        // Live rendering still works when browser storage is unavailable.
      }
    } catch {
      showUnavailable();
    } finally {
      window.clearTimeout(timeout);
      loading = false;
      refresh.disabled = false;
      content.setAttribute('aria-busy', 'false');
    }
  };

  const cached = readCache();
  if (cached) {
    currentEvent = cached.event;
    lastSync = cached.timestamp;
    renderEvent(true);
  }

  refresh.addEventListener('click', () => void loadActivity());
  window.setInterval(() => {
    if (currentEvent) time.textContent = `${relativeTime(currentEvent.created_at)} · activity feed`;
    if (!document.hidden && Date.now() - lastSync >= REFRESH_INTERVAL) void loadActivity();
  }, 60000);

  void loadActivity();
};
