# Atlas de Historia — Development Rules

These rules apply to every agent working in this repository, including Antigravity Carbon.

## Product boundary

- Atlas is a personal, human-directed writing and worldbuilding workspace.
- Keep the Atlas application distinct from the fictional game project. Do not add gameplay, RPG, engine, or player-progression features to the Atlas application.
- `docs/game-project/` is the author-approved handoff for a separate Unity game project. Follow its brief, canon, working rules, and checklist when the author directs work on that game.
- Keep the Unity game source in its own Unity project/repository when implementation begins. Do not turn the Atlas React application into the game.
- Treat the existing app as a functional reference and source of requirements. A rebuild may replace its implementation, but must not silently remove capabilities or alter the story seed.
- Keep the visual direction of the Atlas application separate from the undecided art direction of the fictional world.

## Human control of canon

- Never promote AI-generated content to confirmed canon automatically.
- AI output must be shown as a reviewable proposal. The author must be able to accept, edit, reject, or leave it pending.
- Preserve the distinction between confirmed, provisional, proposed, unknown, discarded, and conflicting information.
- Keep source text immutable unless the author explicitly edits it. Store derived notes and extracted proposals separately from source material.
- Never invent names or facts as established canon. Use descriptive placeholders until the author chooses otherwise.
- Track provenance and meaningful changes for story data.

## Reference library protocol

- For every registered reference work, identify its original and written forms where they exist (web novel, novel/light novel, manga, or other source), along with screen adaptations such as anime.
- Keep each version's evidence and continuity separate. Do not treat an anime summary as a substitute for its written source or assume adaptations share every detail.
- Record the precise chapters, volumes, episodes, editions, translations, and evidence type reviewed. Mark unavailable, inaccessible, or not-yet-read versions as open research rather than filling gaps from memory.
- Use primary work/publisher/creator sources for factual details. Separate direct reading from publisher synopsis and metadata, and label interpretation.
- When a work has multiple relevant source versions, include the differences only when directly supported; label unverified comparisons as questions.

## Working protocol

1. Read this file and the applicable design/checklist documents before making changes.
2. Work only on the currently approved checklist item. Do not bundle unrelated cleanup or future phases.
3. Before editing, state the intended change, affected areas, assumptions, and acceptance criteria.
4. Inspect existing code and data paths before designing replacements. Record what is preserved, replaced, and migrated.
5. Prefer small, reviewable changes with clear boundaries. Explain any new dependency before adding it.
6. Preserve existing user data and export compatibility. Include a migration or rollback path for schema changes.
7. Keep secrets out of source control, browser storage, logs, screenshots, and error messages.
8. Handle provider errors clearly, redact credentials, and support cancellation and streaming where applicable.
9. Do not claim that a feature works unless its acceptance criteria have evidence.
10. After the authorized work, summarize changed files, checks run, results, known limitations, and the next checklist item. Stop at the current phase gate.

## AI provider boundary

- Antigravity Carbon is the coding/planning model used to develop Atlas. It is not automatically Atlas's runtime writing model.
- Atlas runtime providers are configured independently.
- Support a generic OpenAI-compatible endpoint profile so llama.cpp, LM Studio, Ollama-compatible endpoints, and other compatible servers can share one adapter.
- The author's current Gemma server is `http://127.0.0.1:8080/v1` and is the first local-provider acceptance target. Treat this as a user-local setting, not a hard-coded production default.
- Keep provider calls behind the local backend. Do not require browser CORS configuration for normal requests.
- Do not expose provider credentials to client bundles or persist secrets in localStorage. Provider URL, model, and nonsecret display settings may be persisted locally.
- Keep Gemini's native adapter separate from OpenAI-compatible adapters. Do not conflate Gemini Carbon with Gemma or with an Atlas provider configuration.
- A local endpoint only works when the Atlas backend and provider are reachable from the same host/network. Do not silently rewrite localhost addresses for cloud deployments.

## Verification and completion

- The checklist defines phase gates. Do not begin a later phase until the current gate is reviewed and accepted by the author.
- Use repository scripts and targeted checks relevant to the changed item. Do not add tests or run unrelated suites without authorization in the task.
- At a phase gate, report actual command output or observable behavior; do not substitute a plan for evidence.
- Never commit, push, deploy, or publish unless the author explicitly asks for that action.
