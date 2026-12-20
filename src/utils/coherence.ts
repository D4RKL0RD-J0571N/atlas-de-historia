import { AtlasProjectState, CoherenceAlert } from '../types/atlas';

/**
 * Pure deterministic coherence analyzer.
 * Never mutates project data; returns inspectable suggestions merged with user overrides.
 */
export function computeCoherenceAlerts(state: AtlasProjectState): CoherenceAlert[] {
  const detected: CoherenceAlert[] = [];

  // 1. Entries explicitly flagged EN_CONFLICTO
  for (const entry of state.entries) {
    if (entry.status === 'EN_CONFLICTO') {
      detected.push({
        id: `auto-entry-conflict-${entry.id}`,
        kind: entry.categoryId === 'cat-personas' ? 'pasado_conflictivo' : 'regla_contradictoria',
        title: `Conflicto abierto en «${entry.name}»`,
        description:
          entry.notes?.trim() ||
          `La ficha «${entry.name}» está marcada EN CONFLICTO y requiere decisión editorial.`,
        involvedRefs: [{ section: 'archivo', id: entry.id, label: entry.name }],
        resolution: 'abierta',
        userNote: '',
        autoDetected: true,
      });
    }
  }

  // 2. Story parts flagged EN_CONFLICTO
  for (const part of state.storyParts) {
    if (part.status === 'EN_CONFLICTO') {
      detected.push({
        id: `auto-part-conflict-${part.id}`,
        kind: 'revision_manual',
        title: `Revisión pendiente en «${part.title}»`,
        description: `Esta parte de la historia está marcada EN CONFLICTO. Revisa sus acontecimientos y dependencias con el archivo del mundo.`,
        involvedRefs: [{ section: 'historia', id: part.id, label: part.title }],
        resolution: 'abierta',
        userNote: '',
        autoDetected: true,
      });
    }
  }

  // 3. Multiple active non-discarded names linked to the same entity, or duplicate written forms
  const byEntity = new Map<string, typeof state.names>();
  const byWrittenForm = new Map<string, typeof state.names>();

  for (const rec of state.names) {
    if (rec.status === 'DESCARTADO') continue;
    if (rec.linkedEntryId) {
      const list = byEntity.get(rec.linkedEntryId) ?? [];
      list.push(rec);
      byEntity.set(rec.linkedEntryId, list);
    }
    const normalized = rec.writtenForm.trim().toLowerCase();
    if (normalized) {
      const list = byWrittenForm.get(normalized) ?? [];
      list.push(rec);
      byWrittenForm.set(normalized, list);
    }
  }

  for (const [entryId, records] of byEntity.entries()) {
    if (records.length > 1) {
      const entry = state.entries.find((e) => e.id === entryId);
      const label = entry ? entry.name : entryId;
      detected.push({
        id: `auto-multi-name-${entryId}`,
        kind: 'nombres_multiples',
        title: `Varios nombres activos para «${label}»`,
        description: `Existen ${records.length} registros activos en el Taller de nombres enlazados al mismo elemento (${records.map((r) => r.writtenForm).join(', ')}).`,
        involvedRefs: [
          { section: 'archivo', id: entryId, label },
          ...records.map((r) => ({ section: 'nombres' as const, id: r.id, label: r.writtenForm })),
        ],
        resolution: 'abierta',
        userNote: '',
        autoDetected: true,
      });
    }
  }

  for (const [norm, records] of byWrittenForm.entries()) {
    if (records.length > 1) {
      detected.push({
        id: `auto-dup-name-${norm}`,
        kind: 'nombres_multiples',
        title: `Nombre repetido: «${records[0].writtenForm}»`,
        description: `El mismo nombre aparece ${records.length} veces en el Taller de nombres. Conviene comprobar si se trata de homónimos intencionados o de un duplicado.`,
        involvedRefs: records.map((r) => ({
          section: 'nombres' as const,
          id: r.id,
          label: `${r.writtenForm} (${r.targetType})`,
        })),
        resolution: 'abierta',
        userNote: '',
        autoDetected: true,
      });
    }
  }

  // 4. Timeline causality & numeric year inversions
  const sortedTimeline = [...state.timeline].sort((a, b) => a.order - b.order);
  const orderById = new Map(sortedTimeline.map((ev, idx) => [ev.id, idx]));

  for (let i = 0; i < sortedTimeline.length; i++) {
    const ev = sortedTimeline[i];

    // Check if any declared cause occurs AFTER this event in order
    for (const causeId of ev.causeEventIds || []) {
      const causeIdx = orderById.get(causeId);
      if (causeIdx !== undefined && causeIdx >= i) {
        const causeEv = sortedTimeline[causeIdx];
        detected.push({
          id: `auto-cause-order-${ev.id}-${causeId}`,
          kind: 'fecha_incompatible',
          title: `Causa posterior al efecto: «${ev.title}»`,
          description: `El evento «${ev.title}» señala como causa a «${causeEv.title}», pero este último aparece en una posición igual o posterior en la cronología.`,
          involvedRefs: [
            { section: 'cronologia', id: ev.id, label: ev.title },
            { section: 'cronologia', id: causeEv.id, label: causeEv.title },
          ],
          resolution: 'abierta',
          userNote: '',
          autoDetected: true,
        });
      }
    }

    // Check numericYear inversion against previous event with numericYear
    if (typeof ev.numericYear === 'number') {
      for (let j = i - 1; j >= 0; j--) {
        const prev = sortedTimeline[j];
        if (typeof prev.numericYear === 'number') {
          if (ev.numericYear < prev.numericYear) {
            detected.push({
              id: `auto-year-inversion-${prev.id}-${ev.id}`,
              kind: 'fecha_incompatible',
              title: `Fechas numéricas invertidas en la cronología`,
              description: `«${ev.title}» (año ${ev.numericYear}) está colocado después de «${prev.title}» (año ${prev.numericYear}).`,
              involvedRefs: [
                { section: 'cronologia', id: prev.id, label: prev.title },
                { section: 'cronologia', id: ev.id, label: ev.title },
              ],
              resolution: 'abierta',
              userNote: '',
              autoDetected: true,
            });
          }
          break;
        }
      }
    }
  }

  // 5. Map route speed / travel time anomalies
  // Walking/carriage speed heuristic: if distanceKm > 0 and travelTimeHours > 0 and speed > 80 km/h (unlikely for foot/medieval carriage) or < 0.2 km/h
  for (const map of state.maps) {
    for (const route of map.routes) {
      if (
        typeof route.distanceKm === 'number' &&
        route.distanceKm > 0 &&
        typeof route.travelTimeHours === 'number' &&
        route.travelTimeHours > 0
      ) {
        const speed = route.distanceKm / route.travelTimeHours;
        if (speed > 60) {
          detected.push({
            id: `auto-route-fast-${map.id}-${route.id}`,
            kind: 'viaje_inconsistente',
            title: `Trayecto posiblemente demasiado rápido en «${map.name}»`,
            description: `La ruta «${route.label}» registra ${route.distanceKm} km en ${route.travelTimeHours} h (~${Math.round(speed)} km/h). Verifica si corresponde al medio de transporte de esa región.`,
            involvedRefs: [{ section: 'mapas', id: map.id, label: `${map.name} · ${route.label}` }],
            resolution: 'abierta',
            userNote: '',
            autoDetected: true,
          });
        }
      }
    }
  }

  // 6. Character knowledge potential leak check:
  // If a StoryPart mentions a character knowing something that explicitly references a later StoryPart's key event or title, flag as suggestion.
  const sortedParts = [...state.storyParts].sort((a, b) => a.order - b.order);
  for (let i = 0; i < sortedParts.length; i++) {
    const part = sortedParts[i];
    for (const ck of part.characterKnowledge) {
      const knowsLower = ck.knows.toLowerCase();
      for (let laterIdx = i + 1; laterIdx < sortedParts.length; laterIdx++) {
        const laterPart = sortedParts[laterIdx];
        for (const laterEvent of laterPart.keyEvents) {
          const cleanEv = laterEvent.trim().toLowerCase();
          if (cleanEv.length >= 12 && knowsLower.includes(cleanEv)) {
            detected.push({
              id: `auto-knowledge-${part.id}-${ck.id}-${laterPart.id}`,
              kind: 'conocimiento_anticipado',
              title: `Posible conocimiento anticipado de ${ck.characterLabel}`,
              description: `En «${part.title}», la nota de conocimiento de ${ck.characterLabel} menciona «${laterEvent}», que figura como acontecimiento posterior en «${laterPart.title}».`,
              involvedRefs: [
                { section: 'historia', id: part.id, label: part.title },
                { section: 'historia', id: laterPart.id, label: laterPart.title },
              ],
              resolution: 'abierta',
              userNote: '',
              autoDetected: true,
            });
          }
        }
      }
    }
  }

  // Merge auto-detected alerts with manual alerts and apply saved resolution/userNote overrides
  const combined = [...detected, ...state.manualAlerts];
  return combined.map((alert) => {
    const override = state.alertOverrides[alert.id];
    if (!override) return alert;
    return {
      ...alert,
      resolution: override.resolution,
      userNote: override.userNote,
    };
  });
}

/**
 * Builds a concise, canon-aware context string tailored to the active workshop mode
 * so both Gemini and local LLMs respond faster with less prompt overhead.
 */
export function buildProjectContextSummary(
  state: AtlasProjectState,
  mode?: import('../types/atlas').WorkshopMode
): string {
  const lines: string[] = [];
  lines.push(`PROYECTO: ${state.meta.title}`);
  lines.push(`RESUMEN: ${state.meta.summary}`);
  lines.push(`FOCO ACTUAL: ${state.meta.currentFocus}`);
  if (!mode || mode === 'fragmento' || mode === 'explorar' || mode === 'resumir') {
    lines.push(`VOZ NARRATIVA: ${state.meta.narrativeVoiceNotes}`);
  }
  lines.push('');

  const includeFullParts =
    !mode || mode === 'explorar' || mode === 'coherencia' || mode === 'fragmento' || mode === 'resumir' || mode === 'cronologia';
  if (includeFullParts) {
    lines.push('HISTORIA (PARTES):');
    for (const p of [...state.storyParts].sort((a, b) => a.order - b.order)) {
      const extra =
        mode === 'coherencia' || mode === 'resumir' || !mode
          ? ` | Propósito: ${p.purpose} | Preguntas abiertas: ${p.openQuestions.join('; ') || 'ninguna'}`
          : '';
      lines.push(`- [${p.status}] ${p.title}: ${p.summary}${extra}`);
    }
    lines.push('');
  }

  const includeEntries = mode !== 'cronologia';
  if (includeEntries) {
    lines.push('ARCHIVO DEL MUNDO:');
    for (const e of state.entries) {
      const cat = state.categories.find((c) => c.id === e.categoryId)?.name || e.categoryId;
      if (mode === 'nombres') {
        lines.push(`- [${e.status}] (${cat}) ${e.name}: ${e.summary}`);
      } else {
        lines.push(
          `- [${e.status}] (${cat}) ${e.name}: ${e.summary}${e.notes ? ` | Notas: ${e.notes}` : ''}`
        );
      }
    }
    lines.push('');
  }

  const includeNames = !mode || mode === 'nombres' || mode === 'coherencia' || mode === 'resumir';
  if (includeNames) {
    lines.push('TALLER DE NOMBRES:');
    for (const n of state.names) {
      lines.push(
        `- [${n.status}] ${n.writtenForm} (${n.targetType}) — ${n.toneNotes || n.meaning || 'sin notas'}`
      );
    }
    lines.push('');
  }

  const includeTimeline = !mode || mode === 'cronologia' || mode === 'coherencia' || mode === 'resumir';
  if (includeTimeline) {
    lines.push('CRONOLOGÍA:');
    for (const ev of [...state.timeline].sort((a, b) => a.order - b.order)) {
      lines.push(
        `- #${ev.order} [${ev.status}] ${ev.title} (${ev.dateLabel}) en ${ev.locationLabel}`
      );
    }
  }

  return lines.join('\n').trim();
}
