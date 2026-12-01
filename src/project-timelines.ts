interface GitHubCommit {
  sha: string;
  html_url: string;
  commit: {
    message: string;
    committer: { date: string } | null;
  };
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

const isCommit = (value: unknown): value is GitHubCommit => {
  if (!isRecord(value) || !isRecord(value.commit)) return false;
  const committer = value.commit.committer;
  return typeof value.sha === 'string'
    && /^[a-f0-9]{40}$/.test(value.sha)
    && typeof value.html_url === 'string'
    && /^https:\/\/github\.com\/[\w.-]+\/[\w.-]+\/commit\/[a-f0-9]{40}$/.test(value.html_url)
    && typeof value.commit.message === 'string'
    && isRecord(committer)
    && typeof committer.date === 'string'
    && !Number.isNaN(Date.parse(committer.date));
};

const renderCommits = (list: HTMLOListElement, commits: GitHubCommit[]): void => {
  const items = commits.map((commit) => {
    const item = document.createElement('li');
    const link = document.createElement('a');
    const metadata = document.createElement('div');
    const date = document.createElement('time');
    const hash = document.createElement('span');
    const message = commit.commit.message.split('\n')[0].trim();

    item.className = 'timeline-commit';
    link.href = commit.html_url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.textContent = message || 'View commit';
    link.title = message || 'View commit';
    link.setAttribute('aria-label', `${message || 'View commit'} (opens in a new tab)`);

    metadata.className = 'timeline-commit-meta';
    date.dateTime = commit.commit.committer?.date ?? '';
    date.textContent = dateFormatter.format(new Date(date.dateTime));
    hash.textContent = commit.sha.slice(0, 7);
    metadata.append(date, hash);
    item.append(link, metadata);
    return item;
  });

  list.replaceChildren(...items);
};

const loadTimeline = async (details: HTMLDetailsElement): Promise<void> => {
  const repository = details.dataset.repository;
  const list = details.querySelector<HTMLOListElement>('.timeline-list');
  if (!list || !repository || !/^[\w.-]+\/[\w.-]+$/.test(repository)) return;
  if (details.dataset.state === 'loading' || details.dataset.state === 'loaded') return;

  details.dataset.state = 'loading';
  list.replaceChildren(Object.assign(document.createElement('li'), {
    className: 'timeline-message',
    textContent: 'Loading commit history…'
  }));

  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 10000);

  try {
    const response = await fetch(`https://api.github.com/repos/${repository}/commits?per_page=5`, {
      signal: controller.signal,
      headers: { Accept: 'application/vnd.github+json' }
    });
    if (!response.ok) throw new Error(`GitHub returned ${response.status}`);

    const data: unknown = await response.json();
    if (!Array.isArray(data) || !data.every(isCommit)) throw new Error('Unexpected commit data');

    if (data.length === 0) {
      list.replaceChildren(Object.assign(document.createElement('li'), {
        className: 'timeline-message',
        textContent: 'No commits found in this repository.'
      }));
    } else {
      renderCommits(list, data.slice(0, 5));
    }
    details.dataset.state = 'loaded';
  } catch {
    details.dataset.state = 'error';
    list.replaceChildren(Object.assign(document.createElement('li'), {
      className: 'timeline-message',
      textContent: 'Commit history is unavailable. Open the repository to view its timeline.'
    }));
  } finally {
    window.clearTimeout(timeout);
  }
};

export const initializeProjectTimelines = (): void => {
  document.querySelectorAll<HTMLDetailsElement>('.project-timeline').forEach((details) => {
    details.addEventListener('toggle', () => {
      if (details.open) void loadTimeline(details);
    });
  });
};
