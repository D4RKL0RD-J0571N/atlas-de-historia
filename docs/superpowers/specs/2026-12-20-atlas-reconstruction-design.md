# Atlas de Historia Reconstruction Design

## Status

Approved direction: reconstruct the application with a strict, human-reviewed development process, using the existing Atlas repository as the source of product behavior and story data. This document defines the design before implementation begins.

## Purpose

Build a dependable personal writing and worldbuilding workspace where the author can develop a long-form story, maintain a coherent world reference, and direct an AI assistant without giving it authority over canon.

The product is an authoring tool. It must not introduce game-design or gameplay concepts. The interface uses a warm editorial archive direction; this does not determine the visual style of the fictional world.

## Users and workflow

The primary user is the author working alone in focused, iterative sessions. Her work moves among story sections, prose, people, names, cultures, places, maps, chronology, rules, mysteries, and coherence questions. She can switch tasks freely. AI contributions are proposals for her review.

## Scope

### In scope

- Rebuild the existing Atlas capabilities after an explicit inventory and retention decision.
- Maintain structured worldbuilding records and links across story, characters, places, names, cultures, chronology, rules, creatures, resources, and maps.
- Preserve source material independently from extracted notes and rewritten prose.
- Track canon status, provenance, revisions, and conflicts.
- Support a focused AI workshop with configurable project rules and modes.
- Support Gemini and configurable OpenAI-compatible endpoints.
- Use the author's local Gemma llama.cpp server at `http://127.0.0.1:8080/v1` as the first local-provider acceptance target.
- Keep Antigravity Carbon as the development/planning model, distinct from Atlas runtime provider settings.
- Work locally first with portable data export, import, backup, and restore.

### Out of scope for the initial reconstruction

- Multiplayer, accounts, billing, cloud publication, or deployment.
- Automatically generated canon, automatic rewrites of source documents, or unreviewed AI writes.
- Determining the fictional world's visual art direction.
- Requiring remote model services for core authoring features.

## Product invariants

1. The author owns all creative decisions.
2. AI suggestions are separate, reviewable proposals.
3. No proposal becomes confirmed canon without an explicit author action.
4. Unknown information stays visibly unknown; the application and AI do not fill it in as fact.
5. Original source text is preserved and distinguishable from derived summaries and drafts.
6. Character knowledge and reader knowledge can differ and should be tracked separately when relevant.
7. Names are author-controlled; unnamed elements can retain descriptive placeholders.
8. Changes to world data retain provenance and support review or recovery.
9. Provider errors, incompatible protocols, and unavailable local servers must not corrupt project data.

## Confirmed story foundation

The following user decisions are confirmed constraints for the story seed and supersede conflicting assumptions in the previous draft:

- Jack is not originally from Earth. His true past is in the fantasy world. He died there, was revived as a baby, and was sent to Earth as a baby. The revival was entrusted to the White Tower mage; who arranged the Earth transfer remains open.
- A mysterious elven princess ordered the mage of the White Tower to resurrect Jack. She later became the queen of the dark elf clan. Why Jack was revived as a baby and why the princess intervened remain open.
- Lucian and the White Tower mage are best friends who have not seen each other for a long time. A possible future reunion may require Lucian to arrive through a portal; whether they meet again remains open. The mage also knew Jack. Lucian and the mage jointly sent Jack to Earth against the elven princess's will. Their purpose was to give Jack a better future, end his suffering, and keep him from ever returning to that planet. This was their decision, not an order from the princess, who had ordered Jack's resurrection. Jack eventually returned after being resurrected/reborn and sent to Earth as a baby, so their hope that he would never return was not fulfilled.
- The princess opposed sending Jack away because she wanted him to rule the medieval fantasy world and protect it from endless chaos. A Demon King always rises to take the place of the one who falls. "La tierra media" is only a descriptive phrase for the setting, not its proper name. The exact nature of the succession cycle and the world's proper name remain open.
- The author wants the person playing to define almost all of Jack's Earth-side past. Shared anchors are that Jack was known as a dangerous criminal because of his violent behavior, was sentenced to military service as punishment, and performed exceptionally well in that service across combat, strategy, leadership, endurance, and other abilities. The specific circumstances and details of his past remain customizable.
- Jack was made commander and sent with a team on a suicide mission to investigate the portals. Enemies intercepted and shot down the mission. Jack and some survivors fell into the forest.
- The journey through the portals erased Jack's other memories. At the forest opening, he remembers being commander and the mission to investigate the portals. As time passes, nightmares and fragmented memories reveal Lucian, Jack's past, and other truths. His origin outside Earth is discovered gradually in the fantasy world. The author has also established that Jack senses something supernatural in his abilities and keeps it secret out of respect for Lucian; how that respect persists before the relevant memories return remains an open continuity question.
- Lucian told Jack that he had brought him to Earth, but that account was a lie. The underlying truth is that Jack died in the fantasy world, was revived as a baby at the request of the elven princess who later became queen of the dark elf clan, and was sent to Earth as a baby. The White Tower mage was tasked with the resurrection. Who arranged the transfer to Earth and why Lucian concealed the truth remain open.
- Lucian and the White Tower mage knew who Jack was and what had happened to him before taking him to Earth. Lucian's statement that he had brought Jack was a knowing lie. Lucian and the mage sent Jack against the princess's will to give him a better future and end his suffering; Lucian's precise motive for lying about this remains open.
- In his earlier life in the fantasy world, Jack was tortured in many ways by the former Demon King. When Jack returns through a portal, that Demon King is dead and the monster underworld is in chaos without its king-god.
- The previous draft's assumption that the entire team dies is no longer a fixed event. Team survival is open to player decisions and later narrative consequences.
- Jack's relationship to the surviving team can continue into settlements or lands he establishes. They may follow him and participate in the communities he builds.
- The new world is not only a route back to Earth. Building a life and future there is a central possible direction; returning to Earth is an alternative.
- An oracle may narrate the story. The oracle's identity, knowledge, reliability, and relationship to Jack remain open.
- Earth should feel post-apocalyptic, chaotic, dangerous, and resource-scarce. References to Snake Plissken, Arkham City, and StarCraft II describe desired tonal qualities, not canon to copy.

These anchors support player-defined personality and history while preserving a shared inciting situation. Jack's broad competence and supernatural potential are confirmed, while their limits and origin remain open. The details of the Demon King succession cycle, Lucian's lie, and Jack's partial memory boundary remain to be developed. The design should allow differences in relationships and outcomes through bounded choices and tracked consequences rather than assuming an unbounded number of separately written branches.

## Reference library boundary

The author's anime and other media references should be documented in an independent reference library, separate from the original story canon and application design. Each reference dossier should distinguish observable source details from interpretation and transferable craft observations. Research should analyze narrative and worldbuilding techniques without reproducing long plot retellings or treating any reference's protected names, characters, settings, or signature scenes as material to copy.

## Proposed architecture

Use a modular web application with a typed client, a local backend, and a persistence layer chosen during Phase 1 architecture work. Keep domain concepts independent from UI components and provider SDKs. The existing repository uses React, TypeScript, Vite, and an Express server; these are candidates for continuity, not an unreviewed mandate. Phase 1 must compare retaining this stack with alternatives and record the decision before scaffolding.

The backend owns provider calls. The browser calls Atlas endpoints; the backend selects an adapter, constructs the request, streams results, handles cancellation, and returns normalized errors. This avoids requiring local-provider CORS in normal use and keeps credentials out of browser bundles.

Provider layer:

- **Gemini adapter:** native Gemini API configuration, with credentials supplied through a server-side secret.
- **OpenAI-compatible adapter:** configurable base URL, model identifier, optional secret, timeout, and supported generation settings. Intended to cover llama.cpp, LM Studio, and compatible Ollama endpoints.
- **Optional native Ollama adapter:** add only if a required operation cannot be covered by the OpenAI-compatible adapter.
- Profiles are named and editable. URL/model metadata can be stored locally. Credentials cannot be written to localStorage, exported project data, logs, or source control.
- Connection test and model discovery must state which protocol was tested and return actionable errors. They must not silently switch providers.
- The configured local Gemma endpoint is a profile for the author's environment, not a universal default. A cloud deployment cannot reach the author's loopback server.

For the Gemma acceptance target, the provider phase is considered successful only when Atlas can test the configured `http://127.0.0.1:8080/v1` endpoint from the local backend, identify or accept the served model ID, complete a streamed workshop response through that profile, cancel an in-progress response without corrupting the chat or project state, and report an unavailable-server/protocol error without exposing credentials. The evidence and exact model ID are recorded in the Phase 3 gate report. These are acceptance checks; they do not imply the endpoint must be online during design or documentation work.

Project data layer:

- Entities use stable IDs, explicit status, provenance, timestamps, and typed links.
- Imports preserve source documents. Extraction produces proposals separate from source text.
- Schema changes require a versioned migration and a backup/rollback strategy.
- Export/import must preserve statuses, links, proposals, references, history, maps, and drafts.

## Main modules

1. Project and focused writing tasks.
2. Story parts and prose drafts.
3. World archive with flexible categories and fields.
4. Names and naming systems.
5. People, relationships, and knowledge notes.
6. Timeline with cause, consequence, and participant links.
7. Schematic map editor with layers, markers, routes, and linked locations.
8. Coherence review for possible contradictions and manual notes.
9. AI workshop with modes, prompt rules, streaming, and reviewable proposals.
10. Data vault for source references, import/export, backup, restore, and revisions.

The Phase 0 inventory determines the exact feature parity target. No existing capability is removed without an author-approved scope decision.

## AI interaction contract

Each AI request receives a selected mode, relevant project context, recent conversation, and the shared authoring rules. The assistant should work in small steps and ask one focused question when appropriate. It must distinguish confirmed facts, provisional details, proposals, unknowns, discarded material, and conflicts.

Structured suggestions are validated before they become proposal cards. A malformed structured response cannot change data. The author can accept, edit, reject, or leave a proposal pending. Accepting a proposal creates editable project material in a non-confirmed status; it does not establish canon.

Prompt rules and mode instructions are versioned/configurable project artifacts, not hard-coded personality scattered through UI components. The author can inspect which instruction set is active.

## Development process

Development is gated by `DEVELOPMENT_CHECKLIST.md`, which is a required companion to this specification. Antigravity Carbon works one approved checklist item at a time, explains scope and acceptance criteria before edits, and stops at each phase gate for author review. A phase is not complete until its listed evidence exists and the author accepts it; no later phase begins before that acceptance. The app's current implementation is inspected as evidence and a reference; the rewrite is not allowed to discard behavior or seed data silently.

The repository's `AGENTS.md` contains persistent implementation rules. The checklist defines evidence required to close each phase. No deployment, publication, commit, or push is part of the initial build unless the author separately requests it.

## Key risks and mitigations

- **Feature loss during rewrite:** inventory and traceability matrix before implementation; import and parity gates before deleting old paths.
- **Provider incompatibility:** explicit adapter boundary and protocol-specific connection tests; distinguish OpenAI-compatible and native APIs.
- **Local endpoint not reachable from hosted preview:** local-first backend model and clear network boundary; do not treat 127.0.0.1 as remotely reachable.
- **Secrets leakage:** backend-only credentials; redact logs/errors; exclude secrets from exports and browser storage.
- **Model variation:** validate structured responses and keep all generated content in proposals.
- **Large project context:** select relevant records and bound context per request; disclose omissions rather than silently treating partial context as complete.
- **Migration/data loss:** versioned schema, backups, round-trip evidence, and rollback plan.

## Acceptance criteria for the design

- Development has explicit phase gates and per-task acceptance criteria.
- Existing Atlas behavior is inventoried before replacement.
- Runtime model providers are separate from Antigravity Carbon.
- The Gemma endpoint has an explicit local provider acceptance path and is not hard-coded as a universal default.
- AI cannot confirm canon or mutate project data without author review.
- Data export/import and migration are first-class requirements.
- No application rewrite starts before the author accepts the Phase 0 scope and Phase 1 architecture.
