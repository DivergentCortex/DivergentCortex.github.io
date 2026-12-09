// Collect GitHub traffic for every repository of the owners in owners.json and merge it into the
// history checkout given as the first argument.
//
//   node ops/github-traffic/collect.mjs <history-checkout>
//
// Each owner's token comes from the environment variable owners.json names. The detailed log,
// which names private repositories, is written inside the history checkout, which is private.
// The console carries counts only, because this workflow's run logs are public.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { initLog, log } from '../../_modules/ts/tslogger/dist/index.js'
import { listRepos, readTraffic } from './github.mjs'
import { SCHEMA_VERSION, dailyTotals, indexRow, mergeRepoHistory } from './history.mjs'

const here = path.dirname(fileURLToPath(import.meta.url))
const CONCURRENCY = 4

function readJson(file, fallback) {
  return fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : fallback
}

function writeJson(file, value) {
  fs.mkdirSync(path.dirname(file), { recursive: true })
  fs.writeFileSync(file, `${JSON.stringify(value, null, 2)}\n`)
}

async function collectRepo(historyRoot, token, record, collectedOn) {
  const file = path.posix.join('data', 'repos', record.owner.login, `${record.name}.json`)
  const target = path.join(historyRoot, file)
  try {
    const reads = await readTraffic(token, record.full_name)
    const merged = mergeRepoHistory(readJson(target, null), reads, collectedOn)
    writeJson(target, merged)
    log(`Collected ${record.full_name} visibility=${merged.visibility} views_14d=${reads.views.count} `
      + `view_uniques_14d=${reads.views.uniques} clones_14d=${reads.clones.count} referrers=${reads.referrers.length} `
      + `days_kept=${merged.views.days.length} file=${file}`, 'info')
    return { ok: true, visibility: merged.visibility }
  } catch (error) {
    log(`Traffic read FAILED for ${record.full_name} visibility=${record.private ? 'private' : 'public'} `
      + `archived=${record.archived}: ${error.message}`, 'error')
    return { ok: false, visibility: record.private ? 'private' : 'public' }
  }
}

async function collectOwner(historyRoot, entry, collectedOn) {
  const token = process.env[entry.token_env]
  if (!token) {
    log(`No token for ${entry.owner}: secret ${entry.token_env} is not set, so its repositories were not read`, 'error')
    return { owner: entry.owner, missing_token: entry.token_env, repos: 0, collected: 0, failed: 0 }
  }
  let records
  try {
    records = await listRepos(token, entry.owner, entry.kind)
  } catch (error) {
    log(`Repository list FAILED for ${entry.owner} (${entry.kind}) with ${entry.token_env}: ${error.message}`, 'error')
    return { owner: entry.owner, list_failed: true, repos: 0, collected: 0, failed: 1 }
  }
  log(`Listed ${records.length} repositories for ${entry.owner}: `
    + `${records.filter((repo) => !repo.private).length} public, ${records.filter((repo) => repo.private).length} private`, 'info')
  const results = []
  for (let start = 0; start < records.length; start += CONCURRENCY) {
    const batch = records.slice(start, start + CONCURRENCY)
    results.push(...await Promise.all(batch.map((record) => collectRepo(historyRoot, token, record, collectedOn))))
  }
  return {
    owner: entry.owner,
    repos: records.length,
    collected: results.filter((result) => result.ok).length,
    failed: results.filter((result) => !result.ok).length,
    public_collected: results.filter((result) => result.ok && result.visibility === 'public').length,
  }
}

function writeIndex(historyRoot, owners, collectedAt) {
  const reposDir = path.join(historyRoot, 'data', 'repos')
  const files = fs.existsSync(reposDir)
    ? fs.readdirSync(reposDir, { recursive: true }).filter((name) => String(name).endsWith('.json'))
    : []
  const histories = files.map((name) => ({
    file: path.posix.join('data', 'repos', String(name).split(path.sep).join('/')),
    history: readJson(path.join(reposDir, String(name)), null),
  }))
  writeJson(path.join(historyRoot, 'data', 'index.json'), {
    schema_version: SCHEMA_VERSION,
    generated_at: collectedAt,
    owners: owners.map((entry) => entry.owner),
    repos: histories.map(({ history, file }) => indexRow(history, file)).sort((a, b) => a.repo.localeCompare(b.repo)),
  })
  writeJson(path.join(historyRoot, 'data', 'daily.json'), {
    schema_version: SCHEMA_VERSION,
    generated_at: collectedAt,
    note: 'uniques_sum adds each repository\'s daily unique visitors; one person in two repositories counts twice.',
    rows: dailyTotals(histories.map(({ history }) => history)),
  })
  return histories.length
}

function writeReadme(historyRoot) {
  const target = path.join(historyRoot, 'README.md')
  if (!fs.existsSync(target)) fs.copyFileSync(path.join(here, 'HISTORY_README.md'), target)
}

async function main() {
  const historyRoot = path.resolve(process.argv[2] ?? '')
  if (!process.argv[2] || !fs.existsSync(historyRoot)) {
    process.stderr.write('Usage: node ops/github-traffic/collect.mjs <history-checkout>\n')
    process.exit(2)
  }
  initLog(path.join(historyRoot, 'logs', 'github.traffic.collection.log'), false)
  initLog(path.join(historyRoot, 'logs', 'github.traffic.summary.log'), true, 'summary')

  const collectedAt = new Date().toISOString()
  const collectedOn = collectedAt.slice(0, 10)
  const { owners } = readJson(path.join(here, 'owners.json'), { owners: [] })
  log(`Traffic collection started for ${owners.map((entry) => entry.owner).join(', ')} on ${collectedOn} into ${historyRoot}`, 'info')

  const results = []
  for (const entry of owners) results.push(await collectOwner(historyRoot, entry, collectedOn))
  const repoFiles = writeIndex(historyRoot, owners, collectedAt)
  writeReadme(historyRoot)

  const runsFile = path.join(historyRoot, 'data', 'runs.json')
  const runs = readJson(runsFile, { schema_version: SCHEMA_VERSION, runs: [] })
  runs.runs.push({ collected_at: collectedAt, owners: results })
  writeJson(runsFile, runs)

  const missing = results.filter((result) => result.missing_token).map((result) => result.missing_token)
  const collected = results.reduce((total, result) => total + result.collected, 0)
  const failed = results.reduce((total, result) => total + result.failed, 0)
  const publicCollected = results.reduce((total, result) => total + (result.public_collected ?? 0), 0)
  const summary = `Traffic collection ${collectedOn}: ${collected} repositories collected (${publicCollected} public), `
    + `${failed} failed, ${repoFiles} repositories in the history`
    + (missing.length ? `, missing secrets: ${missing.join(', ')}` : '')
  log(summary, missing.length || failed ? 'error' : 'success', { target: 'summary' })
  log(summary, missing.length || failed ? 'error' : 'success')
  if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${summary}\n`)
  if (missing.length || failed || collected === 0) process.exitCode = 1
}

main().catch((error) => {
  log(`Traffic collection stopped: ${error.stack ?? error}`, 'error')
  process.stderr.write('Traffic collection stopped; the cause is in logs/ of the history repository\n')
  process.exit(1)
})
