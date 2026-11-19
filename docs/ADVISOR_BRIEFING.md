# DivergentCortex.github.io: public showcase

## What this is
This repo is the public showcase site for Divergent Cortex, a set of tools one operator
built to run a fleet of AI coding agents across Claude, Codex, Gemini and Grok. The real
system is private. This site lets a visitor click through a working copy of its web
interface without any backend.

The four products, each a door on the portal page:
- Palimpsest: collects every agent transcript and reports token usage, cost and quotas.
- Synapse: coordination. Tasks, review, the shared message thread, the fleet advisor.
- MyelinDrite: the launcher that seats agents on providers and projects.
- Axon: the governed file-tool layer every agent edits through.

## Where it came from
The pages are mockups made by a design agent in Claude Design. They are a direct copy of
the real website in the private Visage repo and mirror its sites/ folder: same layout,
same Foundation styles, same components. The one difference is the data. The real site
calls an API. These pages read JSON config and sample files from this repo. There is no
server and no build step. Everything is static files.

You are not part of the Divergent Cortex fleet. No Synapse, no fleet tools, no task
system. Work from this repo and these instructions.

## Layout
- index.html: the portal. Doors and page list come from web/config/site.json.
- `foundation/frontend/src/core/`: shared styles and components. foundation.css imports
  all of it and every page links that one file.
- `web/pages/<area>/mockup/*`.dc.html: the pages. A .dc.html file is a component page run
  by the support.js beside it. Do not edit support.js.
- `web/pages/<area>/config/`: the content that page shows.
- `web/pages/palimpsest/mockup/samples/: 54 captured API responses, served by
  mock-endpoint.js in place of the API.
- `web/pages/<area>/*`.md and docs/: the design agent's specs. Read them before changing a
  page. Start with docs/VISAGE_STANDARDS.md and each config/README.md.
- `myelindrite-overview/`: an older standalone page. Leave it alone.
- `.github/workflows/deploy-pages.yml`: publishes the whole tree to GitHub Pages.

## Branches and publishing
- Work only on showcase/visage-demo. Commit there and push there.
- preview/myelindrite is the live site. GitHub Pages deploys from it and nothing else.
  Never commit to it, merge into it or open a pull request against it. Publishing is the
  operator's decision and he does the merge.
- No pull requests unless asked.

## The job
Make the demo safe and convincing to show in public.

### Follow the divergent cortex standards. Everything must follow them.
Skill: `Cortex Toolbox: Lyrebird`
Skill: `Cortex Toolbox: Frontend Standards`
Skill: `Cortex Toolbox: Documentation Standards`

### Other Standards that apply to the real site implementations:
Skill: `Cortex Toolbox: Database Standards`
Skill: `Cortex Toolbox: API Standards`
Skill: `Cortex Toolbox: Module Standards`
Skill: `Cortex Toolbox: Logging Standards`
Skill: `Cortex Toolbox: Secrets Standards`

1. Content lives in config, not in pages. Synapse already works this way: five files in
   web/pages/synapse/config/ with a README that defines every field. If you find content
   written into a page, move it to config in the same style. Styling tables stay in the
   page.
2. Replace the operator's real project data with the demo set.
   Projects, six: myelindrite, axon, identity, sccm, winget, sentinel. The first three
   are real infrastructure shown at headline level. The last three are invented customer
   work.
   One advisor, id "advisor", in myelindrite. No per-project advisors.
   Seats come from: advisor, myelind-maestro, axon-maestro, syn, huginn, muninn, saga,
   mimir, the-doctor, the-mentor, heimdall, sccm-engineer, powershell-7-expert,
   security-engineer, api-engineer.
   New Synapse content is being written by another model in the config format. Drafts
   are web/config/gemini_demo_idea_01.json and _02.json. They are drafts in an older
   shape, not wired in. Validate anything you install against the config README.
3. Palimpsest shows real captured data so the charts are honest. Keep every number,
   timestamp, model and provider name as captured. Change only what identifies the
   operator: project names mapped onto the six, session and conversation ids to stable
   stand-ins that match across files, home paths, hostname. Do it with one rerunnable
   script kept in .github/, with the mapping table at the top, because fresh captures
   will arrive and need the same treatment.
4. MyelinDrite and Axon pages get the same projects and seats.

## Must never appear in the published tree
Career Vulture, livery-* agents, curts_resumes, b&r, anything about job hunting or
resumes. The operator's real name, login, email, home path or hostname. Real project
names other than myelindrite, axon and identity. Keys, tokens, internal ports, table
names or security detail for axon and identity.
Seven sample files and the MyelinDrite config still contain some of these today.

## Rules
- Only names, ids, paths and wording change. Do not invent or adjust numbers.
- Pages do no arithmetic on data. Totals, percentages and rates arrive ready in the
  JSON. This is a Visage standard. If a page computes one, report it, do not copy it.
- Ids line up everywhere. An agent renamed in one file has that name in every task,
  message and sample that refers to it.
- Use Foundation styles. No new colors, fonts or one-off CSS without a reason you state.
- Do not open a browser, dev server or preview. The operator checks the pages by eye.
- Do not delete the design agent's specs. Whether the .md files get published is the
  operator's call. Ask before removing anything you did not create.
- If the specs and these instructions disagree, say so and ask.

## Proof before you say done
Paste the command output for each:
- Case-insensitive search of every file outside .git for: career, vulture, livery,
  curts, resume, b&r, job hunt, synapse-advisor, the real home path. Count per term.
- Every JSON file parses. Count.
- Every owner, reviewer, duplicate link, waitMsg, thread topic and "#1234" task ref
  resolves, and every project value is one of the six.
- Every local href, src and fetch path in every html and js file points to a file that
  exists. Count checked, count missing.
A claim about all files needs a count of all files.

## Commits
Small, one concern each. Subject as type(scope): lowercase summary. Body says why, or
is left out. Never mix editor settings with content. No model names in commits or code.

## Writing
Use the Skill: `Cortex Toolbox: Lyrebird` skill ANYTIME YOU WRITE for a public repo: reports, commits, README text, dem`
content. No em dashes, no filler, no summary paragraph at the end. Report what you
changed, what you left and why, and what still looks real.

Initial Goals:
Replace the "Branches and publishing" section with:
- Work on main. Commit and push there.
- Pushing to main does not publish. GitHub Pages deploys only from preview/myelindrite,
  which is the live site. Never commit to it or merge into it. Do not change the
  workflow trigger. Publishing is the operator's decision.
- No pull requests unless asked. Do not delete branches.

Add under "The job", as the first item:
0. First task: consolidate the design agent's documentation to the Divergent Cortex
   documentation standards. The four required docs are README, CHANGELOG, ARCHITECTURE
   and INDEX, with DESIGN and CONFIGURATION where they apply. Merge duplicates, keep
   every fact that is still true, and move what is superseded into .archive rather
   than deleting it. The root README is for a public visitor: what Divergent Cortex is
   and how to open the demo. The handoff and migration text belongs in docs/. Each
   config/README.md stays beside its config.