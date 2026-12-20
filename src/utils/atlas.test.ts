import test from 'node:test';
import assert from 'node:assert/strict';
import { createSeedProject } from '../data/seedProject';
import { computeCoherenceAlerts, buildProjectContextSummary } from './coherence';
import {
  exportProjectToJSON,
  exportProjectToMarkdown,
  validateImportedProjectJSON,
} from './exporters';
import {
  appendHistoryRevision,
  applyApprovedProposal,
  restoreHistoryRevision,
} from './storage';

test('seed project never confirms unapproved canon by default', () => {
  const seed = createSeedProject();
  assert.equal(
    seed.entries.some((e) => e.status === 'CONFIRMADO'),
    false,
    'No seed world entry should default to CONFIRMADO'
  );
  assert.equal(
    seed.storyParts.some((p) => p.status === 'CONFIRMADO'),
    false,
    'No seed story part should default to CONFIRMADO'
  );
  assert.equal(
    seed.names.some((n) => n.status === 'CONFIRMADO'),
    false,
    'No seed name should default to CONFIRMADO'
  );
  assert.equal(
    seed.timeline.some((t) => t.status === 'CONFIRMADO'),
    false,
    'No seed timeline event should default to CONFIRMADO'
  );
  const lucian = seed.entries.find((e) => e.id === 'ent-lucian');
  assert.equal(lucian?.status, 'EN_CONFLICTO');
});

test('coherence detector flags conflicts, causal inversions, duplicate names, and unrealistic travel times', () => {
  const state = createSeedProject();

  // Add a causal inversion: earlier event cites a later event as cause
  state.timeline[0].causeEventIds = [state.timeline[4].id];
  // Add a numeric year inversion
  state.timeline[0].numericYear = 2050;
  state.timeline[1].numericYear = 2040;
  // Add a fast route anomaly (500 km in 2 hours)
  state.maps[0].routes.push({
    id: 'rt-test-fast',
    fromMarkerId: 'mk-camp',
    toMarkerId: 'mk-village',
    label: 'Ruta imposible',
    distanceKm: 500,
    distanceLabel: '500 km',
    travelTimeHours: 2,
    travelTimeLabel: '2 horas',
    layerId: 'lay-rutas',
    notes: '',
  });
  // Add duplicate name
  state.names.push({
    id: 'name-dup-lucian',
    writtenForm: 'Lucian',
    pronunciation: '',
    originCulture: '',
    meaning: '',
    variants: [],
    targetType: 'persona',
    linkedEntryId: 'ent-lucian',
    status: 'PROPUESTA',
    toneNotes: '',
    updatedAt: '2026-12-20T12:00:00.000Z',
  });

  const alerts = computeCoherenceAlerts(state);
  assert.ok(alerts.some((a) => a.id === 'auto-entry-conflict-ent-lucian'));
  assert.ok(alerts.some((a) => a.kind === 'fecha_incompatible' && a.title.includes('Causa posterior')));
  assert.ok(alerts.some((a) => a.kind === 'fecha_incompatible' && a.title.includes('Fechas numéricas invertidas')));
  assert.ok(alerts.some((a) => a.kind === 'viaje_inconsistente'));
  assert.ok(alerts.some((a) => a.kind === 'nombres_multiples'));
});

test('accepting an AI proposal never auto-marks it as CONFIRMADO', () => {
  const seed = createSeedProject();
  seed.proposals.push({
    id: 'prop-test-1',
    kind: 'entry',
    title: 'Orden de la Ceniza',
    summary: 'Posible orden monástica de Lucian',
    content: 'Detalle tentativo para explorar.',
    targetCategory: 'Culturas',
    resolution: 'pendiente',
    createdAt: '2026-12-20T12:00:00.000Z',
    source: 'ia',
  });

  const updated = applyApprovedProposal(seed, 'prop-test-1', {
    title: 'Orden de la Escarcha',
  });
  const createdEntry = updated.entries.find((e) => e.name === 'Orden de la Escarcha');
  assert.ok(createdEntry, 'Accepted proposal should create editable entry');
  assert.notEqual(createdEntry.status, 'CONFIRMADO');
  assert.equal(createdEntry.status, 'PROVISIONAL');
  assert.equal(updated.proposals[0].resolution, 'aceptada');
});

test('history revision records and restores previous entry cleanly', () => {
  const seed = createSeedProject();
  const originalJack = seed.entries.find((e) => e.id === 'ent-jack')!;
  const modifiedState = appendHistoryRevision(
    {
      ...seed,
      entries: seed.entries.map((e) =>
        e.id === 'ent-jack' ? { ...e, summary: 'Resumen modificado temporalmente' } : e
      ),
    },
    {
      section: 'archivo',
      itemId: 'ent-jack',
      itemTitle: 'Jack',
      summary: 'Cambio de prueba',
      previousState: originalJack,
    }
  );

  assert.equal(
    modifiedState.entries.find((e) => e.id === 'ent-jack')?.summary,
    'Resumen modificado temporalmente'
  );

  const revId = modifiedState.history[0].id;
  const restored = restoreHistoryRevision(modifiedState, revId);
  assert.equal(
    restored.entries.find((e) => e.id === 'ent-jack')?.summary,
    originalJack.summary
  );
});

test('Markdown and JSON exporters work for full and scoped exports and validate JSON import', () => {
  const seed = createSeedProject();
  const mdFull = exportProjectToMarkdown(seed, 'completo');
  assert.ok(mdFull.includes('## Historia y manuscrito'));
  assert.ok(mdFull.includes('## Archivo del mundo'));
  assert.ok(mdFull.includes('## Mapas esquemáticos y conexiones'));

  const mdMapsOnly = exportProjectToMarkdown(seed, 'mapas');
  assert.ok(mdMapsOnly.includes('Zona de llegada'));
  assert.equal(mdMapsOnly.includes('## Cronología'), false);

  const jsonFull = exportProjectToJSON(seed, 'completo');
  const valid = validateImportedProjectJSON(jsonFull);
  assert.equal(valid.ok, true);

  const invalid = validateImportedProjectJSON('{"broken": true}');
  assert.equal(invalid.ok, false);

  const contextSummary = buildProjectContextSummary(seed);
  assert.ok(contextSummary.includes('[EN_CONFLICTO]'));
  assert.ok(contextSummary.includes('Lucian'));
});

test('editorial markdown parser handles headings, lists, canon statuses, and trailing question block', async () => {
  const { parseEditorialMarkdown, tokenizeInlineEditorial } = await import('./markdownBlocks');
  const sample = [
    '### Exploración de Lucian',
    '',
    'Tenemos dos versiones EN CONFLICTO sobre su pasado:',
    '- Guerrero viajero (PROVISIONAL).',
    '- Monje exiliado (PROPUESTA).',
    '',
    '**Siguiente decisión:** ¿Cuál de las dos etapas ocurrió primero?',
  ].join('\n');

  const blocks = parseEditorialMarkdown(sample);
  assert.equal(blocks[0].type, 'heading');
  assert.equal(blocks[1].type, 'paragraph');
  assert.equal(blocks[2].type, 'ul');
  assert.equal(blocks[2].type === 'ul' ? blocks[2].items.length : 0, 2);
  assert.equal(blocks[3].type, 'question');
  if (blocks[3].type === 'question') {
    assert.equal(blocks[3].label, 'Siguiente decisión');
    assert.equal(blocks[3].text, '¿Cuál de las dos etapas ocurrió primero?');
  }

  const tokens = tokenizeInlineEditorial('Estado **actual**: EN CONFLICTO y PROVISIONAL.');
  assert.ok(tokens.some((t) => t.type === 'bold' && t.value === 'actual'));
  assert.ok(tokens.some((t) => t.type === 'canon' && t.status === 'EN CONFLICTO'));
  assert.ok(tokens.some((t) => t.type === 'canon' && t.status === 'PROVISIONAL'));
});

test('local LLM URL validator normalizes http/https endpoints and blocks unsafe schemes', async () => {
  const { normalizeLocalLlmBaseUrl } = await import('./aiWorkshopClient');

  const lm = normalizeLocalLlmBaseUrl('http://localhost:1234/v1/');
  assert.equal(lm.ok, true);
  if (lm.ok) assert.equal(lm.url, 'http://localhost:1234');

  const ollama = normalizeLocalLlmBaseUrl('http://127.0.0.1:11434///');
  assert.equal(ollama.ok, true);
  if (ollama.ok) assert.equal(ollama.url, 'http://127.0.0.1:11434');

  const blocked = normalizeLocalLlmBaseUrl('javascript:alert(1)');
  assert.equal(blocked.ok, false);

  const fileScheme = normalizeLocalLlmBaseUrl('file:///etc/passwd');
  assert.equal(fileScheme.ok, false);
});

test('streaming output splitter hides partial delimiter tails and parses structured proposals safely', async () => {
  const {
    splitStreamedWorkshopOutput,
    extractProposalsFromOutput,
    PROPOSALS_START_MARKER,
    PROPOSALS_END_MARKER,
  } = await import('./aiWorkshopClient');

  // Partial marker prefix mid-stream should stay hidden from visible reply
  const midStream = splitStreamedWorkshopOutput('Texto editorial claro.\n<<<PROPUES');
  assert.equal(midStream.visibleReply, 'Texto editorial claro.');
  assert.equal(midStream.inProposalsSection, false);

  // Full output with fenced JSON from local LLM should parse cleanly
  const fullStream = [
    '### Opciones de nombre',
    '',
    'Aquí tienes una propuesta inicial.',
    '',
    '**Siguiente decisión:** ¿Prefieres una sonoridad más suave o áspera?',
    PROPOSALS_START_MARKER,
    '```json',
    '[{"kind":"name","title":"Vaelor","summary":"Sonoridad fría y antigua","content":"Adecuado para un mundo de bosques altos.","metadata":{"pronunciation":"VA-e-lor"}}]',
    '```',
    PROPOSALS_END_MARKER,
  ].join('\n');

  const parsed = extractProposalsFromOutput(fullStream);
  assert.ok(parsed.reply.includes('**Siguiente decisión:**'));
  assert.equal(parsed.reply.includes(PROPOSALS_START_MARKER), false);
  assert.equal(parsed.proposals.length, 1);
  assert.equal(parsed.proposals[0].title, 'Vaelor');
  assert.equal(parsed.proposals[0].metadata?.pronunciation, 'VA-e-lor');

  // Malformed JSON inside block must never throw and must preserve reply text
  const malformed = `Respuesta útil.\n${PROPOSALS_START_MARKER}\n{not valid json\n${PROPOSALS_END_MARKER}`;
  const safeFallback = extractProposalsFromOutput(malformed);
  assert.equal(safeFallback.reply, 'Respuesta útil.');
  assert.equal(safeFallback.proposals.length, 0);

  // Mode-scoped project context stays concise for names mode
  const seed = createSeedProject();
  const namesCtx = buildProjectContextSummary(seed, 'nombres');
  assert.ok(namesCtx.includes('TALLER DE NOMBRES:'));
  assert.equal(namesCtx.includes('CRONOLOGÍA:'), false);
});

