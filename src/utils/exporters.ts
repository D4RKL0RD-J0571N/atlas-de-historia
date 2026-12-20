import { AtlasProjectState, CanonStatus } from '../types/atlas';

export const STATUS_LABELS: Record<CanonStatus, string> = {
  CONFIRMADO: 'Confirmado',
  PROVISIONAL: 'Provisional',
  PROPUESTA: 'Propuesta',
  INCOGNITA: 'Incógnita',
  DESCARTADO: 'Descartado',
  EN_CONFLICTO: 'En conflicto',
};

export type ExportScope = 'completo' | 'historia' | 'archivo' | 'cronologia' | 'glosario' | 'mapas';

export function exportProjectToMarkdown(state: AtlasProjectState, scope: ExportScope = 'completo'): string {
  const sections: string[] = [];

  sections.push(`# ${state.meta.title}`);
  if (state.meta.subtitle) {
    sections.push(`_${state.meta.subtitle}_`);
  }
  sections.push('');

  if (scope === 'completo') {
    sections.push('## Resumen del proyecto');
    sections.push(state.meta.summary || '_Sin resumen._');
    sections.push('');
    if (state.meta.currentFocus) {
      sections.push(`**Foco actual:** ${state.meta.currentFocus}`);
      sections.push('');
    }
    if (state.meta.narrativeVoiceNotes) {
      sections.push(`**Notas de voz narrativa:** ${state.meta.narrativeVoiceNotes}`);
      sections.push('');
    }
  }

  if (scope === 'completo' || scope === 'historia') {
    sections.push('## Historia y manuscrito');
    sections.push('');
    const orderedParts = [...state.storyParts].sort((a, b) => a.order - b.order);
    for (const part of orderedParts) {
      sections.push(`### ${part.order}. ${part.title} [${STATUS_LABELS[part.status]}]`);
      if (part.purpose) sections.push(`- **Propósito:** ${part.purpose}`);
      if (part.summary) sections.push(`- **Resumen:** ${part.summary}`);
      if (part.keyEvents.length > 0) {
        sections.push(`- **Acontecimientos:** ${part.keyEvents.join(' · ')}`);
      }
      if (part.characterKnowledge.length > 0) {
        sections.push('- **Qué sabe cada personaje:**');
        for (const ck of part.characterKnowledge) {
          sections.push(`  - ${ck.characterLabel}: ${ck.knows}`);
        }
      }
      if (part.readerKnowledge) {
        sections.push(`- **Qué sabe quien lee:** ${part.readerKnowledge}`);
      }
      if (part.openQuestions.length > 0) {
        sections.push('- **Preguntas abiertas:**');
        for (const q of part.openQuestions) {
          sections.push(`  - ${q}`);
        }
      }
      if (part.drafts.length > 0) {
        sections.push('');
        for (const draft of part.drafts) {
          if (!draft.content.trim()) continue;
          sections.push(`#### ${draft.title}${draft.isReferenceOriginal ? ' (Referencia original)' : ''}`);
          sections.push(draft.content);
          sections.push('');
        }
      }
      sections.push('');
    }
  }

  if (scope === 'completo' || scope === 'archivo') {
    sections.push('## Archivo del mundo');
    sections.push('');
    for (const cat of state.categories) {
      const catEntries = state.entries.filter((e) => e.categoryId === cat.id);
      if (catEntries.length === 0) continue;
      sections.push(`### ${cat.name}`);
      for (const entry of catEntries) {
        sections.push(`#### ${entry.name} [${STATUS_LABELS[entry.status]}]`);
        if (entry.summary) sections.push(entry.summary);
        if (entry.notes) sections.push(`\n_Notas:_ ${entry.notes}`);
        for (const cf of entry.customFields) {
          if (cf.value.trim()) {
            sections.push(`- **${cf.label}:** ${cf.value}`);
          }
        }
        if (entry.linkedEntryIds.length > 0) {
          const linkedNames = entry.linkedEntryIds
            .map((id) => state.entries.find((e) => e.id === id)?.name)
            .filter(Boolean);
          if (linkedNames.length > 0) {
            sections.push(`- **Enlaces:** ${linkedNames.join(', ')}`);
          }
        }
        sections.push('');
      }
    }
  }

  if (scope === 'completo' || scope === 'cronologia') {
    sections.push('## Cronología');
    sections.push('');
    const orderedEvents = [...state.timeline].sort((a, b) => a.order - b.order);
    for (const ev of orderedEvents) {
      sections.push(`### ${ev.order}. ${ev.title} [${STATUS_LABELS[ev.status]}]`);
      sections.push(`- **Fecha (${ev.datePrecision}):** ${ev.dateLabel}`);
      if (ev.duration) sections.push(`- **Duración:** ${ev.duration}`);
      if (ev.locationLabel) sections.push(`- **Lugar:** ${ev.locationLabel}`);
      if (ev.causes) sections.push(`- **Causas:** ${ev.causes}`);
      if (ev.consequences) sections.push(`- **Consecuencias:** ${ev.consequences}`);
      if (ev.knownBy) sections.push(`- **Quién lo conoce:** ${ev.knownBy}`);
      if (ev.notes) sections.push(`- **Notas:** ${ev.notes}`);
      sections.push('');
    }
  }

  if (scope === 'completo' || scope === 'glosario') {
    sections.push('## Taller de nombres y glosario');
    sections.push('');
    for (const rec of state.names) {
      sections.push(`- **${rec.writtenForm}** (${rec.targetType}) — [${STATUS_LABELS[rec.status]}]`);
      if (rec.pronunciation) sections.push(`  - Pronunciación: ${rec.pronunciation}`);
      if (rec.originCulture) sections.push(`  - Origen / cultura: ${rec.originCulture}`);
      if (rec.meaning) sections.push(`  - Significado: ${rec.meaning}`);
      if (rec.variants.length > 0) sections.push(`  - Variantes / apodos: ${rec.variants.join(', ')}`);
      if (rec.toneNotes) sections.push(`  - Tono: ${rec.toneNotes}`);
    }
    sections.push('');
  }

  if (scope === 'completo' || scope === 'mapas') {
    sections.push('## Mapas esquemáticos y conexiones');
    sections.push('');
    for (const map of state.maps) {
      sections.push(`### ${map.name} (Escala: ${map.scale})`);
      if (map.orientation) sections.push(`- **Orientación:** ${map.orientation}`);
      if (map.scaleNote) sections.push(`- **Escala aproximada:** ${map.scaleNote}`);
      if (map.notes) sections.push(`- **Notas:** ${map.notes}`);
      sections.push('');
      sections.push('**Marcadores:**');
      for (const mk of map.markers) {
        sections.push(`- ${mk.label} [${STATUS_LABELS[mk.status]}] (${Math.round(mk.x)}, ${Math.round(mk.y)})${mk.notes ? ` — ${mk.notes}` : ''}`);
      }
      sections.push('');
      sections.push('**Rutas y conexiones:**');
      if (map.routes.length === 0) {
        sections.push('- _Sin rutas registradas._');
      } else {
        for (const rt of map.routes) {
          const from = map.markers.find((m) => m.id === rt.fromMarkerId)?.label || rt.fromMarkerId;
          const to = map.markers.find((m) => m.id === rt.toMarkerId)?.label || rt.toMarkerId;
          sections.push(
            `- ${from} ↔ ${to}: **${rt.label}** | Distancia: ${rt.distanceLabel || 'sin definir'} | Tiempo: ${rt.travelTimeLabel || 'sin definir'}${rt.notes ? ` — ${rt.notes}` : ''}`
          );
        }
      }
      sections.push('');
    }
  }

  return sections.join('\n').trim() + '\n';
}

export function exportProjectToJSON(state: AtlasProjectState, scope: ExportScope = 'completo'): string {
  if (scope === 'completo') {
    return JSON.stringify(state, null, 2);
  }
  const partial: Record<string, unknown> = {
    projectTitle: state.meta.title,
    exportedScope: scope,
    exportedAt: new Date().toISOString(),
  };
  if (scope === 'historia') partial.storyParts = state.storyParts;
  if (scope === 'archivo') {
    partial.categories = state.categories;
    partial.entries = state.entries;
  }
  if (scope === 'cronologia') partial.timeline = state.timeline;
  if (scope === 'glosario') partial.names = state.names;
  if (scope === 'mapas') partial.maps = state.maps;
  return JSON.stringify(partial, null, 2);
}

export function validateImportedProjectJSON(raw: string): {
  ok: true;
  project: AtlasProjectState;
} | {
  ok: false;
  error: string;
} {
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') {
      return { ok: false, error: 'El archivo JSON no contiene un objeto de proyecto válido.' };
    }
    if (!parsed.meta || typeof parsed.meta.title !== 'string') {
      return { ok: false, error: 'Falta la sección "meta.title" en el JSON importado.' };
    }
    if (!Array.isArray(parsed.storyParts) || !Array.isArray(parsed.entries)) {
      return { ok: false, error: 'El JSON debe incluir las listas "storyParts" y "entries".' };
    }
    return { ok: true, project: parsed as AtlasProjectState };
  } catch {
    return { ok: false, error: 'El texto pegado o archivo no tiene formato JSON válido.' };
  }
}
