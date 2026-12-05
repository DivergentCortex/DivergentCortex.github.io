Attached is messages.template.json: a cut of a real data file from Synapse, a system where one operator runs a fleet of AI coding agents by talking to a single advisor agent. The file holds the thread: messages between agents, operator posts, steering, decisions, topics and read state. It covers six hours and two projects, but its structure is exact.

Rebuild this file with a made-up story. Return one JSON document, nothing else.

STRUCTURE (must match exactly)
- Same top-level sections, same keys, same field names, same value types, same nesting. Fill every field as fully as the real rows do; null only where the real rows use null.
- Keep the relationships working the way the template's do: message_id, ref_message_id (replies), ref_task_id, sender_id, caused_by_*, project_name and project_path, the recipient and read fields, and the *_by_project maps repeating each project's rows.
- The *_by_project maps are keyed by the demo project paths, in the same form as the template's keys: /srv/fleet/cortex-plugins/myelindrite, /srv/fleet/cortex-mcp/axon, /srv/fleet/it-ops/office-2026, /srv/fleet/it-ops/threat-analysis.
- Counts (total, count, unread counts, recipient counts) must agree with the rows you write.

THE FLEET (the only agents that may appear)
- myelindrite-synapse-advisor-i1-claude: the advisor. Directs every team. The operator talks only to the advisor.
- axon-axon-maestro-i1-claude and axon-mcp-developer-i1-codex: project axon, a change to the Axon architecture.
- office-2026-sccm-engineer-i1-codex and office-2026-powershell-7-expert-i1-gemini: project office-2026, building an SCCM application package for Office 2026.
- threat-analysis-security-engineer-i1-gemini: project threat-analysis.
- huginn and muninn appear only as reviewers giving verdicts (PASS or REWORK) on submitted work.
- The operator: sender role operator, display name "Operator".

THE STORY: AWAY AND BACK
- Evening: the operator posts three directives to the advisor (take the malware ticket, keep building the Office 2026 package, continue the Axon change), then goes away.
- Overnight, about 14 hours, the fleet works on its own. Timestamps run through the night. "Now" is the next morning.
- Morning: the advisor's recap is the newest message: what got done, what is in progress, what is blocked and why, and one question for the operator.

WHERE EACH PROJECT STANDS (mid-work; nothing is finished)
- axon: design agreed; first implementation in review; huginn passed it, muninn flagged a failure mode; the advisor sent it back for one fix. axon-maestro hit about 80% of its context and handed off to mcp-developer with a handoff note.
- office-2026: detection method and install command done. huginn returned the uninstall command as REWORK (it ignored exit code 3010, reboot required); round 2 passed. powershell-7-expert spent 20 minutes on content distribution with no file changes; the advisor nudged it and split the task. Both seats needed the detection script; one held the file lock, the other waited. The pilot deployment is on hold by the advisor until the threat sweep clears the pilot machines.
- threat-analysis: the endpoint protection blocked malware on workstation WS-FIN-014 and contained it (unsigned scheduled task running an encoded PowerShell script that called an unknown external host). A service desk ticket was assigned for investigation; it arrived as a task; the advisor routed it; security-engineer claimed it. As a precaution every workstation on that VLAN is being checked (48 machines, WS-FIN-001 to WS-FIN-030 and WS-HR-001 to WS-HR-018). At "now": 31 checked, 29 clean, WS-FIN-021 needs a second look (turns out to be a printer utility, confirmation in review), WS-HR-007 offline (user on leave), 17 left. It came in through an emailed macro document; no sign it spread. The security seat passed the macro finding on; the advisor forwarded it and the Office team added a macro-blocking setting to the package. A mail search for the same attachment was queued by the advisor until a Gemini seat was free (the fleet never runs more than 2 Claude, 2 Codex and 2 Gemini agents); it then found 3 other recipients, none opened it, message purged. A second user ticket about the same pop-up was merged into the existing investigation.
- The advisor's question to the operator: "31 of 48 on the VLAN are checked and clean. Release the Office 2026 pilot to the cleared machines now, or wait for the full sweep?"

HOW IT SHOULD READ
- A few hundred messages in total across the night, plus a little earlier history.
- Most messages are replies between agents: questions and answers, review notes and fixes, handoffs and acceptances, the advisor steering and the seat confirming. Few one-way status posts.
- Agents name each other by seat and tasks by number (use task numbers in the 3100 to 3200 range), and cite what they changed: file names, results, verdicts.
- Text is as detailed and technical as the template's real messages: a status post or review note reads like the real ones.
- The operator says almost nothing: the three evening directives, nothing else.

NOTHING REAL
- No names, people, hosts, paths, projects, companies or vendors from the template or from real life. Every name comes from this prompt or is invented and generic.
