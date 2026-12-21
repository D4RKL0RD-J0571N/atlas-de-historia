# Survival-Sandbox → Unity: Prototype Adaptation

## Source and purpose

The author's public [`Survival-Sandbox` repository](https://github.com/D4RKL0RD-J0571N/Survival-Sandbox) is the first technical baseline for the game prototype. Its README identifies the project as **Stratawild**, a top-down 2D survival sandbox built with TypeScript, React, Vite, a custom WebGL2 renderer, and IndexedDB persistence. The repository is MIT-licensed. Its design/architecture documents and current source should be audited before implementation.

The goal is to preserve useful game-design knowledge and validate mechanics sooner. This is not a request to translate the whole TypeScript project into C# or keep Stratawild's current setting and progression.

## What the prototype appears to offer

The repository describes and implements a reusable starting point in these areas:

- A top-down world renderer, input/camera targeting, creature and object interaction.
- Gathering, mining, tool tiers, crafting, consumables, combat, health, stamina, hunger, and status effects.
- Placeable camp/world structures, campfire warmth/healing, chests, and buildable defensive pieces.
- Character attributes, skills, perks, and equipment.
- Deterministic seed-based region generation and a connected-world map.
- A data-driven separation between definitions/configuration, runtime state/simulation, persistence, and presentation.
- Developer inspection/editing utilities and a structured verification workflow.

These are starting points to inspect, not requirements to retain. The repo's `rpg.ts` currently expresses conventional attribute/skill/XP/perk growth; Jack's nearly divine forgotten past may need a different progression model. The repository has creatures and combat, but the Phase 0 audit must verify whether any actual companion, dialogue, quest, or authored narrative systems exist before concluding they are missing.

## Preserve / adapt / rebuild / defer

| Area | Starting disposition | Reason and next check |
|---|---|---|
| Resource gathering and simple tool use | **Adapt** | A practical way to test the forest survival loop. Replace mining/farming assumptions that do not fit the selected region. |
| Shelter, campfire, storage, and basic building | **Adapt** | Directly supports Jack seeking a safe place. Audit how construction, placement, and persistence work before selecting Unity equivalents. |
| Health, stamina, hunger, and status effects | **Adapt** | Useful survival foundation. The opening draft has Jack not feeling hunger and unable to sleep; decide whether the first sequence delays or reinterprets normal survival meters. |
| Combat and creature AI | **Audit, then adapt** | Jack is an exceptional soldier, but his current power should not be invented from generic damage multipliers. Keep the first threats small. |
| Attributes, XP, and perks | **Rebuild selectively** | Do not assume a level-up ladder fits latent near-divine power, memory, military expertise, and training. Preserve only systems that serve author-approved character development. |
| Procedural world generation | **Defer broad use; preserve ideas** | Use a hand-shaped first forest slice if it improves narrative and tutorial control. Revisit deterministic generation after the slice's needs are clear. |
| Save persistence | **Adapt after data plan** | Preserve player work and seed/version data. Design schema and migrations before adding persistent companions or settlements. |
| Rendering and current visual assets | **Temporary reference only** | Keep top-down as the first prototype camera, not final art direction. Verify asset source and license individually before reuse. Placeholder art is sufficient for mechanics. |
| Followers, army, settlements, social ranks, story choice, oracle, and broad magic | **Defer** | These require worldbuilding and distinct design work. Do not inherit them from aspirational scope before the first survival loop is validated. |

The dispositions are preliminary. The Phase 0 audit must update them with concrete code paths, asset origins, test/build evidence, and the current commit SHA.

## Unity translation principles

- Translate **behaviour and intent**, not React, WebGL, or TypeScript code literally.
- Keep the first project on a normal Unity 2D path with authored scenes and placeholder visuals. Avoid DOTS/ECS or custom rendering until measured requirements justify them.
- Separate content definitions from mutable save state. Use Unity-native authoring where it helps the author iterate; do not create a framework for systems that do not exist yet.
- Keep story content authored and reviewable. AI proposals and procedural outputs do not become canon automatically.
- Use version-controlled text serialization for scenes/prefabs where practical; include `.meta` files and set a consistent editor/version baseline.
- Save migration and rollback are required before changing persistent data once real player saves exist.
- Keep all prototype source/history intact. A new Unity project should be created separately after the Phase 0 baseline and file location are approved.

## Unity CLI workflow

As of **20 December 2026**, Unity has announced **Unity 6.7 LTS** and its Unity CLI; the CLI is currently marked experimental in Unity's documentation. It supports terminal-first editor/project management and agent workflows, but every command must be checked against the locally installed CLI version.

Official references:

- [Unity 6.7 LTS announcement](https://unity.com/blog/unity-6.7-lts-is-now-available)
- [Unity CLI usage](https://docs.unity.com/en-us/unity-cli/use-unity-cli)
- [Unity CLI command reference](https://docs.unity.com/en-us/unity-cli/reference)
- [Unity CLI setup for Antigravity](https://docs.unity.com/en-us/unity-cli/replace-mcp-server-unity-cli)
- [Unity CLI November 2026 release notes](https://docs.unity.com/en-us/unity-cli/release-notes/2026/november)

Candidate commands to validate in Phase 0/1 (not run as part of this documentation task):

```powershell
unity --version
unity --help
unity editors
unity setup antigravity --dry-run
```

After the author approves the environment setup and project location, use the installed version's documented commands to install the chosen LTS, prepare Antigravity's Unity integration, and create a **local-only** project with `--no-cloud`. Avoid enabling Unity Cloud or adding remote services for this unfunded first prototype. Do not assume the CLI can replace visual Editor work; use it for repeatable terminal tasks, builds, and checks where supported.

## Licensing and asset check

The GitHub repository reports an MIT license for the repository. Before moving assets or generated material into Unity, inspect the exact file's provenance, embedded notices, and any external tool/model terms. The MIT repository license does not by itself answer every third-party asset or generated-content question.
