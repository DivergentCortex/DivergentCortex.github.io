# pysecrets - Workflow Record

A running narrative of how this piece of work actually went, start to finish,
including the wrong turns. Read this to understand the PROCESS. Read
`01-DESIGN.md` to understand the artifact.

The changelog at `../docs/CHANGELOG.md` records discrete events. This file
records the shape of the whole thing.

Date: 2026-08-17. Status: historical process record; the proposed module has since shipped.

---

## Stage 0 - The ask, and how it moved

The session opened on a different subject entirely: replace the stock GitHub
MCP server with our own.

Three things changed the target within the first stretch:

1. **The base turned out to be a vendor drop, not a codebase.** `github-tools/`
   held a compiled Go binary, its release tarball, upstream's README, and two of
   our own shell scripts. Zero lines of our own tool code.
2. **The operator's real concern surfaced under the surface request.** Not "make
   a nicer GitHub server" but "I want to control what the pulse agent can do, so
   we don't have any more issues."
3. **Then it moved again, decisively:** credential handling is the top priority,
   and it is unsolved fleet-wide.

The GitHub server became downstream work. The credential system became the job.

**Process point:** the stated request was not the actual requirement. Three
exchanges of "why" got to a different, larger, and correct problem. A workflow
that had started building on request one would have built the wrong thing well.

---

## Stage 1 - Recon before proposing

Read the actual state rather than assuming it:

- `github-tools/` contents and changelog: five entries, 2026-05-18 to
  2026-06-25, recording two dead PATs pulled out of four client configs
- `caledon_mcp/`: the fleet's existing git/GitHub server, and confirmation it
  covers repo settings and security, NOT platform content - so no overlap
- `cortex-mcp/CHANGELOG.md`: no prior credential work

**A correction happened here.** The first characterization of caledon as
"already our GitHub server for a large slice" was wrong, the operator said so,
and it was corrected on the record rather than defended.

---

## Stage 2 - The false start

With the direction "make it log everything," this author moved toward building
a stdio logging proxy around the Go binary and began reaching for the keyboard.

**The operator stopped it twice.** First: no wrapper around an executable we do
not control - build our own. Second, and more important: *"I want a proposal
first. I don't know what you're doing if you're just trying to build something
without talking first."*

Both corrections were right. The `brainstorming` skill's hard gate says exactly
this - present a design and get approval before implementation - and it had been
drifted past.

**Process point:** the gate exists because the cost of being wrong is lowest
before code exists. Every finding in Stage 6 below would have landed against a
built thing instead of a document.

---

## Stage 3 - Prior art before invention

The operator supplied twelve of his own credential-handling files across two
messages, with the framing "those are ideas from previous work, not 100%."

What they established:

| File | What it contributed |
|---|---|
| `Get-RookStoredCredential.ps1` (current, in use) | The anchor. OS keystore, named lookup by `TargetName`, returns a handle, `Write-Log` at every step logging the name and never the blob. |
| `Encrypted_Credential_Management.ps1` | Ciphertext and key in separate files. Per-credential random keys. |
| `Update-ScheduledTaskCredentials.ps1` | The consumer pattern: exactly one materialization point, at the API boundary. |
| `Request-Credential.ps1` (vendored, not the operator's) | Its DPAPI error trap proved `Read-SqlCredentials.ps1` cannot work over a UNC share. |

**Process point:** the design is a port of something the operator already built
and trusts, not an import of an outside pattern. Flaws in the prior art were
named directly (key stored beside ciphertext, Hidden+System treated as a
boundary, a `byte[]` written via `Set-Content`) rather than politely inherited.

---

## Stage 4 - Verify the substrate before designing on it

Two probe scripts were written and run before any design decision depended on
the answer.

Measured, not assumed:

- `org.freedesktop.secrets` owned by gnome-keyring-daemon PID 5803, under
  `user@1000.service`
- default `login` collection unlocked, 13 items
- `secretstorage` 3.5.0, `jeepney` 0.8.0, `keyring`, `cryptography` 41.0.7 all
  present - zero new dependencies
- `age`, `sops`, `secret-tool` NOT installed; `pass` IS

**This changed the design.** An encrypted-file vault had been proposed one
message earlier. The probes showed the OS keystore was live and healthy, which
is strictly better - no vault file, no key file, no artifact in the tree at all.
The file-vault layer was deleted from the design before it was ever written
down.

**Process point:** two scripts and ninety seconds removed an entire subsystem
from the proposal. Designing on top of an unverified assumption is how you build
a layer you did not need.

---

## Stage 5 - The proposal

Four documents, structured so the final home (`modules/py/pysecrets/`) is a
straight copy rather than a reorganization:

- `README.md` - reviewer entry point, reading order, attack targets
- `01-DESIGN.md` - problem, scope, verified facts, design, threat model, risks
- `02-OUTLINE.md` - file-by-file build contract, signatures, size budgets
- `03-ROADMAP.md` - six phases, each with an exit gate

Two deliberate choices worth copying:

1. **The proposal names its own seven weakest points** as risks R1-R7 and asks
   seven direct questions. A design that hides its soft spots wastes the review.
2. **A naming error was caught and recorded.** The working name `cortex_vault`
   violated the modules repo convention (`pylogger`, `pydates`, `pypaths`). It
   became `pysecrets`, and the correction is in the changelog rather than
   silently fixed.

The work was also reframed correctly: `capability-families.md` already lists
"Secrets and credential security" as a Later Expansion family with a Promotion
Rule. This is a **promotion**, not an invention, and all four promotion criteria
were addressed explicitly.

---

## Stage 6 - Escalation to review

**The trigger:** operator instruction - *"get everybody to take a look at it,"*
*"when it comes to security, it seems like there's always something."*

Four reviewers dispatched **in parallel, with no shared findings channel**, each
given a different lens and an explicit charge to attack rather than validate:

| Reviewer | Lens | Charge |
|---|---|---|
| Huginn | Inventor | What should not exist, what can be deleted, is the decomposition over-built |
| Muninn | Skeptic | Fleet history, prior burns, operational danger - use evidence, not the proposal's text |
| security-engineer | Threat model | Break the invariant, attack the handle, is the substrate sound on a host running autonomous agents |
| Codex / GPT | Cross-model | Challenge the approach and its assumptions |

**One could not run.** The `cortex-codex` plugin is missing its manifest and is
absent from the installed marketplace cache. Recorded as unavailable. No GPT
review was performed and none was claimed.

**Process point:** independence is the mechanism. Different lenses, no shared
channel, and each told the proposal's own stated weak points to start from.

---

## Stage 7 - What came back

### Huginn, round 1 - two blocking

1. **The proposal's own worked example could not be built.** Section 8 named the
   GitHub MCP server as the single concrete consumer. That server is a compiled
   Go binary. The API is Python-only, and the CLI had no get command. The one
   proof case in the document did not fit the model being proposed.
2. **"No fallback ever" creates a correlated fleet-wide outage.** Every consumer
   hard-refusing against a single gnome-keyring daemon means one crash takes
   down every credentialed service at once - a risk plaintext files never had.
   Also: `pass` is installed and was never evaluated anywhere.

Plus: the `keyring` package auto-selects backends including a plaintext file
fallback (silently reintroducing the exact failure the module exists to kill);
the spec contradicted itself on missing-credential behavior; `vars()`/pickle/
`__eq__` survive the redaction.

### Huginn, round 2 - decomposition and the best fix in the review

Decomposition verdict: **not over-built.** Six to seven of eight files justified
for stated reasons. Only `naming.py` marginal, `backends/__init__.py` over-named.

And the single highest-leverage fix found by anyone:

> **`Secret` must never store the raw value as an instance attribute.
> `reveal()` re-fetches from the backend every call.**

That one change makes `vars()`, `__dict__`, `pickle`, and `deepcopy` safe *by
construction*, rather than defending each path individually.

Also caught: defining `__eq__` without `__hash__` silently makes the class
unhashable.

### Muninn - fleet history, and the incident nobody had found

**Found the incident the operator had been pointing at from the start.**
cortex-axon Task 495: `logs/axon-identity.log` serialized the full `process.env`
including a live GitHub PAT **on every connection**, until a redaction fix
landed. Operator ruling at the time: no rotation needed only because the repo
stayed private. The history-scrub tasks were still open and the **first purge
attempt had failed**.

Why that matters more than git-pulse: it was not a decision-fallback failure. It
was **ordinary logging swallowing a credential**. `audit()` cannot leak by
construction - but the moment `reveal()` hands back a plain `str`, the caller's
own unrelated logging can do exactly what `axon-identity.log` did. The proposal
had no consumer-side guidance at all.

Also: **R2's stated mitigation describes a mechanism that does not exist.** There
is no "no-prompt flag" in the Secret Service protocol. And the migration order
deletes the old credential file *before* rotating, with no rollback procedure.

And: Gemini's `settings.json` silently lost its **entire** `mcpServers` block -
all nine servers - found by accident during unrelated work. So "verify all four
clients" has to be a script, because manual verification is the method that
already missed a total config loss.

### security-engineer - the central claim is false

**CRITICAL.** The proposal claimed values never reach a model, "enforced
structurally, not by policy." On this host that is false:

```python
from pysecrets import get_secret
print(get_secret("github/pat").reveal())
```

Any agent can write and run that. Structural enforcement only ever covered the
MCP tool return path. Writing and executing code is these agents' *normal
function* - measured, 8+ Python MCP processes and 2 Claude instances as UID 1000.

Its framing, adopted: **a false invariant is more dangerous than no invariant**,
because it stops people looking for the paths it does not cover.

**And pysecrets can be bypassed entirely** - direct `secretstorage` access reads
every secret with no handle, no redaction, no audit entry. Measured:
gnome-keyring-daemon has **no AppArmor profile**, while `claude-desktop` and
browsers do.

Substrate verdict: adequate for v1, but the honest boundary must be stated, and
a **broker daemon running as a different user** (SO_PEERCRED peer checks,
per-binary allowlists, YubiKey touch) is the only thing that creates a real
process-level boundary. Name it as the v2 path rather than omitting it.

---

## Stage 8 - How the author responded

**Accepted:** never cache on the instance; pin to `secretstorage` not `keyring`;
`credentials.py` not `secrets.py`; rotate before migrating; `chattr +a`; resolve
the 5.3/5.7 contradiction; make `__hash__` a decision; cut `owner`/`scopes` from
metadata; restate the invariant honestly; name the broker as the v2 path.

**Rejected, with reason recorded:** a context manager for `reveal()`. Both
Huginn and security-engineer independently concluded it is theatre for immutable
Python strings.

**A reviewer conflict was adjudicated rather than silently resolved.** Huginn
said skip `chattr +a`; security-engineer said do it, because agent processes run
with `CapEff: 0x0` and cannot remove the flag without `CAP_LINUX_IMMUTABLE`.
Security won on measured evidence over general principle, and the disagreement
is recorded so the question stays settled.

---

## Stage 9 - Follow-up round

Huginn was idle and one blocking finding was still open, so it was sent back
with context it had lacked (the Go binary is being retired) and one question:
how do non-Python consumers get credentials while sibling modules are deferred?

Four candidates were put to it. It rejected three and endorsed
**`pysecrets exec --secret NAME=ENVVAR -- command`**, which injects into the
child process only and never touches stdout, a temp file, or shell history.

With three gaps attached, including one that only shows up because a specific
consumer exists: **playwright-mcp spawns browsers**, environment inherits to
grandchildren, and a browser runs third-party JS with a debugging port open.

**Process point:** feeding a reviewer the context it was missing turned a
blocking objection into a designed mechanism inside one exchange.

---

## Stage 10 - The process failed too, and that is recorded

Muninn, reviewing a credential system, **opened credential files and printed
their values** into the session transcript - which palimpsest indexes and makes
searchable.

The rule it broke was already written into `02-OUTLINE.md` as a constraint on
the module's code. **It was never written into the reviewer briefs.** That is
the proposal author's omission.

The generalizable lesson, and the reason this is in the record rather than
quietly fixed: **a control that binds the artifact but not the process around
the artifact is incomplete.** The module can guarantee its own log never holds a
value. It cannot guarantee that the review of the module, the debugging of it,
or the incident response about it does not.

Same shape as Muninn's own finding about `axon-identity.log`. The boundary of
the guarantee is narrower than the boundary of the risk.

---

## Where it stands

- 5 review deliverables received from 3 reviewers, 1 reviewer unavailable
- ~50 distinct findings
- Proposal documents revised: **0 so far** - consolidated revision is next
- Code written: **0**
- Phase 0 exit gate: **not met**

---

## The workflow, generalized

What this session is an example of:

1. **Interrogate the request until the real requirement surfaces.** The first
   ask was not the job.
2. **Recon before proposing.** Read the actual state. Correct your own wrong
   characterizations out loud.
3. **Do not start building.** The gate exists because being wrong is cheapest
   before code.
4. **Use the operator's own prior art.** Port what they already trust. Name its
   flaws directly.
5. **Verify the substrate by execution before designing on it.** Two scripts
   deleted a whole subsystem here.
6. **Write the design, and put your own weakest points in it.** Reviewers who
   have to find your soft spots waste half their pass.
7. **Escalate to independent adversarial review. Parallel, different lenses, no
   shared channel.** Record the reviewer that could not run.
8. **Record what each returned separately.** Summarizing three reviews into one
   entry destroys the thing you were trying to preserve - this happened here and
   had to be corrected.
9. **Adjudicate conflicts explicitly.** Two reviewers disagreed; the measured
   argument won and the reasoning is on the record.
10. **Send reviewers back with missing context** rather than treating round one
    as final.
11. **Record your own failures**, including failures in how you ran the process.
    A record that only contains the reviewers' findings against the artifact,
    and not the author's errors in running the review, is marketing.
12. **Only then write code.**
