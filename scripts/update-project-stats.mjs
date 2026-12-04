import { readFile, writeFile } from 'node:fs/promises';

const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
const repositories = [...new Set(
  [...html.matchAll(/data-repository="([^"]+)"/g)].map((match) => match[1])
)];

if (repositories.some((repository) => !/^[\w.-]+\/[\w.-]+$/.test(repository))) {
  throw new Error('index.html contains an invalid repository name');
}

const token = process.env.GITHUB_TOKEN;
const headers = {
  Accept: 'application/vnd.github+json',
  'User-Agent': 'ashirbad-portfolio-stats',
  ...(token ? { Authorization: `Bearer ${token}` } : {})
};

const entries = await Promise.all(repositories.map(async (repository) => {
  const response = await fetch(`https://api.github.com/repos/${repository}`, { headers });
  if (!response.ok) throw new Error(`${repository}: GitHub returned ${response.status}`);

  const data = await response.json();
  const validCounts = Number.isInteger(data.stargazers_count) && data.stargazers_count >= 0
    && Number.isInteger(data.forks_count) && data.forks_count >= 0;
  const validPushDate = data.pushed_at === null || (
    typeof data.pushed_at === 'string' && !Number.isNaN(Date.parse(data.pushed_at))
  );

  if (data.full_name?.toLowerCase() !== repository.toLowerCase() || !validCounts || !validPushDate) {
    throw new Error(`${repository}: GitHub returned unexpected repository data`);
  }

  return [repository, {
    stars: data.stargazers_count,
    forks: data.forks_count,
    pushedAt: data.pushed_at
  }];
}));

const output = `${JSON.stringify({ repositories: Object.fromEntries(entries) }, null, 2)}\n`;
await writeFile(new URL('../public/project-stats.json', import.meta.url), output);
console.log(`Updated statistics for ${repositories.length} repositories.`);
