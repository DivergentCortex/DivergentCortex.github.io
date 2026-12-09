// Merge one day's GitHub traffic reads into a repository's append-only history.
//
// GitHub keeps views and clones for 14 days. Every collection re-reads the whole window, so
// the same day arrives many times: a day keeps the highest count and uniques it was ever
// reported with, because a later read of a day only grows, except the window's first day,
// which GitHub may cut short as it ages out. Days are never removed.
//
// Referrers, popular paths and the 14-day totals are rolling aggregates, not per-day values,
// so they are kept as one snapshot per collection date. Stars, forks and watchers are kept
// the same way. A second run on the same date replaces that date's snapshot.

export const SCHEMA_VERSION = 1

/** UTC calendar date of an ISO timestamp, YYYY-MM-DD. */
export function isoDate(timestamp) {
  return new Date(timestamp).toISOString().slice(0, 10)
}

function nextDate(date) {
  const day = new Date(`${date}T00:00:00Z`)
  day.setUTCDate(day.getUTCDate() + 1)
  return day.toISOString().slice(0, 10)
}

/** Union of [start, end] date ranges, joining ranges that overlap or touch. */
export function mergeCoverage(ranges) {
  const sorted = ranges.filter(Boolean).map((range) => [...range]).sort((a, b) => a[0].localeCompare(b[0]))
  const merged = []
  for (const range of sorted) {
    const last = merged[merged.length - 1]
    if (last && range[0] <= nextDate(last[1])) {
      if (range[1] > last[1]) last[1] = range[1]
    } else {
      merged.push(range)
    }
  }
  return merged
}

/**
 * Merge a views or clones response ({count, uniques, views|clones: [{timestamp, count, uniques}]})
 * into the series {coverage, days}. GitHub lists every day of its window, zero days included,
 * so the response's first and last dates are the window it covered.
 */
export function mergeDaily(series, response, key) {
  const days = new Map((series?.days ?? []).map((day) => [day.date, { ...day }]))
  const reported = response?.[key] ?? []
  for (const entry of reported) {
    const date = isoDate(entry.timestamp)
    const known = days.get(date)
    days.set(date, {
      date,
      count: Math.max(known?.count ?? 0, entry.count ?? 0),
      uniques: Math.max(known?.uniques ?? 0, entry.uniques ?? 0),
    })
  }
  const window = reported.length
    ? [isoDate(reported[0].timestamp), isoDate(reported[reported.length - 1].timestamp)]
    : null
  return {
    coverage: mergeCoverage([...(series?.coverage ?? []), window]),
    days: [...days.values()].sort((a, b) => a.date.localeCompare(b.date)),
  }
}

/** Put a snapshot taken on collectedOn into a list of snapshots, replacing that date's earlier one. */
export function upsertSnapshot(snapshots, collectedOn, snapshot) {
  const kept = (snapshots ?? []).filter((entry) => entry.collected_on !== collectedOn)
  kept.push({ collected_on: collectedOn, ...snapshot })
  return kept.sort((a, b) => a.collected_on.localeCompare(b.collected_on))
}

/** Describe a repository from its GitHub record, the fields the history and the index keep. */
export function describeRepo(record) {
  return {
    repo: record.full_name,
    owner: record.owner.login,
    name: record.name,
    visibility: record.private ? 'private' : 'public',
    fork: Boolean(record.fork),
    archived: Boolean(record.archived),
    created_at: record.created_at,
    html_url: record.html_url,
    description: record.description ?? null,
  }
}

/**
 * Merge one collection of a repository into its history.
 * reads: {record, views, clones, referrers, paths}, each the parsed GitHub response.
 */
export function mergeRepoHistory(history, reads, collectedOn) {
  const base = history ?? {}
  const views = mergeDaily(base.views, reads.views, 'views')
  const clones = mergeDaily(base.clones, reads.clones, 'clones')
  return {
    schema_version: SCHEMA_VERSION,
    ...describeRepo(reads.record),
    first_collected: base.first_collected ?? collectedOn,
    last_collected: collectedOn,
    views,
    clones,
    views_14d: upsertSnapshot(base.views_14d, collectedOn, {
      count: reads.views?.count ?? 0,
      uniques: reads.views?.uniques ?? 0,
    }),
    clones_14d: upsertSnapshot(base.clones_14d, collectedOn, {
      count: reads.clones?.count ?? 0,
      uniques: reads.clones?.uniques ?? 0,
    }),
    referrers: upsertSnapshot(base.referrers, collectedOn, { rows: reads.referrers ?? [] }),
    paths: upsertSnapshot(base.paths, collectedOn, { rows: reads.paths ?? [] }),
    stats: upsertSnapshot(base.stats, collectedOn, {
      stars: reads.record.stargazers_count ?? 0,
      forks: reads.record.forks_count ?? 0,
      watchers: reads.record.subscribers_count ?? 0,
      open_issues: reads.record.open_issues_count ?? 0,
    }),
  }
}

function sum(days) {
  return days.reduce((total, day) => total + day.count, 0)
}

/** One index row per repository: where its history is and the figures a page shows first. */
export function indexRow(history, file) {
  const stats = history.stats[history.stats.length - 1] ?? {}
  const views14 = history.views_14d[history.views_14d.length - 1] ?? {}
  const clones14 = history.clones_14d[history.clones_14d.length - 1] ?? {}
  return {
    repo: history.repo,
    owner: history.owner,
    name: history.name,
    visibility: history.visibility,
    fork: history.fork,
    archived: history.archived,
    file,
    first_collected: history.first_collected,
    last_collected: history.last_collected,
    views_first_date: history.views.days[0]?.date ?? null,
    views_total: sum(history.views.days),
    clones_total: sum(history.clones.days),
    views_14d: views14.count ?? 0,
    views_14d_uniques: views14.uniques ?? 0,
    clones_14d: clones14.count ?? 0,
    clones_14d_uniques: clones14.uniques ?? 0,
    stars: stats.stars ?? 0,
    forks: stats.forks ?? 0,
    watchers: stats.watchers ?? 0,
  }
}

/**
 * Day-by-day totals across repositories, split by visibility, so a public page reads the public
 * rows only. uniques_sum adds each repository's daily uniques: one person who opened two
 * repositories counts twice, so it is not a count of distinct people.
 */
export function dailyTotals(histories) {
  const rows = new Map()
  for (const history of histories) {
    for (const [metric, series] of [['views', history.views], ['clones', history.clones]]) {
      for (const day of series.days) {
        const key = `${day.date}|${history.visibility}`
        const row = rows.get(key) ?? {
          date: day.date,
          visibility: history.visibility,
          views: 0,
          views_uniques_sum: 0,
          repos_viewed: 0,
          clones: 0,
          clones_uniques_sum: 0,
          repos_cloned: 0,
        }
        row[metric] += day.count
        row[`${metric}_uniques_sum`] += day.uniques
        if (day.count > 0) row[metric === 'views' ? 'repos_viewed' : 'repos_cloned'] += 1
        rows.set(key, row)
      }
    }
  }
  return [...rows.values()].sort((a, b) => a.date.localeCompare(b.date) || a.visibility.localeCompare(b.visibility))
}
