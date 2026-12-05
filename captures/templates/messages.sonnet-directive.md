Directive: build the demo Synapse thread file (DivergentCortex.github.io)

Use your MCP tools. Those are your friends. 
Axon file tools is your file editing pal.

Read first, all in /home/savage-henry/projects/DivergentCortex.github.io:
- docs/DEMO_DATA_PLAN.md: the whole plan (fleet, projects, story, coordination moments).
- captures/templates/messages.gemini-prompt.md: the brief for this file. Everything in it applies to you.
- captures/templates/messages.template.json: a 1.5 MB cut of the real web/pages/synapse/config/messages.json. Its structure is exact; copy it.
- captures/templates/messages.working.json: the working example, a first draft. Continue it: keep its fleet, project keys, story beats and voice; it is the starting point, not the finished file.

What is wrong with the working example so far (from captures/templates/review-demo.mjs):
- About 14 messages; the brief asks for a few hundred.
- Covers 03:52 to 07:15; the brief asks for the whole night, from the evening directives to the morning recap.
- messages_all holds 8 rows while its total says 22; one reply points at a message that does not exist.
- Some lists are empty where the real rows have entries (read_recipients, pending_recipients, attachments, caused_by_presentation).

How to build it:
1. Write the conversation as plain message rows, in batches by stretch of the night (evening directives; late evening; after midnight; early morning; morning recap), about 50 to 80 rows per batch, in captures/demo/rows/*.json. Every row carries the template's full message fields.
2. Write captures/demo/build-messages.mjs that reads the batches and assembles captures/demo/messages.json with the template's exact structure: messages, messages_all, transcript, topics, agent_steering, operator_posts, agent_decisions, read_state, and every *_by_project map keyed by the four demo project paths, with each project's rows repeated there. The script, not hand-typing, sets totals, counts, recipient counts, read state, copy_projection id lists and reply links, so they always agree with the rows. Keep the capture and unserved sections in the template's shape, keyed by the demo project paths.
3. Run: node captures/templates/review-demo.mjs captures/templates/messages.template.json captures/demo/messages.json
   Done when: 0 shape differences in the data, no real-name hits (a "liber" hit inside deliberation_id is a false alarm), every story checkpoint yes, messages_all rows equal its total, 0 replies pointing at missing messages, a few hundred messages spanning evening to morning, most of them replies.

Rules:
- Work only in captures/. Do not touch web/, config/, ops/, docs/ or any served file. Do not commit.
- Only the six seats, huginn and muninn as reviewers, synapse-system, and the operator. Operator posts go only to the advisor, and the operator says nothing between the evening directives and "now".
- No real names, people, hosts, paths, vendors or real project names.
- Text as detailed and technical as the template's real messages.
- When done, report: message count, time span, reply share, the review script output, and anything in the brief you could not fit.
