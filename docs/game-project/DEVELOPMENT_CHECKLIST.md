# Unity Game Development Checklist

This checklist governs the separate Unity game project. It does not replace the Atlas app reconstruction checklist. Complete one task at a time; stop at every gate for author review. Do not check future work as done.

## Phase 0 — Baseline and slice boundary

- [ ] **0.1 Audit Survival-Sandbox and environment.** Record repo URL, branch, commit SHA, source/build/test facts, systems, asset provenance, Unity CLI/editor versions, and Antigravity integration state. Do not scaffold yet.
- [ ] **0.2 Map candidate systems.** Mark each prototype area `PRESERVE`, `ADAPT`, `REBUILD`, or `DEFER`, citing files and reason.
- [ ] **0.3 Define vertical slice.** Confirm one playable start, player goal, one survival loop, story clue, player-alone completion, and a clear stopping point.
- [ ] **0.4 Choose project location and repo boundary.** Decide whether the game gets a new GitHub repo, a new local repo, or another explicit arrangement. Keep it separate from Atlas and the source prototype.
- [ ] **0.5 Confirm Unity setup.** Pin installed LTS/editor version, project template/render pipeline for the temporary top-down prototype, required CLI/Antigravity setup, and no-cloud setting.

**Gate 0 evidence:** baseline report, system map, slice statement, asset/licensing notes, environment versions, project boundary, author acceptance.

## Phase 1 — Empty Unity foundation

- [ ] **1.1 Create the approved Unity project with the installed/pinned LTS and chosen 2D template.** No gameplay feature work.
- [ ] **1.2 Establish Git hygiene.** Unity `.gitignore`, text serialization, visible meta files, clean initial commit, and large-file policy before adding large assets.
- [ ] **1.3 Add the smallest project structure.** Scenes and folders needed for the slice only; document how to open, run, and build from CLI.
- [ ] **1.4 Establish one verification command path.** Confirm Editor launch, C# compilation, and an empty development build through documented Unity CLI or Unity Editor workflow.

**Gate 1 evidence:** exact editor/template version, project opens, compile/build evidence, Git status clean, author accepts the foundation.

## Phase 2 — Playable forest survival slice

- [ ] **2.1 Create a compact greybox forest test area.** Temporary shapes are fine; no final art production.
- [ ] **2.2 Add player movement, camera, collision, and interaction.** Keep controls minimal and document them.
- [ ] **2.3 Add one resource-to-shelter loop.** One or two resources, one useful tool/action, and one safe-place improvement.
- [ ] **2.4 Add readable survival pressure.** Test time/threat/weather/shelter pressure without contradicting the opening's “not hungry/cannot sleep” anomaly; resolve the relationship with the author first.
- [ ] **2.5 Add one authored story clue.** Show it as a proposal to the author before treating it as canon.
- [ ] **2.6 Play through alone and record observations.** Check whether the player can find shelter and understand the immediate goal.

**Gate 2 evidence:** reproducible play path, annotated controls, survival loop observations, build/run result, known issues, author acceptance.

## Phase 3 — Story and player-history foundation

- [ ] **3.1 Choose the opening sequence.** Portal fall, crash, forest awakening, weather, item, and mission memory in an author-approved order.
- [ ] **3.2 Define the player-configurable Earth background.** Keep options consistent with criminal classification, military sentence, exceptional service, and portal mission.
- [ ] **3.3 Define knowledge boundaries.** What Jack, the oracle (if retained), Lucian, the mage, the princess, survivors, and public history each know.
- [ ] **3.4 Build a small narrative state model.** Only states required for the slice; proposals remain separate from confirmed canon.
- [ ] **3.5 Verify memory/power clues.** Each reveal points to an existing mystery and does not invent its answer.

**Gate 3 evidence:** approved beat outline, knowledge/continuity table, player-choice schema, in-game text reviewed by author.

## Phase 4 — Companion experiment

- [ ] **4.1 Define one companion's goal, needs, authority, and failure conditions.** Do not start with unlimited followers.
- [ ] **4.2 Prototype survival with one optional companion.** Compare player-alone and companion paths.
- [ ] **4.3 Add only the commands and state the test needs.** No army command suite without evidence.
- [ ] **4.4 Review agency and social status.** If coercion, enslavement, or rank advancement appears, author defines the institutions and narrative treatment before implementation.

**Gate 4 evidence:** observed difference between solo and companion play, authored character motivations, edge cases, author acceptance.

## Phase 5 — Progression, world growth, and deeper systems

- [ ] Revisit training, combat, magic, latent near-divine power, and memory-recovery progression.
- [ ] Revisit handcrafted versus deterministic world expansion.
- [ ] Add settlement, NPC, relationship, economy, or social hierarchy systems only when they serve an approved story/game goal.
- [ ] Design saves and migrations before persistent settlements, followers, or branching world state.
- [ ] Add a first mutually exclusive long-term decision only after its causes and consequences are authored.

**Gate 5 evidence:** approved system specs, playable proof, save/migration plan, authored narrative consequences.

## Phase 6 — Production readiness

- [ ] Select final art direction and asset pipeline through author-led exploration.
- [ ] Replace placeholders only after each region/character/system has a defined requirement.
- [ ] Review accessibility, performance, save recovery, platform support, and input options.
- [ ] Verify external licenses and attribution for every shipped asset.
- [ ] Prepare a tested release path only after platform and distribution choices are approved.

**Gate 6 evidence:** authored visual bible, content/asset provenance, target-platform verification, release checklist, author approval.

## Per-task card — required for every Antigravity task

Before work:

- **Checklist ID and goal:**
- **Player-facing result:**
- **In scope:**
- **Out of scope:**
- **Files/scenes/assets expected to change:**
- **Assumptions and canon status:**
- **Acceptance criteria:**
- **Commands/checks:**
- **Data/save/asset impact:**
- **Rollback:**

After work:

- **Changed:**
- **Evidence and command output:**
- **Acceptance criteria met/not met:**
- **Limitations or new questions:**
- **Checklist status:**
- **Next single item awaiting author direction:**

## Gate rule

Antigravity may prepare a proposal for a future item, but must not implement it. A phase advances only after the author reviews the evidence and explicitly directs the next item. “Looks good” feedback applies to the presented task; it does not authorize a large bundle of future work.
