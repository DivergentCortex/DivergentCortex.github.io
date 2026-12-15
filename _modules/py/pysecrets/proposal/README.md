# pysecrets Proposal - Reviewer Entry Point

**Status: IMPLEMENTED AND HISTORICAL. The module shipped. This record preserves the reviewed design and its rationale; current behavior lives in `../docs/README.md`, `../docs/ARCHITECTURE.md` and `../../../docs/architecture/secrets-contract.md`.**

This proposal described the fleet-wide credential system that is now implemented.
The operator's instruction was to get independent review before building, and
that review happened before the code was written.

Read the three documents in order. Then attack them.

---

## Reading order

| # | Document | What it covers |
|---|---|---|
| 1 | `01-DESIGN.md` | Problem, scope, verified environment facts, design, threat model, seven named risks (R1-R7), reviewer questions |
| 2 | `02-OUTLINE.md` | Exactly how it gets written: file tree, per-file contracts, function signatures, size budgets, mandatory constraints |
| 3 | `03-ROADMAP.md` | Phases and exit gates |

Changes to this proposal are recorded in `../CHANGELOG.md`.

---

## The short version

Credentials move from plaintext files at mode 600 into the OS keystore
(`org.freedesktop.secrets` / gnome-keyring, verified running on this host).
Retrieval returns a handle object that redacts itself on every stringification
path, with a single audited `reveal()` chokepoint.

**The invariant: credential values never reach a model.** No MCP tool returns a
value, and none can be configured to. Agents see names and rotation metadata.
Only the server process making the upstream call sees a value.

---

## Why this exists - the incident

Recorded at `caledon/git-pulse/.claude/agent-memory/cortex-toolbox-the-doctor/
project_git-pulse-agent-commits.md`.

An autonomous commit agent's decider endpoint died. A fallback silently took
over, staged every file not matching one of four filename globs, and pushed.
Content-based secret detection existed nowhere in code, only as an instruction
to the model that was offline. Commit messages were fabricated by a template
while carrying a trailer claiming a model wrote them. A duplicate systemd unit
stayed enabled for a week after it was supposedly disabled.

Two lessons this design inherits:

1. The silent fallback was the failure, not the dead endpoint.
2. There was no record of what touched what. Reconstruction took archaeology
   through commit trailers weeks later.

---

## Supporting evidence

Read as needed. Do not take the proposal's characterization of these on faith.

| Path | What it is |
|---|---|
| `caledon/git-pulse/.claude/agent-memory/cortex-toolbox-the-doctor/project_git-pulse-agent-commits.md` | The incident record |
| `SccmScripts/SccmToolkit/Public/Utilities/Get-RookStoredCredential.ps1` | Operator's current production prior art. The model this is based on. |
| `General_Scripts/Encrypted_Credential_Management.ps1` | Older prior art, AES key files |
| `General_Scripts/Update-ScheduledTaskCredentials.ps1` | Consumer pattern, single materialization point |
| `cortex-toolbox` skill `doctrine-secrets` | The existing fleet doctrine this supersedes |
| `modules/py/INDEX.md`, `modules/docs/capability-families.md` | The module contract and Promotion Rule this must satisfy |
| `cortex-mcp/.archives/_scratch_verify/` | Environment probe scripts and their measured output |

---

## What I want attacked

The proposal states its own weakest points in `01-DESIGN.md` section 7 as risks
R1 through R7, and asks seven direct questions in section 10. Start there, then
go after whatever else you find.

High-value targets:

1. **The no-fallback rule.** Is refusing to start correct engineering, or is it
   dogma imported from an unrelated incident?
2. **Handle redaction completeness.** `__str__`, `__repr__`, `__format__`,
   `__bytes__`, `__eq__` are covered. What leak path is still open? Pickling?
   `copy`? `logging` argument interpolation? A debugger? `vars()`?
3. **R2, the locked-collection hang.** A non-interactive process hitting an
   unlock prompt may hang rather than fail. A hang is worse than an error for a
   daemon. Is the proposed mitigation sufficient?
4. **R3, `reveal()` return lifetime.** Python cannot reliably zero a `str`. Is
   a context manager worth the ergonomic cost, or is this unfixable theater?
5. **Threat model honesty.** `01-DESIGN.md` section 6 lists what this does NOT
   defend against. Is anything on that list something that should be in scope,
   and is anything on the "defends against" list overstated?
6. **Is the OS keystore the right substrate at all?** Note `age` and `sops` are
   NOT installed on this host. `pass` IS.
7. **What is missing entirely.**

Findings ranked most severe first. Do not soften. If the approach is wrong, say
so and say what replaces it.
