# Atlas de Historia — Reconstruction Checklist

This is a gated, human-in-the-loop plan for rebuilding Atlas. Work one item at a time. Mark an item complete only after its acceptance criteria have evidence and the author accepts the phase gate.

## Phase 0 — Baseline and scope

- [ ] Capture the current repository status and preserve the existing branch/history.
- [ ] Inventory every existing section, interaction, data type, import/export path, AI mode, proposal flow, and map behavior.
- [ ] Mark each capability `KEEP`, `REDESIGN`, `REPLACE`, or `REMOVE (author-approved)`.
- [ ] Record current story seed and reference text as immutable source material.
- [ ] Record the author's newly confirmed story anchors and identify which older draft assumptions they supersede.
- [ ] Keep media-reference research separate from story canon; prepare a source/evidence-based reference analysis format.
- [ ] Identify current runtime, build, lint, and verification commands without running unrelated checks.
- [ ] Create a requirements traceability table linking each retained capability to a future module and acceptance criterion.
- [ ] Obtain author acceptance of the baseline and scope before architecture work.

**Gate 0 evidence:** capability inventory, source-data inventory, scope decisions, known risks, author acceptance.

## Phase 1 — Product and architecture decisions

- [ ] Define the local-first operating model and supported deployment boundary.
- [ ] Define frontend/backend responsibilities and the project persistence strategy.
- [ ] Define the canonical data model, statuses, provenance, relations, revisions, and migrations.
- [ ] Define how player-customizable Earth-side history and personality coexist with fixed narrative anchors for Jack, including his earlier torture, revival, and transfer to Earth.
- [ ] Define how Jack's broad military competence is represented, what limits it, and which parts of its origin remain mysterious.
- [ ] Resolve the memory boundary around Lucian: nightmares and fragmented memories reveal Lucian over time, while Jack hides his supernatural potential out of respect for him.
- [ ] Resolve the remaining details of Lucian's lie and Jack's transfer to Earth. The princess ordered the White Tower mage to resurrect Jack; Jack's death, revival as a baby, and transfer to Earth as a baby are confirmed. Her opposition to the transfer is explained by her intention for Jack to rule and protect the fantasy world.
- [x] Confirm that Lucian and the White Tower mage jointly sent Jack to Earth against the princess's will to give him a better future and end his suffering; the mage also knew Jack.
- [ ] Define what Lucian knew about Jack's identity and prior suffering, and later determine why he knowingly lied to Jack about taking him to Earth.
- [ ] Define the post-Demon-King state of the monster underworld as a worldbuilding and conflict thread without assuming its factions or outcome.
- [ ] Define the succession cycle in which another Demon King always rises after the previous one falls.
- [ ] Keep the oracle's knowledge boundary as an open narrative design item until the author chooses it.
- [ ] Define bounded choice and state tracking for team survival, relationships, settlements, and the Earth-return or new-world-life directions.
- [ ] Define provider profile fields and supported provider protocols.
- [ ] Define secret handling, connection testing, model discovery, streaming, cancellation, timeout, and error reporting.
- [ ] Define how project context is selected and bounded for each AI request.
- [ ] Define proposal schemas and author review actions.
- [ ] Record decisions and rejected alternatives in architecture decision records.
- [ ] Obtain author acceptance before scaffolding or replacing application code.

**Gate 1 evidence:** approved architecture and data-flow diagrams, provider contract, data/migration plan, security notes, accepted ADRs.

## Phase 2 — Foundation and shell

- [ ] Establish the approved application structure and scripts.
- [ ] Add typed API contracts and consistent validation/error handling.
- [ ] Build the responsive navigation shell using the approved warm editorial archive direction.
- [ ] Implement durable local persistence and verified backup/export/restore behavior.
- [ ] Add accessibility basics: keyboard operation, visible focus, labels, contrast, reduced motion.
- [ ] Add empty, loading, error, and recovery states.
- [ ] Verify the foundation before adding domain modules.

**Gate 2 evidence:** app starts and builds, persistence round-trip evidence, responsive walkthrough, accessibility checklist.

## Phase 3 — Provider gateway

- [ ] Implement a server-side provider interface with separate Gemini and OpenAI-compatible adapters.
- [ ] Add editable connection profiles: display name, protocol, base URL, model, optional auth, and request options.
- [ ] Add connection test and model discovery with per-provider capability/error details.
- [ ] Add the Gemma `llama-server` acceptance profile `http://127.0.0.1:8080/v1` without hard-coding it into production defaults.
- [ ] Support streamed responses, stop/cancel, timeouts, and recoverable failures.
- [ ] Redact credentials from logs, errors, exports, and browser persistence.
- [ ] Verify native Ollama only if required separately from its OpenAI-compatible endpoint.
- [ ] Verify that server-side connections avoid browser CORS dependence.

**Gate 3 evidence:** connection-test results, detected model result, streamed completion, cancellation, redaction check, failure-path evidence.

## Phase 4 — Authoring and worldbuilding modules

- [ ] Implement story sections and prose drafts with source/reference separation.
- [ ] Implement world archive records and custom categories/fields.
- [ ] Implement names, alternatives, pronunciation, origin, and chosen/placeholder states.
- [ ] Implement character relationships and knowledge boundaries.
- [ ] Implement or explicitly defer player-origin/background selections and their narrative state representation.
- [ ] Represent team-survival, relationship, and settlement consequences without requiring a separate full story branch for every combination.
- [ ] Implement chronology and causal links.
- [ ] Implement schematic maps, layers, markers, routes, and linked locations.
- [ ] Implement coherence review without automatic canon changes.
- [ ] Implement import/export and version history across the new schema.
- [ ] Trace each retained baseline capability to its rebuilt behavior.

**Gate 4 evidence:** module acceptance walkthroughs, data persistence checks, migration/round-trip evidence, traceability matrix complete.

## Phase 5 — AI workshop and personality rules

- [ ] Implement focused workshop modes for exploration, characters, cultures/places, names, chronology, coherence, prose, and summaries.
- [ ] Keep shared rules and per-mode instructions versioned and editable.
- [ ] Ensure requests include only relevant project context and recent conversation.
- [ ] Parse AI suggestions into validated proposal objects; malformed suggestions remain visible as text and cannot alter data.
- [ ] Support accept, edit, reject, and leave-pending actions.
- [ ] Ensure accepted proposals remain provisional/proposed unless the author explicitly changes their canon status.
- [ ] Make the active provider/model and request state visible.

**Gate 5 evidence:** one complete review flow per proposal type, prompt-rule inspection, malformed-response handling, no-auto-canon evidence.

## Phase 6 — Migration, polish, and release readiness

- [ ] Import the current Atlas seed and any user data without loss.
- [ ] Compare retained functionality against the Phase 0 traceability table.
- [ ] Review long-session usability, responsive behavior, keyboard flow, and accessibility.
- [ ] Review performance and large-project behavior.
- [ ] Review backup, restore, export, migrations, and rollback behavior.
- [ ] Remove dead paths only after feature parity and data preservation are verified.
- [ ] Prepare user documentation and a known-limitations list.
- [ ] Obtain author acceptance before any deployment or publication.

**Gate 6 evidence:** parity sign-off, data migration evidence, final verification report, author acceptance.

## Per-task execution card

Before each task, write:

- **Checklist item:**
- **Goal:**
- **In scope:**
- **Out of scope:**
- **Files/modules expected to change:**
- **Data or compatibility impact:**
- **Acceptance criteria:**
- **Checks to run:**
- **Rollback approach:**

After each task, report:

- **Changed:**
- **Evidence:**
- **Acceptance criteria met:**
- **Risks or limitations:**
- **Checklist status:**
- **Next item awaiting author direction:**

Do not continue automatically after a gate. Wait for the author to review the evidence and direct the next step.
