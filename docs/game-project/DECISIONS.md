# Project Decisions

Append decisions in chronological order. New decisions do not silently rewrite canon or erase earlier rejected approaches.

## D-001 — Use Unity for the game project

- **Status:** Confirmed by author.
- **Decision:** Unity is the engine for the separate game project. Godot was considered earlier but is no longer the selected engine; the author prefers Unity's CLI workflow.
- **Reason:** Author preference and terminal-oriented workflow.
- **Consequences:** Use a pinned Unity LTS version, C#, and the Unity CLI where supported. Keep this game separate from the Atlas React app.

## D-002 — Use Survival-Sandbox as the first technical baseline

- **Status:** Confirmed as direction; details pending Phase 0 audit.
- **Decision:** Start from the existing Survival-Sandbox prototype's structure and learned mechanics. Do not treat it as code already ported to Unity.
- **Reason:** It already explores top-down survival, gathering, building, combat, progression, and persistence.
- **Consequences:** Audit the source, assets, and tests, then choose preserve/adapt/rebuild/defer per system. Keep the original repository intact.

## D-003 — Top-down 2D is the first prototype camera

- **Status:** Confirmed as the first-version direction; final art direction is open.
- **Decision:** Use top-down 2D to validate the survival/world loop first.
- **Reason:** It matches the prototype baseline and supports a small first slice.
- **Consequences:** Future side-scroller, first-person, and visual-direction experiments remain open; do not invest in final art or a renderer until the author chooses.

## D-004 — Author approval gates every development phase

- **Status:** Confirmed process requirement.
- **Decision:** Antigravity completes one checklist task and presents evidence before the author directs the next.
- **Reason:** The author wants a human-involved learning process with small focused tasks.
- **Consequences:** No one-prompt full game, no automatic canon, no broad implementation from future-scope ideas.

## Open technical decisions

- Which Unity 6 LTS Editor patch is installed and pinned at project setup.
- Which Unity 2D template/render pipeline is the best temporary foundation.
- Exact local project/repository path and GitHub repository arrangement.
- Which prototype assets have clear origin and reuse permission.
- What slice proves the first survival loop, and how the opening's no-hunger/no-sleep anomaly works.
- What save state the first slice needs.
