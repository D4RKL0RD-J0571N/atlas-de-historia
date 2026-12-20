import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  ArrowUpRight,
  Plus,
  Trash2,
} from 'lucide-react';
import {
  AtlasProjectState,
  CoherenceAlert,
  DatePrecision,
  SectionId,
  TimelineEvent,
} from '../types/atlas';
import { createId } from '../utils/storage';
import { CanonStatusSelect, CanonStatusText } from './CanonStatusControl';

interface TimelineViewProps {
  project: AtlasProjectState;
  alerts: CoherenceAlert[];
  selectedId?: string;
  onSelectId: (id: string) => void;
  onUpdateTimeline: (
    events: TimelineEvent[],
    revisionInfo?: { itemId: string; itemTitle: string; summary: string; previous: TimelineEvent }
  ) => void;
  onNavigate: (section: SectionId, targetId?: string) => void;
}

const DATE_PRECISION_LABELS: Record<DatePrecision, string> = {
  exacta: 'Exacta',
  aproximada: 'Aproximada',
  relativa: 'Relativa',
  desconocida: 'Desconocida',
};

export const TimelineView: React.FC<TimelineViewProps> = ({
  project,
  alerts,
  selectedId,
  onSelectId,
  onUpdateTimeline,
  onNavigate,
}) => {
  const ordered = [...project.timeline].sort((a, b) => a.order - b.order);
  const activeEvent = ordered.find((e) => e.id === selectedId) || ordered[0] || null;
  const [viewMode, setViewMode] = useState<'visual' | 'lista'>('visual');

  const timelineAlerts = alerts.filter(
    (a) =>
      a.resolution !== 'descartada' &&
      a.involvedRefs.some((r) => r.section === 'cronologia')
  );

  const updateActive = (
    updater: (ev: TimelineEvent) => TimelineEvent,
    revisionSummary?: string
  ) => {
    if (!activeEvent) return;
    const updated = { ...updater(activeEvent), updatedAt: new Date().toISOString() };
    onUpdateTimeline(
      project.timeline.map((e) => (e.id === activeEvent.id ? updated : e)),
      revisionSummary
        ? {
            itemId: activeEvent.id,
            itemTitle: activeEvent.title,
            summary: revisionSummary,
            previous: activeEvent,
          }
        : undefined
    );
  };

  const handleAddEvent = () => {
    const nextOrder = ordered.length + 1;
    const ev: TimelineEvent = {
      id: createId('ev'),
      order: nextOrder,
      title: `Nuevo acontecimiento ${nextOrder}`,
      datePrecision: 'desconocida',
      dateLabel: 'Fecha por definir',
      numericYear: null,
      duration: '',
      locationLabel: '',
      participantIds: [],
      causes: '',
      causeEventIds: [],
      consequences: '',
      knownBy: '',
      status: 'PROPUESTA',
      notes: '',
      updatedAt: new Date().toISOString(),
    };
    onUpdateTimeline([...project.timeline, ev]);
    onSelectId(ev.id);
  };

  const handleMove = (id: string, dir: -1 | 1) => {
    const idx = ordered.findIndex((e) => e.id === id);
    const target = idx + dir;
    if (idx < 0 || target < 0 || target >= ordered.length) return;
    const next = [...ordered];
    const [moved] = next.splice(idx, 1);
    next.splice(target, 0, moved);
    onUpdateTimeline(next.map((ev, i) => ({ ...ev, order: i + 1 })));
  };

  const handleDelete = (id: string) => {
    const next = ordered
      .filter((e) => e.id !== id)
      .map((ev, i) => ({
        ...ev,
        order: i + 1,
        causeEventIds: (ev.causeEventIds || []).filter((cid) => cid !== id),
      }));
    onUpdateTimeline(next);
    if (activeEvent?.id === id && next[0]) {
      onSelectId(next[0].id);
    }
  };

  return (
    <div className="space-y-6 pb-16">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E2E2DC] pb-4">
        <div>
          <h2 className="font-editorial text-2xl font-semibold text-[#181A1F]">Cronología</h2>
          <p className="text-xs text-[#5A606B]">
            Ordena acontecimientos, causas, duraciones y quién conoce cada hecho. Las alertas son sugerencias y nunca modifican tus fechas.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 rounded-lg bg-[#ECECE6] p-1" role="tablist" aria-label="Modo de vista cronológica">
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'visual'}
              onClick={() => setViewMode('visual')}
              className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap ${
                viewMode === 'visual' ? 'bg-white text-[#181A1F] shadow-xs' : 'text-[#5A606B]'
              }`}
            >
              Línea visual
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'lista'}
              onClick={() => setViewMode('lista')}
              className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap ${
                viewMode === 'lista' ? 'bg-white text-[#181A1F] shadow-xs' : 'text-[#5A606B]'
              }`}
            >
              Lista compacta
            </button>
          </div>
          <button
            type="button"
            onClick={handleAddEvent}
            className="inline-flex items-center gap-1.5 rounded-md bg-[#2548B5] px-4 py-2 text-xs font-medium text-white hover:bg-[#1D3A94] whitespace-nowrap"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            Nuevo hito
          </button>
        </div>
      </div>

      {/* Non-intrusive timeline coherence suggestions */}
      {timelineAlerts.length > 0 && (
        <div className="rounded-xl border border-[#B4232C]/25 bg-[#FDF7F7] p-4 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#B4232C]">
              <AlertTriangle className="h-4 w-4" aria-hidden="true" />
              <span>Sugerencias de coherencia cronológica ({timelineAlerts.length})</span>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('coherencia')}
              className="text-xs font-medium text-[#2548B5] hover:underline"
            >
              Revisar en Coherencia
            </button>
          </div>
          <ul className="space-y-1 text-xs text-[#4B505A]">
            {timelineAlerts.map((al) => (
              <li key={al.id}>
                <strong className="text-[#181A1F]">{al.title}:</strong> {al.description}
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[340px_minmax(0,1fr)]">
        {/* Left: Visual timeline or compact list */}
        <div className="space-y-2">
          {viewMode === 'visual' ? (
            <div className="relative pl-5 space-y-3 before:absolute before:left-2 before:top-3 before:bottom-3 before:w-px before:bg-[#D4D4CC]">
              {ordered.map((ev, idx) => {
                const isSelected = ev.id === activeEvent?.id;
                const hasIssue = timelineAlerts.some((a) =>
                  a.involvedRefs.some((r) => r.section === 'cronologia' && r.id === ev.id)
                );
                return (
                  <div
                    key={ev.id}
                    className={`relative rounded-xl border p-3.5 ${
                      isSelected
                        ? 'border-[#2548B5] bg-[#F0F2F9]'
                        : 'border-[#E2E2DC] bg-white hover:bg-[#FAF9F7]'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`absolute -left-[17px] top-4 h-2.5 w-2.5 rounded-full border-2 bg-white ${
                        hasIssue
                          ? 'border-[#B4232C]'
                          : isSelected
                          ? 'border-[#2548B5]'
                          : 'border-[#8B8F99]'
                      }`}
                    />
                    <div className="flex items-start justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => onSelectId(ev.id)}
                        className="text-left min-w-0 flex-1 space-y-1"
                      >
                        <div className="flex flex-wrap items-center gap-x-2 text-[11px] text-[#5A606B] tabular-nums">
                          <span className="font-mono font-medium">
                            {String(ev.order).padStart(2, '0')}
                          </span>
                          <span>·</span>
                          <span>{ev.dateLabel}</span>
                          {typeof ev.numericYear === 'number' && (
                            <>
                              <span>·</span>
                              <span className="font-mono">Año {ev.numericYear}</span>
                            </>
                          )}
                        </div>
                        <p
                          className={`text-sm font-medium ${
                            isSelected ? 'text-[#2548B5]' : 'text-[#181A1F]'
                          }`}
                        >
                          {ev.title}
                        </p>
                        <div className="flex items-center gap-2 text-xs text-[#5A606B]">
                          <CanonStatusText status={ev.status} />
                          {ev.locationLabel && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="truncate">{ev.locationLabel}</span>
                            </>
                          )}
                        </div>
                      </button>

                      <div className="flex flex-col gap-0.5 shrink-0">
                        <button
                          type="button"
                          aria-label={`Subir hito ${ev.title}`}
                          disabled={idx === 0}
                          onClick={() => handleMove(ev.id, -1)}
                          className="p-1 text-[#6B7280] hover:text-[#181A1F] disabled:opacity-30"
                        >
                          <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          aria-label={`Bajar hito ${ev.title}`}
                          disabled={idx === ordered.length - 1}
                          onClick={() => handleMove(ev.id, 1)}
                          className="p-1 text-[#6B7280] hover:text-[#181A1F] disabled:opacity-30"
                        >
                          <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="divide-y divide-[#E2E2DC] rounded-xl border border-[#E2E2DC] bg-white">
              {ordered.map((ev) => {
                const isSelected = ev.id === activeEvent?.id;
                return (
                  <button
                    key={ev.id}
                    type="button"
                    onClick={() => onSelectId(ev.id)}
                    className={`w-full p-3 text-left flex items-center justify-between gap-2 ${
                      isSelected ? 'bg-[#F0F2F9]' : 'hover:bg-[#FAF9F7]'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-[#181A1F] truncate">
                        <span className="font-mono text-xs text-[#5A606B] mr-2 tabular-nums">
                          {String(ev.order).padStart(2, '0')}
                        </span>
                        {ev.title}
                      </p>
                      <p className="text-xs text-[#5A606B] truncate">{ev.dateLabel}</p>
                    </div>
                    <CanonStatusText status={ev.status} />
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Right: Active Event Editor */}
        {!activeEvent ? (
          <div className="rounded-xl border border-dashed border-[#D8D8D0] p-10 text-center text-sm text-[#5A606B]">
            Selecciona un acontecimiento para editarlo.
          </div>
        ) : (
          <div className="rounded-xl border border-[#E2E2DC] bg-white p-6 space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#F1F1EC] pb-4">
              <div className="flex-1 min-w-[200px]">
                <label htmlFor="ev-title" className="sr-only">
                  Título del acontecimiento
                </label>
                <input
                  id="ev-title"
                  type="text"
                  value={activeEvent.title}
                  onChange={(e) => updateActive((ev) => ({ ...ev, title: e.target.value }))}
                  className="font-editorial w-full text-2xl font-semibold text-[#181A1F] bg-transparent focus:outline-none focus:ring-2 focus:ring-[#2548B5]/20 rounded px-1 -ml-1"
                />
              </div>
              <div className="flex items-center gap-2">
                <CanonStatusSelect
                  value={activeEvent.status}
                  onChange={(status) =>
                    updateActive((ev) => ({ ...ev, status }), `Estado del hito cambiado a ${status}`)
                  }
                  ariaLabel={`Estado de canon de ${activeEvent.title}`}
                />
                <button
                  type="button"
                  aria-label={`Eliminar hito ${activeEvent.title}`}
                  onClick={() => handleDelete(activeEvent.id)}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-md text-[#6B7280] hover:bg-[#F6F6F3] hover:text-[#B4232C]"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label htmlFor="ev-precision" className="block text-xs font-medium text-[#5A606B] mb-1">
                  Precisión temporal
                </label>
                <select
                  id="ev-precision"
                  value={activeEvent.datePrecision}
                  onChange={(e) =>
                    updateActive((ev) => ({
                      ...ev,
                      datePrecision: e.target.value as DatePrecision,
                    }))
                  }
                  className="h-9 w-full rounded-md border border-[#E2E2DC] bg-white px-2.5 text-xs text-[#181A1F]"
                >
                  {(Object.keys(DATE_PRECISION_LABELS) as DatePrecision[]).map((p) => (
                    <option key={p} value={p}>
                      {DATE_PRECISION_LABELS[p]}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="ev-date-label" className="block text-xs font-medium text-[#5A606B] mb-1">
                  Fecha o referencia temporal
                </label>
                <input
                  id="ev-date-label"
                  type="text"
                  value={activeEvent.dateLabel}
                  onChange={(e) => updateActive((ev) => ({ ...ev, dateLabel: e.target.value }))}
                  placeholder="Ej. Infancia de Jack / Año 2140"
                  className="h-9 w-full rounded-md border border-[#E2E2DC] px-2.5 text-xs focus:border-[#2548B5] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="ev-numeric-year" className="block text-xs font-medium text-[#5A606B] mb-1">
                  Año numérico (opcional, para orden)
                </label>
                <input
                  id="ev-numeric-year"
                  type="number"
                  value={activeEvent.numericYear ?? ''}
                  onChange={(e) => {
                    const val = e.target.value;
                    updateActive((ev) => ({
                      ...ev,
                      numericYear: val === '' ? null : Number(val),
                    }));
                  }}
                  placeholder="Opcional"
                  className="h-9 w-full rounded-md border border-[#E2E2DC] px-2.5 text-xs font-mono tabular-nums focus:border-[#2548B5] focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="ev-duration" className="block text-xs font-medium text-[#5A606B] mb-1">
                  Duración
                </label>
                <input
                  id="ev-duration"
                  type="text"
                  value={activeEvent.duration}
                  onChange={(e) => updateActive((ev) => ({ ...ev, duration: e.target.value }))}
                  placeholder="Ej. Unas horas, dos días, varios años"
                  className="h-9 w-full rounded-md border border-[#E2E2DC] px-2.5 text-xs focus:border-[#2548B5] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="ev-location" className="block text-xs font-medium text-[#5A606B] mb-1">
                  Lugar
                </label>
                <input
                  id="ev-location"
                  type="text"
                  value={activeEvent.locationLabel}
                  onChange={(e) => updateActive((ev) => ({ ...ev, locationLabel: e.target.value }))}
                  placeholder="Ej. [El bosque de llegada]"
                  className="h-9 w-full rounded-md border border-[#E2E2DC] px-2.5 text-xs focus:border-[#2548B5] focus:outline-none"
                />
              </div>
            </div>

            {/* Causal dependency links */}
            <div className="space-y-2 border-t border-[#F1F1EC] pt-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#181A1F]">
                  Acontecimientos previos que lo causan (para detectar desajustes causales)
                </span>
                <select
                  aria-label="Vincular acontecimiento causal"
                  value=""
                  onChange={(e) => {
                    const cid = e.target.value;
                    if (cid && !(activeEvent.causeEventIds || []).includes(cid)) {
                      updateActive((ev) => ({
                        ...ev,
                        causeEventIds: [...(ev.causeEventIds || []), cid],
                      }));
                    }
                  }}
                  className="h-8 rounded border border-[#E2E2DC] bg-[#FAF9F7] px-2 text-xs"
                >
                  <option value="">Añadir evento causa…</option>
                  {ordered
                    .filter(
                      (ev) =>
                        ev.id !== activeEvent.id && !(activeEvent.causeEventIds || []).includes(ev.id)
                    )
                    .map((ev) => (
                      <option key={ev.id} value={ev.id}>
                        #{ev.order} {ev.title}
                      </option>
                    ))}
                </select>
              </div>
              {(activeEvent.causeEventIds || []).length > 0 && (
                <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs">
                  {(activeEvent.causeEventIds || []).map((cid) => {
                    const target = ordered.find((e) => e.id === cid);
                    if (!target) return null;
                    return (
                      <span key={cid} className="inline-flex items-center gap-1 text-[#2548B5]">
                        <button
                          type="button"
                          onClick={() => onSelectId(target.id)}
                          className="hover:underline"
                        >
                          #{target.order} {target.title}
                        </button>
                        <button
                          type="button"
                          aria-label={`Quitar causa ${target.title}`}
                          onClick={() =>
                            updateActive((ev) => ({
                              ...ev,
                              causeEventIds: (ev.causeEventIds || []).filter((x) => x !== cid),
                            }))
                          }
                          className="text-[#9CA3AF] hover:text-[#B4232C]"
                        >
                          ×
                        </button>
                      </span>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="ev-causes" className="block text-xs font-medium text-[#5A606B] mb-1">
                  Causas (texto)
                </label>
                <textarea
                  id="ev-causes"
                  rows={3}
                  value={activeEvent.causes}
                  onChange={(e) => updateActive((ev) => ({ ...ev, causes: e.target.value }))}
                  className="w-full rounded-md border border-[#E2E2DC] p-2.5 text-xs leading-relaxed focus:border-[#2548B5] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="ev-consequences" className="block text-xs font-medium text-[#5A606B] mb-1">
                  Consecuencias
                </label>
                <textarea
                  id="ev-consequences"
                  rows={3}
                  value={activeEvent.consequences}
                  onChange={(e) => updateActive((ev) => ({ ...ev, consequences: e.target.value }))}
                  className="w-full rounded-md border border-[#E2E2DC] p-2.5 text-xs leading-relaxed focus:border-[#2548B5] focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="ev-known" className="block text-xs font-medium text-[#5A606B] mb-1">
                  Quién conoce este acontecimiento
                </label>
                <textarea
                  id="ev-known"
                  rows={2}
                  value={activeEvent.knownBy}
                  onChange={(e) => updateActive((ev) => ({ ...ev, knownBy: e.target.value }))}
                  className="w-full rounded-md border border-[#E2E2DC] p-2.5 text-xs leading-relaxed focus:border-[#2548B5] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="ev-notes" className="block text-xs font-medium text-[#5A606B] mb-1">
                  Notas y dependencias
                </label>
                <textarea
                  id="ev-notes"
                  rows={2}
                  value={activeEvent.notes}
                  onChange={(e) => updateActive((ev) => ({ ...ev, notes: e.target.value }))}
                  className="w-full rounded-md border border-[#E2E2DC] p-2.5 text-xs leading-relaxed focus:border-[#2548B5] focus:outline-none"
                />
              </div>
            </div>

            {/* Participants */}
            <div className="space-y-2 border-t border-[#F1F1EC] pt-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#181A1F]">
                  Personas y grupos involucrados
                </span>
                <select
                  aria-label="Añadir persona o grupo al evento"
                  value=""
                  onChange={(e) => {
                    const id = e.target.value;
                    if (id && !activeEvent.participantIds.includes(id)) {
                      updateActive((ev) => ({
                        ...ev,
                        participantIds: [...ev.participantIds, id],
                      }));
                    }
                  }}
                  className="h-8 rounded border border-[#E2E2DC] bg-[#FAF9F7] px-2 text-xs"
                >
                  <option value="">Vincular ficha…</option>
                  {project.entries
                    .filter((e) => !activeEvent.participantIds.includes(e.id))
                    .map((e) => (
                      <option key={e.id} value={e.id}>
                        {e.name}
                      </option>
                    ))}
                </select>
              </div>
              <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs">
                {activeEvent.participantIds.map((pid) => {
                  const ent = project.entries.find((e) => e.id === pid);
                  if (!ent) return null;
                  return (
                    <span key={pid} className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => onNavigate('archivo', ent.id)}
                        className="inline-flex items-center gap-0.5 text-[#2548B5] hover:underline"
                      >
                        {ent.name}
                        <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        aria-label={`Desvincular ${ent.name}`}
                        onClick={() =>
                          updateActive((ev) => ({
                            ...ev,
                            participantIds: ev.participantIds.filter((x) => x !== pid),
                          }))
                        }
                        className="text-[#9CA3AF] hover:text-[#B4232C]"
                      >
                        ×
                      </button>
                    </span>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
