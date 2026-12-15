# pysecrets - Roadmap

Status: IMPLEMENTED AND HISTORICAL. Phases 0-4 shipped; Phase 5 was scoped separately; Phase 6 (sibling language modules) remains deferred by operator directive. This roadmap is retained as design history and is not a current work plan.

Every phase has an exit gate. A phase is not complete because the work was
done. It is complete because the gate was verified by execution and the output
was read.

---

## Phase 0 - Proposal and review

**Current phase.**

Work:
- Design proposal (`01-DESIGN.md`)
- Build outline (`02-OUTLINE.md`)
- Roadmap (this file)
- Independent review: huginn, muninn, security-engineer, and a cross-model
  (GPT/Codex) pass

Exit gate:
- All four reviews returned
- Every finding either applied to the proposal or explicitly rejected in
  `CHANGELOG.md` with a stated reason
- The seven open questions in `01-DESIGN.md` section 10 have answers
- Operator approves the revised proposal

**Do not write code before this gate passes.** The whole point of the review is
that it happens while changing the design is still free.

---

## Phase 1 - Core module

Build order follows dependency direction, logging first per
`mcp-server-build`:

1. `errors.py` - exception hierarchy
2. `naming.py` - name policy and validation
3. `audit.py` - wired to `pylogger`, signature incapable of carrying a value
4. `backends/base.py` - the Protocol
5. `backends/secretservice.py` - the only v1 backend
6. `credentials.py` - `Secret` handle and orchestration

Exit gate:
- Every unit test in `tests/` passes, verified by reading actual runner output
- `test_audit_no_leak.py` passes: a known sentinel value is written, every code
  path exercised, and the entire `logs/` tree greps clean for that sentinel
- Redaction verified for `str`, `repr`, `format`, `%`-format, `bytes()`, `==`,
  and inside a raised traceback
- A locked collection produces an error and does not hang (risk R2 resolved by
  test, not by assumption)
- No fallback path exists anywhere in the source

---

## Phase 2 - CLI

Work: `cli.py`, `examples/`.

Exit gate:
- Live round trip against the real keystore using a throwaway probe credential:
  set, list, status, get, remove
- Value never appears in shell history or `/proc/<pid>/cmdline`
- Log rotation fires at the configured threshold, verified by writing past it
- Exit codes behave as specified

---

## Phase 3 - Migrate the GitHub PAT

The first real consumer. Sequenced deliberately, per `01-DESIGN.md` section 8.

1. Store the PAT via `pysecrets set github/pat`
2. Prove retrieval from a real MCP server process, not a test harness
3. Remove `~/.config/github-mcp/env`
4. Rotate the PAT (open question R7: the old value was plaintext on disk and
   should be considered compromised)
5. Reduce or retire `launch.sh`
6. Verify all four client registrations still work: `~/.claude.json`,
   `~/.codex/config.toml`, `~/.gemini/settings.json`,
   `~/.config/Claude/claude_desktop_config.json`

Exit gate:
- GitHub MCP access works with zero plaintext credential files on the box
- All four clients verified individually. Registration drift between clients is
  a previously observed failure mode in this fleet, not a hypothetical.

---

## Phase 4 - Promotion into the modules repo

Move `cortex-mcp/pysecrets/` to `modules/py/pysecrets/`.

Work:
- Satisfy the structural contract from `modules/py/INDEX.md`: `INDEX.md`,
  implementation, `examples/`, `tests/`, `DOCTRINE.md`
- Write `modules/docs/architecture/secrets-doctrine.md` and symlink it as
  `pysecrets/DOCTRINE.md`
- Promote "Secrets and credential security" from Later Expansion to Active in
  `modules/docs/capability-families.md`
- Update `modules/py/INDEX.md` active family list

Exit gate:
- Structural contract satisfied
- Imports resolve from the canonical `py/` family root
- The existing `doctrine-secrets` skill is updated or retired, since its
  current guidance (plaintext file at mode 600) is superseded

---

## Phase 5 - Unblock the GitHub server

`pysecrets` was always the dependency. The GitHub server gets built on it from
its first line rather than retrofitted.

That build is scoped separately and is not part of this roadmap.

---

## Phase 6 - Sibling language modules

**Deferred by operator directive. Do not start.**

`shsecrets`, `tssecrets`, `jssecrets`, and the PowerShell equivalent get built
only after `pysecrets` is solidified and proven in production use. When that
happens, functionality is copied from the proven reference, not independently
reinvented per language.

Entry gate for this phase:
- `pysecrets` has been in real use long enough to surface defects
- No open findings against it
- Operator explicitly authorizes the port

---

## Sequencing note

Phases 1 through 3 are strictly ordered. Phase 4 can overlap Phase 3 only if
Phase 3's exit gate is already met. Phase 6 does not begin under any
circumstance until explicitly authorized.
