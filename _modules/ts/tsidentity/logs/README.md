# tsidentity logs

tsidentity declares the tslogger targets `ident.binding`, `ident.reservations` and `ident.presence`
at import and exports the eleven targets of pyidentity's identity log as `IDENTITY_LOG_TARGETS`:
`ident.binding`, `ident.generation`, `ident.seat`, `ident.reservations`, `ident.registration`,
`ident.activation`, `ident.labels`, `ident.control`, `ident.lease`, `ident.presence` and
`ident.reclamation`. The host chooses the files and opens the targets at startup.
`openIdentityLogs(logName, { start })` opens all eleven under the project root's `logs` folder
(`logsDirectory` names another folder):

- `<logName>.log`: every target except the two below. `ident.binding` carries startup adoption,
  managed tmux seat association, dead-host binding closure, process association, ancestry
  verification, attachment, release recording, admission, listener lifecycle and stop, and
  revocation events. The lines name `agent_id`, `server`, `client` and `binding_id` where known.
  `ident.reservations` carries reservation reads and releases.
- `<logName>.presence.log`: `ident.presence`, the joined and left thread records.
- `<logName>.reclamation.log`: `ident.reclamation`.

`includeBinding: false` skips `ident.binding` for a host that opens it with `initLog`. The module
writes records only to `ident.binding`, `ident.reservations` and `ident.presence`; the other
eight targets are listed so a host's identity log layout matches pyidentity's.

Records for a declared target are dropped until the host opens it. The test suite logs to a
temporary directory, not to this folder. Rotation, archival and the 500 KB ceiling belong to
tslogger. Fixed refusal codes are logged by code and every other failure by exception class only,
with the one exception of the fixed-wording `ProcessInspectionError` text, so a driver message
carrying a connection string or token never reaches a log.
