# GitHub traffic history

Daily GitHub traffic for every repository of DivergentCortex and kizer88, kept past GitHub's 14-day window. The workflow "Collect GitHub traffic history" in DivergentCortex/DivergentCortex.github.io writes this repository once a day; nothing here is edited by hand. Keep this repository private: it names private repositories and their numbers.

## Files

| File | Holds |
|---|---|
| `data/index.json` | One row per repository: visibility, fork and archived flags, the file with its history, first and last collection dates, total views and clones kept, the latest 14-day views and clones with GitHub's distinct uniques, and stars, forks and watchers |
| `data/daily.json` | Views and clones per day across repositories, one row per date and visibility, so a public page reads only `visibility: "public"` rows. `uniques_sum` adds each repository's daily uniques, so one person in two repositories counts twice |
| `data/repos/<owner>/<repo>.json` | One repository's history (below) |
| `data/runs.json` | Every collection: when it ran and, per owner, repositories listed, collected and failed, or the missing secret |
| `logs/github.traffic.collection_YYYYMMDD.log` | Each run's detailed CMTrace log: every repository read or failed, with the cause |
| `logs/github.traffic.summary_YYYYMMDD.log` | The one-line result of each run, the same line the public workflow log shows |

## One repository's history

- `views`, `clones`: `days` holds `{date, count, uniques}` for every UTC day ever reported, zero days included; `coverage` lists the date ranges collection covered, so a day missing inside a range had no traffic and a day outside every range was never read. A day keeps the highest values it was reported with.
- `views_14d`, `clones_14d`: GitHub's 14-day totals on each collection date. Their `uniques` are distinct people over the 14 days, which the daily rows cannot give.
- `referrers`, `paths`: GitHub's top 10 referring sites and top 10 paths over the 14 days before each collection date, one snapshot per date.
- `stats`: stars, forks, watchers and open issues on each collection date.
