import {
  AIProposal,
  AtlasProjectState,
  HistoryRevision,
  SectionId,
} from '../types/atlas';
import { createSeedProject } from '../data/seedProject';

export const STORAGE_KEY = 'atlas_de_historia_state_v1';
const MAX_HISTORY_ITEMS = 60;

export function createId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export function loadProjectState(): AtlasProjectState {
  if (typeof window === 'undefined' || !window.localStorage) {
    return createSeedProject();
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createSeedProject();
    const parsed = JSON.parse(raw) as Partial<AtlasProjectState>;
    if (!parsed || typeof parsed !== 'object' || !parsed.meta || !Array.isArray(parsed.entries)) {
      return createSeedProject();
    }
    const seed = createSeedProject();
    return {
      ...seed,
      ...parsed,
      schemaVersion: 1,
      meta: { ...seed.meta, ...parsed.meta },
      tasks: Array.isArray(parsed.tasks) ? parsed.tasks : seed.tasks,
      storyParts: Array.isArray(parsed.storyParts) ? parsed.storyParts : seed.storyParts,
      categories: Array.isArray(parsed.categories) ? parsed.categories : seed.categories,
      entries: Array.isArray(parsed.entries) ? parsed.entries : seed.entries,
      names: Array.isArray(parsed.names) ? parsed.names : seed.names,
      timeline: Array.isArray(parsed.timeline) ? parsed.timeline : seed.timeline,
      maps: Array.isArray(parsed.maps) ? parsed.maps : seed.maps,
      manualAlerts: Array.isArray(parsed.manualAlerts) ? parsed.manualAlerts : seed.manualAlerts,
      alertOverrides: parsed.alertOverrides && typeof parsed.alertOverrides === 'object' ? parsed.alertOverrides : {},
      references: Array.isArray(parsed.references) ? parsed.references : seed.references,
      proposals: Array.isArray(parsed.proposals) ? parsed.proposals : seed.proposals,
      chatMessages: Array.isArray(parsed.chatMessages) ? parsed.chatMessages : seed.chatMessages,
      history: Array.isArray(parsed.history) ? parsed.history : seed.history,
    };
  } catch {
    return createSeedProject();
  }
}

export function saveProjectState(state: AtlasProjectState): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage quota exceeded or restricted environment
  }
}

export function appendHistoryRevision(
  state: AtlasProjectState,
  revision: Omit<HistoryRevision, 'id' | 'timestamp'>
): AtlasProjectState {
  const entry: HistoryRevision = {
    ...revision,
    id: createId('hist'),
    timestamp: new Date().toISOString(),
  };
  return {
    ...state,
    meta: { ...state.meta, updatedAt: entry.timestamp },
    history: [entry, ...state.history].slice(0, MAX_HISTORY_ITEMS),
  };
}

/**
 * Pure reducer helper: accepts a proposal card into the corresponding project collection
 * WITHOUT ever automatically setting its canon status to CONFIRMADO (defaults to PROVISIONAL or PROPUESTA).
 */
export function applyApprovedProposal(
  state: AtlasProjectState,
  proposalId: string,
  editedOverride?: Partial<Pick<AIProposal, 'title' | 'summary' | 'content' | 'targetCategory'>>
): AtlasProjectState {
  const proposal = state.proposals.find((p) => p.id === proposalId);
  if (!proposal) return state;

  const finalProposal: AIProposal = {
    ...proposal,
    ...(editedOverride || {}),
    resolution: 'aceptada',
  };

  const now = new Date().toISOString();
  let next: AtlasProjectState = {
    ...state,
    proposals: state.proposals.map((p) => (p.id === proposalId ? finalProposal : p)),
  };

  if (finalProposal.kind === 'entry') {
    const matchedCat =
      state.categories.find(
        (c) =>
          c.id === finalProposal.targetCategory ||
          c.name.toLowerCase().includes((finalProposal.targetCategory || '').toLowerCase())
      ) || state.categories[0];

    next = {
      ...next,
      entries: [
        {
          id: createId('ent'),
          categoryId: matchedCat.id,
          name: finalProposal.title,
          summary: finalProposal.summary,
          notes: finalProposal.content,
          customFields: [],
          linkedEntryIds: [],
          status: 'PROVISIONAL', // Never auto-CONFIRMADO
          sourceAuthor: 'ia_aprobada',
          updatedAt: now,
        },
        ...next.entries,
      ],
    };
  } else if (finalProposal.kind === 'name') {
    next = {
      ...next,
      names: [
        {
          id: createId('name'),
          writtenForm: finalProposal.title,
          pronunciation: finalProposal.metadata?.pronunciation || '',
          originCulture: finalProposal.metadata?.originCulture || '',
          meaning: finalProposal.summary,
          variants: [],
          targetType: 'lugar',
          status: 'PROPUESTA', // Never auto-CONFIRMADO
          toneNotes: finalProposal.metadata?.toneNotes || finalProposal.content,
          updatedAt: now,
        },
        ...next.names,
      ],
    };
  } else if (finalProposal.kind === 'event') {
    const nextOrder =
      next.timeline.length > 0 ? Math.max(...next.timeline.map((t) => t.order)) + 1 : 1;
    next = {
      ...next,
      timeline: [
        ...next.timeline,
        {
          id: createId('ev'),
          order: nextOrder,
          title: finalProposal.title,
          datePrecision: 'aproximada',
          dateLabel: finalProposal.metadata?.dateLabel || 'Por precisar',
          numericYear: null,
          duration: '',
          locationLabel: 'Por definir',
          participantIds: [],
          causes: '',
          causeEventIds: [],
          consequences: '',
          knownBy: '',
          status: 'PROVISIONAL',
          notes: `${finalProposal.summary}\n\n${finalProposal.content}`.trim(),
          updatedAt: now,
        },
      ],
    };
  } else if (finalProposal.kind === 'chapter_draft') {
    const targetPart =
      next.storyParts.find((p) =>
        finalProposal.metadata?.targetPartTitle
          ? p.title.toLowerCase().includes(finalProposal.metadata.targetPartTitle.toLowerCase())
          : false
      ) || next.storyParts[0];
    if (targetPart) {
      next = {
        ...next,
        storyParts: next.storyParts.map((p) =>
          p.id === targetPart.id
            ? {
                ...p,
                drafts: [
                  ...p.drafts,
                  {
                    id: createId('draft'),
                    title: `${finalProposal.title} (propuesta aceptada)`,
                    content: finalProposal.content,
                    updatedAt: now,
                    notes: finalProposal.summary,
                  },
                ],
                updatedAt: now,
              }
            : p
        ),
      };
    }
  } else if (finalProposal.kind === 'task') {
    next = {
      ...next,
      tasks: [
        {
          id: createId('task'),
          title: finalProposal.title,
          objective: finalProposal.summary || finalProposal.content,
          status: 'pendiente',
          linkedRefs: [],
          createdAt: now,
        },
        ...next.tasks,
      ],
    };
  } else if (finalProposal.kind === 'note') {
    next = {
      ...next,
      entries: [
        {
          id: createId('ent'),
          categoryId: state.categories[state.categories.length - 1]?.id || 'cat-terminos',
          name: finalProposal.title,
          summary: finalProposal.summary,
          notes: finalProposal.content,
          customFields: [],
          linkedEntryIds: [],
          status: 'PROPUESTA',
          sourceAuthor: 'ia_aprobada',
          updatedAt: now,
        },
        ...next.entries,
      ],
    };
  }

  return appendHistoryRevision(next, {
    section: sectionForProposal(finalProposal.kind),
    itemId: proposalId,
    itemTitle: finalProposal.title,
    summary: `Propuesta aceptada como borrador editable (${finalProposal.kind}) sin confirmar canon automáticamente.`,
    previousState: null,
  });
}

function sectionForProposal(kind: AIProposal['kind']): SectionId {
  switch (kind) {
    case 'entry':
    case 'note':
      return 'archivo';
    case 'name':
      return 'nombres';
    case 'event':
      return 'cronologia';
    case 'chapter_draft':
      return 'historia';
    case 'task':
      return 'proyecto';
  }
}

/**
 * Pure helper to restore a previously recorded revision snapshot for a specific item.
 */
export function restoreHistoryRevision(
  state: AtlasProjectState,
  revisionId: string
): AtlasProjectState {
  const rev = state.history.find((h) => h.id === revisionId);
  if (!rev || !rev.previousState) return state;

  const snap = rev.previousState as unknown;
  const hasId = Boolean(snap && typeof snap === 'object' && 'id' in snap);
  let next = state;

  if (rev.section === 'archivo' && hasId) {
    const restored = snap as AtlasProjectState['entries'][number];
    const exists = state.entries.some((e) => e.id === rev.itemId);
    next = {
      ...state,
      entries: exists
        ? state.entries.map((e) => (e.id === rev.itemId ? restored : e))
        : [restored, ...state.entries],
    };
  } else if (rev.section === 'historia' && hasId) {
    const restored = snap as AtlasProjectState['storyParts'][number];
    const exists = state.storyParts.some((p) => p.id === rev.itemId);
    next = {
      ...state,
      storyParts: exists
        ? state.storyParts.map((p) => (p.id === rev.itemId ? restored : p))
        : [...state.storyParts, restored],
    };
  } else if (rev.section === 'cronologia' && hasId) {
    const restored = snap as AtlasProjectState['timeline'][number];
    const exists = state.timeline.some((t) => t.id === rev.itemId);
    next = {
      ...state,
      timeline: exists
        ? state.timeline.map((t) => (t.id === rev.itemId ? restored : t))
        : [...state.timeline, restored],
    };
  } else if (rev.section === 'nombres' && hasId) {
    const restored = snap as AtlasProjectState['names'][number];
    const exists = state.names.some((n) => n.id === rev.itemId);
    next = {
      ...state,
      names: exists
        ? state.names.map((n) => (n.id === rev.itemId ? restored : n))
        : [restored, ...state.names],
    };
  } else if (rev.section === 'mapas' && hasId) {
    const restored = snap as AtlasProjectState['maps'][number];
    const exists = state.maps.some((m) => m.id === rev.itemId);
    next = {
      ...state,
      maps: exists
        ? state.maps.map((m) => (m.id === rev.itemId ? restored : m))
        : [...state.maps, restored],
    };
  }

  return appendHistoryRevision(next, {
    section: rev.section,
    itemId: rev.itemId,
    itemTitle: rev.itemTitle,
    summary: `Versión restaurada desde el historial (${new Date(rev.timestamp).toLocaleTimeString('es-ES')}).`,
    previousState: null,
  });
}
