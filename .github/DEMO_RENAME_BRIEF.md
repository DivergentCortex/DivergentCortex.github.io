# Demo site: make the projects fictional (not done yet)

Branch `showcase/visage-demo`. Nothing here is live; the site deploys only from `preview/myelindrite`.
This folder (`.github/`) is not published.

## Operator's decisions
- Projects shown: `myelindrite` (real, the advisor's home) plus five made-up short ones:
  `sccm`, `office26`, `win11`, `intune`, `patching`. Short names, because agent ids are
  `<project>-<role>-iN-<provider>`.
- One advisor for the whole fleet. Its id is `advisor`, it sits in `myelindrite`. No `synapse-advisor`, no per-project advisors.
- Career Vulture must not appear anywhere: not as a project, agent, task, message or description. Same for
  `curts_resumes`, `b&r`, and any job-hunt wording (livery roles, employer, candidate, resume as a noun).
- Content should come from config files, not be written into the pages.

## Where content lives
- Palimpsest page: config-driven. `web/pages/palimpsest/config/*.json` and 52 files in `mockup/samples/`.
- MyelinDrite page: config-driven. `web/pages/myelindrite/config/projects.json` (43 real projects), `agents.json`
  (72 agents, 9 are `career-vulture:livery-*`), `paths.json`.
- Synapse Watch: written into the page. `web/pages/synapse/mockup/Synapse Watch.dc.html` lines 869 to 963:
  PROJECTS, AGENTS, EFFICIENCY, ADVISOR_ATTENTION, TASKS, MSGS and others. Pop-outs and Axon the same.
- Portal `index.html`: written into the page; door links from `web/config/site.json`.

## Steps
1. Run `python3 .github/fictional.py .` from the repo root. It renames project paths and agent id prefixes in every
   text file except the Synapse pages and `.md` files. It has NOT been run or tested. Read its output and diff.
2. After it, two sample files hold rows that now share a key and must be added together, with `returned` and
   `available` corrected: `samples/usage-daily.json` (key: local_date, source, provider, exact_model, project) and
   `samples/projects.json`. In `samples/agent-context-latest.json` keep one `advisor` row, the newest.
3. `myelindrite/config/projects.json`: cut to six entries. `agents.json`: delete every `career-vulture:*` key and any
   agent whose text mentions Career Vulture, employers, candidates or job hunting; rename
   `myelindrite:synapse-advisor` to `myelindrite:advisor`, also inside `$authority`.
4. Synapse Watch, by hand, in the data block: advisor id `advisor`; projects `cortex-axon` to `win11`,
   `career-vulture` to `sccm`, `cortex-pg-mcp` to `patching`, `cortex-toolbox` to `office26`, `dowser-vscode` to
   `intune`; rename the livery agents to fleet roles; rewrite the tasks and messages of those projects so the
   titles fit (driver inventory, collection sweep, compliance threshold and so on). Same names in Pop-outs.
5. Delete the handoff `.md` spec files from the site, or decide to keep them; they still carry the real names.
   Replace the repo `README.md`, which is currently the handoff's.
6. Check: `grep -rIi 'career\|livery\|vulture\|curts\|b&r\|synapse-advisor'` returns nothing outside
   `myelindrite-overview/`; every `.json` parses; every local href and src resolves.
7. No agent may open a browser (operator rule). The operator looks at the pages. To publish, merge this branch
   into `preview/myelindrite`, only on the operator's word.

## Already checked on this branch
No secrets, keys, emails, real name or login. 57 local references, 0 missing. Home paths already read `~` or
`/home/operator`; ids are stand-ins.
