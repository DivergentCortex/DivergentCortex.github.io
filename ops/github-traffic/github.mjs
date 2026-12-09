// Read-only GitHub REST calls the traffic collector makes. Each call names its repository and
// path in its failure, and nothing here logs: the collector logs each result where it acts on it.

const API = 'https://api.github.com'

export class GitHubError extends Error {
  constructor(path, status, body) {
    super(`GET ${path} answered ${status}: ${String(body).slice(0, 300)}`)
    this.path = path
    this.status = status
  }
}

export async function get(token, path) {
  const response = await fetch(`${API}${path}`, {
    headers: {
      Accept: 'application/vnd.github+json',
      Authorization: `Bearer ${token}`,
      'X-GitHub-Api-Version': '2022-11-28',
      'User-Agent': 'divergentcortex-traffic-collector',
    },
  })
  if (!response.ok) throw new GitHubError(path, response.status, await response.text())
  return response.json()
}

/** Every repository the token can see under one owner, following pages until a short one. */
export async function listRepos(token, owner, kind) {
  const repos = []
  for (let page = 1; ; page += 1) {
    const path = kind === 'org'
      ? `/orgs/${owner}/repos?type=all&per_page=100&page=${page}`
      : `/user/repos?affiliation=owner&per_page=100&page=${page}`
    const batch = await get(token, path)
    repos.push(...batch.filter((repo) => repo.owner.login.toLowerCase() === owner.toLowerCase()))
    if (batch.length < 100) return repos
  }
}

/** The four traffic reads and the repository record for one repository. */
export async function readTraffic(token, fullName) {
  const base = `/repos/${fullName}`
  const [record, views, clones, referrers, paths] = await Promise.all([
    get(token, base),
    get(token, `${base}/traffic/views?per=day`),
    get(token, `${base}/traffic/clones?per=day`),
    get(token, `${base}/traffic/popular/referrers`),
    get(token, `${base}/traffic/popular/paths`),
  ])
  return { record, views, clones, referrers, paths }
}
