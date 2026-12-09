import assert from 'node:assert/strict'
import { test } from 'node:test'
import { dailyTotals, indexRow, mergeCoverage, mergeDaily, mergeRepoHistory } from './history.mjs'

const day = (date, count, uniques) => ({ timestamp: `${date}T00:00:00Z`, count, uniques })
const record = (overrides = {}) => ({
  full_name: 'DivergentCortex/Dowser', name: 'Dowser', owner: { login: 'DivergentCortex' }, private: false,
  fork: false, archived: false, created_at: '2026-01-01T00:00:00Z', html_url: 'https://github.com/DivergentCortex/Dowser',
  stargazers_count: 3, forks_count: 1, subscribers_count: 2, open_issues_count: 0, ...overrides,
})
const reads = (views, extra = {}) => ({
  record: record(), views: { count: 0, uniques: 0, views }, clones: { count: 0, uniques: 0, clones: [] },
  referrers: [], paths: [], ...extra,
})

test('a day read twice is kept once, with its highest values', () => {
  const first = mergeDaily(null, { views: [day('2026-12-01', 2, 1), day('2026-12-02', 1, 1)] }, 'views')
  const second = mergeDaily(first, { views: [day('2026-12-02', 4, 2), day('2026-12-03', 0, 0)] }, 'views')
  assert.deepEqual(second.days, [
    { date: '2026-12-01', count: 2, uniques: 1 },
    { date: '2026-12-02', count: 4, uniques: 2 },
    { date: '2026-12-03', count: 0, uniques: 0 },
  ])
  assert.deepEqual(second.coverage, [['2026-12-01', '2026-12-03']])
})

test('a window that ages out does not lower or drop a day', () => {
  const kept = mergeDaily(null, { views: [day('2026-11-20', 9, 3)] }, 'views')
  const later = mergeDaily(kept, { views: [day('2026-11-20', 2, 1), day('2026-11-21', 1, 1)] }, 'views')
  assert.deepEqual(later.days[0], { date: '2026-11-20', count: 9, uniques: 3 })
})

test('coverage keeps gaps between windows that do not touch', () => {
  assert.deepEqual(
    mergeCoverage([['2026-12-05', '2026-12-09'], ['2026-11-01', '2026-11-14'], ['2026-11-15', '2026-11-20']]),
    [['2026-11-01', '2026-11-20'], ['2026-12-05', '2026-12-09']],
  )
})

test('a second run on the same date replaces that date\'s snapshots', () => {
  const first = mergeRepoHistory(null, reads([day('2026-12-09', 1, 1)], { referrers: [{ referrer: 'a', count: 1, uniques: 1 }] }), '2026-12-09')
  const again = mergeRepoHistory(first, reads([day('2026-12-09', 3, 2)], { referrers: [{ referrer: 'b', count: 2, uniques: 1 }] }), '2026-12-09')
  assert.equal(again.referrers.length, 1)
  assert.equal(again.referrers[0].rows[0].referrer, 'b')
  assert.equal(again.stats.length, 1)
  assert.equal(again.views.days.length, 1)
  assert.equal(again.first_collected, '2026-12-09')
  const next = mergeRepoHistory(again, reads([day('2026-12-10', 1, 1)]), '2026-12-10')
  assert.equal(next.referrers.length, 2)
  assert.equal(next.first_collected, '2026-12-09')
  assert.equal(next.last_collected, '2026-12-10')
})

test('index and daily totals keep private and public apart', () => {
  const open = mergeRepoHistory(null, reads([day('2026-12-09', 5, 2)]), '2026-12-09')
  const closed = mergeRepoHistory(null, { ...reads([day('2026-12-09', 7, 1)]), record: record({ full_name: 'kizer88/x', name: 'x', owner: { login: 'kizer88' }, private: true }) }, '2026-12-09')
  const rows = dailyTotals([open, closed])
  assert.deepEqual(rows.map((row) => [row.visibility, row.views, row.repos_viewed]), [['private', 7, 1], ['public', 5, 1]])
  const index = indexRow(open, 'data/repos/DivergentCortex/Dowser.json')
  assert.equal(index.views_total, 5)
  assert.equal(index.stars, 3)
  assert.equal(index.visibility, 'public')
})
