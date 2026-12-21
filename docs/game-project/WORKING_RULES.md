# Antigravity Working Rules

These rules apply to Antigravity Carbon and any AI or developer helping with the separate Unity game.

## Human-directed development

- Jostin is creative director, canon owner, and learner. The technical lead explains decisions and gives the author real implementation steps.
- Work from a single approved checklist item. Keep changes small enough to understand and revert.
- Before editing, state the exact scope, files, acceptance criteria, and relevant assumptions.
- Do not skip a gate, work several future checklist items, or quietly widen scope.
- Explain a new Unity concept when it first affects the task. Prefer a working, inspectable example over a large abstraction framework.
- A plan is not evidence. Report actual editor/compiler/build/test output for checks that were run.

## Canon and narrative

- Treat `CANON_AND_OPEN_QUESTIONS.md` as the current canon boundary.
- Never promote AI-generated ideas, procedural text, imported reference details, or player options to canon without the author's explicit choice.
- Preserve proposed, provisional, confirmed, unknown, discarded, and conflicting states.
- Keep source prose immutable when importing it. New versions and rewrites are separate drafts.
- Let the author choose all proper names. Use descriptive placeholders when a name is undecided.
- When a task reveals a contradiction, stop and ask the author to resolve that exact conflict.
- Abstract craft observations from anime/manga references. Do not reproduce signature characters, names, dialogue, scenes, lore, or world structures.

## Unity and code

- Unity is the engine. Use the pinned Unity LTS and the project's installed CLI version.
- Prefer Unity CLI for repeatable terminal workflows because the author prefers CLI. Check `unity --help` before relying on syntax; the Unity CLI is experimental and command details can change.
- Use Editor GUI steps where visual inspection or authoring is clearer. Do not force visual tasks into headless scripts.
- Start with simple C# and Unity 2D features. Avoid DOTS/ECS, generic gameplay frameworks, custom renderers, and service architecture without a measured requirement.
- Keep gameplay state separate from presentation where that makes the slice easier to inspect and save. Avoid adding layers that do not serve a current task.
- Keep scenes/prefabs and their `.meta` files together in version control. Do not hand-edit generated binary assets.
- Do not introduce cloud services, paid assets, multiplayer, analytics, or monetization to the first slice.
- Do not expose tokens or machine-specific paths in source, logs, reports, or screenshots.

## Testing and safety of changes

- Run only the focused checks in the approved task card or checks the author requests.
- Every gameplay change needs a human-readable acceptance path and evidence from play, a scene, a build, or a focused test appropriate to that task.
- Inspect `git status` before and after each task. Do not overwrite unrelated work.
- Never delete/reimport large asset folders, rewrite repository history, commit, push, or publish without explicit author instruction.
- Keep saves versioned. Before changing persistent data, document the schema change, migration, and recovery path.

## Communication format

For each task report:

1. **Task:** checklist item and player-facing result.
2. **Work:** exact files and assets changed.
3. **Evidence:** commands and observable results.
4. **Limits:** what the task does not yet prove.
5. **Next step:** one checklist item only.

Stop at the task gate and wait for the author's direction.
