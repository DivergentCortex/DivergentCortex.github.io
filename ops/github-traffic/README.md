# GitHub traffic collector

GitHub shows repository traffic for 14 days and then drops it. `.github/workflows/github-traffic.yml` ("Collect GitHub traffic history") runs every day at 06:23 UTC and on demand, reads views, clones, referrers, popular paths, stars, forks and watchers for every repository of the owners in `owners.json`, and appends them to a private history repository. The format of that history is in `HISTORY_README.md`, which the first run copies into it.

The history is not in this repository: this repository is public and the history names private repositories. The workflow refuses to write to a history repository that is not private, and its run log here shows counts only.

## Setup

1. Create the private repository `DivergentCortex/github-traffic` (empty is fine). Another private repository works too: set the Actions variable `TRAFFIC_HISTORY_REPO` to its `owner/name`.
2. Create two fine-grained personal access tokens (Settings > Developer settings > Personal access tokens > Fine-grained tokens):

   | Secret name | Resource owner | Repository access | Repository permissions |
   |---|---|---|---|
   | `TRAFFIC_TOKEN_DIVERGENTCORTEX` | DivergentCortex | All repositories | Administration: Read-only, Contents: Read and write |
   | `TRAFFIC_TOKEN_KIZER88` | kizer88 | All repositories | Administration: Read-only |

   The traffic endpoints need Administration read. Contents write is only for pushing the history; to keep it off the other organization repositories, give the DivergentCortex token Administration: Read-only alone and add a third secret, `TRAFFIC_HISTORY_TOKEN`, a token with Contents: Read and write on the history repository only.
3. Add the secrets to this repository (Settings > Secrets and variables > Actions > New repository secret).
4. Run it: Actions > Collect GitHub traffic history > Run workflow.

Until the secrets exist the run fails and names what is missing. With one token missing, it collects the other owner and still fails, naming the missing secret.

## Files

| File | Does |
|---|---|
| `collect.mjs` | Entry point: lists each owner's repositories, reads them four at a time, merges, writes the index, daily totals and run record, logs through tslogger |
| `github.mjs` | The read-only GitHub REST calls |
| `history.mjs` | The merge: a day keeps the highest values it was reported with, rolling aggregates keep one snapshot per collection date |
| `history.test.mjs` | `node --test ops/github-traffic/history.test.mjs` |
| `owners.json` | The owners and the environment variable holding each one's token |
