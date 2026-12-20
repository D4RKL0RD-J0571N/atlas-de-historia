import React, { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  BookOpen,
  FileText,
  History,
  Lock,
  Plus,
  Trash2,
} from 'lucide-react';
import {
  AtlasProjectState,
  CharacterKnowledgeNote,
  ProseDraft,
  SectionId,
  StoryPart,
} from '../types/atlas';
import { createId } from '../utils/storage';
import { CanonStatusSelect, CanonStatusText } from './CanonStatusControl';

interface StoryViewProps {
  project: AtlasProjectState;
  selectedId?: string;
  onSelectId: (id: string) => void;
  onUpdateParts: (parts: StoryPart[], revisionInfo?: { itemId: string; itemTitle: string; summary: string; previous: StoryPart }) => void;
  onNavigate: (section: SectionId, targetId?: string) => void;
}

export const StoryView: React.FC<StoryViewProps> = ({
  project,
  selectedId,
  onSelectId,
  onUpdateParts,
  onNavigate,
}) => {
  const orderedParts = [...project.storyParts].sort((a, b) => a.order - b.order);
  const activePart =
    orderedParts.find((p) => p.id === selectedId) || orderedParts[0] || null;

  const [tab, setTab] = useState<'estructura' | 'manuscrito'>('estructura');
  const [selectedDraftId, setSelectedDraftId] = useState<string>('');
  const [newEventText, setNewEventText] = useState('');
  const [newQuestionText, setNewQuestionText] = useState('');
  const [newCkCharId, setNewCkCharId] = useState('');
  const [newCkKnows, setNewCkKnows] = useState('');
  const [savedNotice, setSavedNotice] = useState('');

  useEffect(() => {
    if (activePart) {
      const editableDraft =
        activePart.drafts.find((d) => !d.isReferenceOriginal) || activePart.drafts[0];
      setSelectedDraftId(editableDraft ? editableDraft.id : '');
    }
  }, [activePart?.id]);

  const updateActivePart = (
    updater: (part: StoryPart) => StoryPart,
    recordRevisionSummary?: string
  ) => {
    if (!activePart) return;
    const updated = { ...updater(activePart), updatedAt: new Date().toISOString() };
    const nextParts = project.storyParts.map((p) => (p.id === activePart.id ? updated : p));
    onUpdateParts(
      nextParts,
      recordRevisionSummary
        ? {
            itemId: activePart.id,
            itemTitle: activePart.title,
            summary: recordRevisionSummary,
            previous: activePart,
          }
        : undefined
    );
  };

  const handleAddPart = () => {
    const nextOrder = orderedParts.length + 1;
    const newPart: StoryPart = {
      id: createId('part'),
      order: nextOrder,
      title: `Nueva parte ${nextOrder}`,
      kindLabel: 'Capítulo',
      purpose: '',
      summary: '',
      keyEvents: [],
      involvedEntityIds: [],
      characterKnowledge: [],
      readerKnowledge: '',
      openQuestions: [],
      drafts: [
        {
          id: createId('draft'),
          title: 'Borrador inicial',
          content: '',
          updatedAt: new Date().toISOString(),
        },
      ],
      status: 'PROPUESTA',
      updatedAt: new Date().toISOString(),
    };
    onUpdateParts([...project.storyParts, newPart]);
    onSelectId(newPart.id);
  };

  const handleMovePart = (partId: string, dir: -1 | 1) => {
    const idx = orderedParts.findIndex((p) => p.id === partId);
    const targetIdx = idx + dir;
    if (idx < 0 || targetIdx < 0 || targetIdx >= orderedParts.length) return;
    const reordered = [...orderedParts];
    const [moved] = reordered.splice(idx, 1);
    reordered.splice(targetIdx, 0, moved);
    onUpdateParts(reordered.map((p, i) => ({ ...p, order: i + 1 })));
  };

  const handleDeletePart = (partId: string) => {
    const remaining = orderedParts
      .filter((p) => p.id !== partId)
      .map((p, i) => ({ ...p, order: i + 1 }));
    onUpdateParts(remaining);
    if (activePart?.id === partId && remaining[0]) {
      onSelectId(remaining[0].id);
    }
  };

  const handleCreateDraft = () => {
    if (!activePart) return;
    const draft: ProseDraft = {
      id: createId('draft'),
      title: `Versión de trabajo ${activePart.drafts.filter((d) => !d.isReferenceOriginal).length + 1}`,
      content: '',
      updatedAt: new Date().toISOString(),
    };
    updateActivePart((p) => ({ ...p, drafts: [...p.drafts, draft] }));
    setSelectedDraftId(draft.id);
  };

  const handleSaveSnapshot = () => {
    if (!activePart) return;
    updateActivePart((p) => p, `Instantánea guardada en «${activePart.title}»`);
    setSavedNotice('Versión guardada en el historial de cambios.');
    window.setTimeout(() => setSavedNotice(''), 2500);
  };

  const activeDraft =
    activePart?.drafts.find((d) => d.id === selectedDraftId) || activePart?.drafts[0] || null;

  const referenceDraft = activePart?.drafts.find((d) => d.isReferenceOriginal) || null;
  const wordCount = activeDraft?.content
    ? activeDraft.content.trim().split(/\s+/).filter(Boolean).length
    : 0;

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[260px_minmax(0,1fr)] pb-16">
      {/* Left Parts Outline */}
      <aside className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-editorial text-lg font-semibold text-[#181A1F]">Estructura</h2>
          <button
            type="button"
            onClick={handleAddPart}
            className="inline-flex items-center gap-1 rounded-md border border-[#E2E2DC] bg-white px-2.5 py-1.5 text-xs font-medium text-[#181A1F] hover:bg-[#FAF9F7] whitespace-nowrap"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            Nueva parte
          </button>
        </div>

        <nav aria-label="Partes de la historia" className="divide-y divide-[#E2E2DC] rounded-xl border border-[#E2E2DC] bg-white">
          {orderedParts.map((part, idx) => {
            const isSelected = part.id === activePart?.id;
            return (
              <div
                key={part.id}
                className={`p-3 flex items-start justify-between gap-2 ${
                  isSelected ? 'bg-[#F0F2F9]' : 'hover:bg-[#FAF9F7]'
                }`}
              >
                <button
                  type="button"
                  onClick={() => onSelectId(part.id)}
                  className="text-left min-w-0 flex-1 space-y-1"
                >
                  <div className="flex items-center gap-1.5 text-xs text-[#5A606B] tabular-nums">
                    <span>{String(part.order).padStart(2, '0')}.</span>
                    <span>{part.kindLabel}</span>
                    <span aria-hidden="true">·</span>
                    <CanonStatusText status={part.status} />
                  </div>
                  <p className={`text-sm font-medium truncate ${isSelected ? 'text-[#2548B5]' : 'text-[#181A1F]'}`}>
                    {part.title}
                  </p>
                </button>
                <div className="flex flex-col gap-0.5 shrink-0">
                  <button
                    type="button"
                    aria-label={`Subir ${part.title}`}
                    disabled={idx === 0}
                    onClick={() => handleMovePart(part.id, -1)}
                    className="p-1 text-[#6B7280] hover:text-[#181A1F] disabled:opacity-30"
                  >
                    <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    aria-label={`Bajar ${part.title}`}
                    disabled={idx === orderedParts.length - 1}
                    onClick={() => handleMovePart(part.id, 1)}
                    className="p-1 text-[#6B7280] hover:text-[#181A1F] disabled:opacity-30"
                  >
                    <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            );
          })}
        </nav>
      </aside>

      {/* Main Editor for Active Part */}
      {!activePart ? (
        <div className="rounded-xl border border-dashed border-[#D8D8D0] p-10 text-center space-y-3">
          <p className="text-sm text-[#5A606B]">Aún no hay partes en la historia.</p>
          <button
            type="button"
            onClick={handleAddPart}
            className="rounded-md bg-[#2548B5] px-4 py-2 text-xs font-medium text-white hover:bg-[#1D3A94]"
          >
            Crear primera parte
          </button>
        </div>
      ) : (
        <div className="space-y-6 min-w-0">
          {/* Header controls */}
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E2E2DC] pb-4">
            <div className="flex-1 min-w-[220px] space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <label htmlFor="part-kind" className="sr-only">
                  Tipo de parte
                </label>
                <input
                  id="part-kind"
                  type="text"
                  value={activePart.kindLabel}
                  onChange={(e) => updateActivePart((p) => ({ ...p, kindLabel: e.target.value }))}
                  className="w-32 rounded border border-transparent bg-transparent px-1 py-0.5 text-xs font-medium text-[#5A606B] hover:border-[#E2E2DC] focus:border-[#2548B5] focus:bg-white focus:outline-none"
                />
                <span className="text-xs text-[#9CA3AF]" aria-hidden="true">·</span>
                <CanonStatusSelect
                  value={activePart.status}
                  onChange={(status) =>
                    updateActivePart((p) => ({ ...p, status }), `Cambio de estado a ${status}`)
                  }
                  ariaLabel={`Estado de aprobación de ${activePart.title}`}
                />
              </div>
              <label htmlFor="part-title" className="sr-only">
                Título de la parte
              </label>
              <input
                id="part-title"
                type="text"
                value={activePart.title}
                onChange={(e) => updateActivePart((p) => ({ ...p, title: e.target.value }))}
                className="font-editorial w-full bg-transparent text-2xl font-semibold text-[#181A1F] focus:outline-none focus:ring-2 focus:ring-[#2548B5]/20 rounded px-1 -ml-1"
              />
            </div>

            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1 rounded-lg bg-[#ECECE6] p-1" role="tablist" aria-label="Vista de la parte">
                <button
                  type="button"
                  role="tab"
                  aria-selected={tab === 'estructura'}
                  onClick={() => setTab('estructura')}
                  className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap ${
                    tab === 'estructura' ? 'bg-white text-[#181A1F] shadow-xs' : 'text-[#5A606B] hover:text-[#181A1F]'
                  }`}
                >
                  <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                  Planificación
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={tab === 'manuscrito'}
                  onClick={() => setTab('manuscrito')}
                  className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap ${
                    tab === 'manuscrito' ? 'bg-white text-[#181A1F] shadow-xs' : 'text-[#5A606B] hover:text-[#181A1F]'
                  }`}
                >
                  <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                  Manuscrito ({activePart.drafts.length})
                </button>
              </div>
              <button
                type="button"
                onClick={handleSaveSnapshot}
                title="Guardar instantánea en el historial"
                className="inline-flex h-9 items-center gap-1.5 rounded-md border border-[#E2E2DC] bg-white px-3 text-xs font-medium text-[#181A1F] hover:bg-[#FAF9F7] whitespace-nowrap"
              >
                <History className="h-3.5 w-3.5" aria-hidden="true" />
                Guardar versión
              </button>
              {orderedParts.length > 1 && (
                <button
                  type="button"
                  aria-label={`Eliminar ${activePart.title}`}
                  onClick={() => handleDeletePart(activePart.id)}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-md text-[#6B7280] hover:bg-[#F6F6F3] hover:text-[#B4232C]"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>

          {savedNotice && (
            <p role="status" className="text-xs font-medium text-[#1F6A45]">
              {savedNotice}
            </p>
          )}

          {tab === 'estructura' ? (
            <div className="space-y-6">
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <div className="space-y-1.5">
                  <label htmlFor="part-purpose" className="block text-xs font-medium text-[#5A606B]">
                    Propósito narrativo
                  </label>
                  <textarea
                    id="part-purpose"
                    rows={5}
                    value={activePart.purpose}
                    onChange={(e) => updateActivePart((p) => ({ ...p, purpose: e.target.value }))}
                    placeholder="Qué debe lograr esta parte en la historia"
                    className="w-full rounded-lg border border-[#E2E2DC] bg-white p-3 text-sm leading-relaxed focus:border-[#2548B5] focus:outline-none"
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="part-summary" className="block text-xs font-medium text-[#5A606B]">
                    Resumen
                  </label>
                  <textarea
                    id="part-summary"
                    rows={5}
                    value={activePart.summary}
                    onChange={(e) => updateActivePart((p) => ({ ...p, summary: e.target.value }))}
                    placeholder="Qué ocurre en términos generales"
                    className="w-full rounded-lg border border-[#E2E2DC] bg-white p-3 text-sm leading-relaxed focus:border-[#2548B5] focus:outline-none"
                  />
                </div>
              </div>

              {/* Key Events */}
              <div className="space-y-2.5 rounded-xl border border-[#E2E2DC] bg-white p-4">
                <h3 className="text-sm font-semibold text-[#181A1F]">Acontecimientos clave</h3>
                <ul className="space-y-1.5">
                  {activePart.keyEvents.map((ev, i) => (
                    <li key={i} className="flex items-center justify-between gap-2 text-sm text-[#181A1F] py-1 border-b border-[#F1F1EC] last:border-0">
                      <span>{ev}</span>
                      <button
                        type="button"
                        aria-label={`Quitar acontecimiento ${ev}`}
                        onClick={() =>
                          updateActivePart((p) => ({
                            ...p,
                            keyEvents: p.keyEvents.filter((_, idx) => idx !== i),
                          }))
                        }
                        className="text-xs text-[#6B7280] hover:text-[#B4232C]"
                      >
                        Quitar
                      </button>
                    </li>
                  ))}
                </ul>
                <div className="flex gap-2 pt-1">
                  <label htmlFor="new-part-event" className="sr-only">
                    Añadir acontecimiento
                  </label>
                  <input
                    id="new-part-event"
                    type="text"
                    value={newEventText}
                    onChange={(e) => setNewEventText(e.target.value)}
                    placeholder="Añadir acontecimiento concreto…"
                    className="flex-1 rounded-md border border-[#E2E2DC] px-3 py-1.5 text-sm focus:border-[#2548B5] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!newEventText.trim()) return;
                      updateActivePart((p) => ({
                        ...p,
                        keyEvents: [...p.keyEvents, newEventText.trim()],
                      }));
                      setNewEventText('');
                    }}
                    className="rounded-md border border-[#E2E2DC] px-3 py-1.5 text-xs font-medium text-[#181A1F] hover:bg-[#F6F6F3] whitespace-nowrap"
                  >
                    Añadir
                  </button>
                </div>
              </div>

              {/* Involved Entities */}
              <div className="space-y-2.5 rounded-xl border border-[#E2E2DC] bg-white p-4">
                <h3 className="text-sm font-semibold text-[#181A1F]">
                  Personajes y elementos involucrados
                </h3>
                <div className="flex flex-wrap gap-x-4 gap-y-2 text-sm">
                  {activePart.involvedEntityIds.map((id) => {
                    const ent = project.entries.find((e) => e.id === id);
                    if (!ent) return null;
                    return (
                      <span key={id} className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onNavigate('archivo', ent.id)}
                          className="text-[#2548B5] hover:underline underline-offset-4"
                        >
                          {ent.name}
                        </button>
                        <button
                          type="button"
                          aria-label={`Desvincular ${ent.name}`}
                          onClick={() =>
                            updateActivePart((p) => ({
                              ...p,
                              involvedEntityIds: p.involvedEntityIds.filter((x) => x !== id),
                            }))
                          }
                          className="text-xs text-[#9CA3AF] hover:text-[#B4232C]"
                        >
                          ×
                        </button>
                      </span>
                    );
                  })}
                </div>
                <div className="pt-1">
                  <label htmlFor="add-part-entity" className="sr-only">
                    Vincular ficha a esta parte
                  </label>
                  <select
                    id="add-part-entity"
                    value=""
                    onChange={(e) => {
                      const id = e.target.value;
                      if (id && !activePart.involvedEntityIds.includes(id)) {
                        updateActivePart((p) => ({
                          ...p,
                          involvedEntityIds: [...p.involvedEntityIds, id],
                        }));
                      }
                    }}
                    className="h-9 rounded-md border border-[#E2E2DC] bg-[#FAF9F7] px-2.5 text-xs text-[#181A1F]"
                  >
                    <option value="">Vincular personaje, lugar o criatura…</option>
                    {project.entries
                      .filter((e) => !activePart.involvedEntityIds.includes(e.id))
                      .map((e) => (
                        <option key={e.id} value={e.id}>
                          {e.name}
                        </option>
                      ))}
                  </select>
                </div>
              </div>

              {/* Epistemic separation: What each character knows vs What reader knows */}
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <div className="space-y-3 rounded-xl border border-[#E2E2DC] bg-white p-4">
                  <h3 className="text-sm font-semibold text-[#181A1F]">
                    Qué sabe cada personaje en este punto
                  </h3>
                  {activePart.characterKnowledge.length === 0 ? (
                    <p className="text-xs text-[#5A606B]">
                      Sin notas registradas. Añade qué sabe o desconoce cada personaje aquí.
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {activePart.characterKnowledge.map((ck) => (
                        <div key={ck.id} className="space-y-1 border-b border-[#F1F1EC] pb-2.5 last:border-0">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold text-[#181A1F]">
                              {ck.characterLabel}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                updateActivePart((p) => ({
                                  ...p,
                                  characterKnowledge: p.characterKnowledge.filter((x) => x.id !== ck.id),
                                }))
                              }
                              className="text-xs text-[#6B7280] hover:text-[#B4232C]"
                            >
                              Quitar
                            </button>
                          </div>
                          <textarea
                            rows={2}
                            aria-label={`Qué sabe ${ck.characterLabel}`}
                            value={ck.knows}
                            onChange={(e) =>
                              updateActivePart((p) => ({
                                ...p,
                                characterKnowledge: p.characterKnowledge.map((x) =>
                                  x.id === ck.id ? { ...x, knows: e.target.value } : x
                                ),
                              }))
                            }
                            className="w-full rounded border border-[#E2E2DC] p-2 text-xs leading-relaxed text-[#181A1F] focus:border-[#2548B5] focus:outline-none"
                          />
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="space-y-2 border-t border-[#F1F1EC] pt-2">
                    <select
                      aria-label="Seleccionar personaje para nota de conocimiento"
                      value={newCkCharId}
                      onChange={(e) => setNewCkCharId(e.target.value)}
                      className="h-8 w-full rounded border border-[#E2E2DC] bg-[#FAF9F7] px-2 text-xs"
                    >
                      <option value="">Elegir personaje…</option>
                      {project.entries
                        .filter((e) => e.categoryId === 'cat-personas')
                        .map((e) => (
                          <option key={e.id} value={e.id}>
                            {e.name}
                          </option>
                        ))}
                    </select>
                    <input
                      type="text"
                      value={newCkKnows}
                      onChange={(e) => setNewCkKnows(e.target.value)}
                      placeholder="Qué sabe o ignora en esta parte…"
                      className="w-full rounded border border-[#E2E2DC] px-2.5 py-1.5 text-xs focus:border-[#2548B5] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const char = project.entries.find((e) => e.id === newCkCharId);
                        if (!char || !newCkKnows.trim()) return;
                        const note: CharacterKnowledgeNote = {
                          id: createId('ck'),
                          characterId: char.id,
                          characterLabel: char.name,
                          knows: newCkKnows.trim(),
                        };
                        updateActivePart((p) => ({
                          ...p,
                          characterKnowledge: [...p.characterKnowledge, note],
                        }));
                        setNewCkCharId('');
                        setNewCkKnows('');
                      }}
                      className="rounded border border-[#E2E2DC] px-3 py-1 text-xs font-medium text-[#181A1F] hover:bg-[#F6F6F3]"
                    >
                      Añadir nota de personaje
                    </button>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="space-y-1.5 rounded-xl border border-[#E2E2DC] bg-white p-4">
                    <label htmlFor="reader-knowledge" className="block text-sm font-semibold text-[#181A1F]">
                      Qué sabe quien lee
                    </label>
                    <textarea
                      id="reader-knowledge"
                      rows={4}
                      value={activePart.readerKnowledge}
                      onChange={(e) =>
                        updateActivePart((p) => ({ ...p, readerKnowledge: e.target.value }))
                      }
                      placeholder="Separa lo que se revela en el texto de lo que solo sabes tú como autora."
                      className="w-full rounded-md border border-[#E2E2DC] p-2.5 text-sm leading-relaxed focus:border-[#2548B5] focus:outline-none"
                    />
                  </div>

                  <div className="space-y-2.5 rounded-xl border border-[#E2E2DC] bg-white p-4">
                    <h3 className="text-sm font-semibold text-[#181A1F]">Preguntas abiertas</h3>
                    <ul className="space-y-1.5">
                      {activePart.openQuestions.map((q, i) => (
                        <li key={i} className="flex items-start justify-between gap-2 text-xs text-[#181A1F] py-1 border-b border-[#F1F1EC] last:border-0">
                          <span>{q}</span>
                          <button
                            type="button"
                            onClick={() =>
                              updateActivePart((p) => ({
                                ...p,
                                openQuestions: p.openQuestions.filter((_, idx) => idx !== i),
                              }))
                            }
                            className="text-[#6B7280] hover:text-[#B4232C] shrink-0"
                          >
                            Quitar
                          </button>
                        </li>
                      ))}
                    </ul>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        aria-label="Nueva pregunta abierta"
                        value={newQuestionText}
                        onChange={(e) => setNewQuestionText(e.target.value)}
                        placeholder="Dejar un misterio o duda abierta…"
                        className="flex-1 rounded border border-[#E2E2DC] px-2.5 py-1.5 text-xs focus:border-[#2548B5] focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (!newQuestionText.trim()) return;
                          updateActivePart((p) => ({
                            ...p,
                            openQuestions: [...p.openQuestions, newQuestionText.trim()],
                          }));
                          setNewQuestionText('');
                        }}
                        className="rounded border border-[#E2E2DC] px-3 py-1 text-xs font-medium text-[#181A1F] hover:bg-[#F6F6F3]"
                      >
                        Añadir
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            /* Manuscript & Drafts Workspace */
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-1.5">
                  {activePart.drafts.map((d) => (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => setSelectedDraftId(d.id)}
                      className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium whitespace-nowrap ${
                        activeDraft?.id === d.id
                          ? 'border-[#2548B5] bg-[#F0F2F9] text-[#2548B5]'
                          : 'border-[#E2E2DC] bg-white text-[#5A606B] hover:text-[#181A1F]'
                      }`}
                    >
                      {d.isReferenceOriginal && <Lock className="h-3 w-3" aria-hidden="true" />}
                      {d.title}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={handleCreateDraft}
                  className="inline-flex items-center gap-1.5 rounded-md bg-[#2548B5] px-3.5 py-1.5 text-xs font-medium text-white hover:bg-[#1D3A94] whitespace-nowrap"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  Nuevo borrador sin tocar el original
                </button>
              </div>

              {!activeDraft ? (
                <div className="rounded-xl border border-dashed border-[#D8D8D0] bg-white p-10 text-center space-y-3">
                  <p className="text-sm text-[#5A606B]">
                    Esta parte todavía no tiene borradores de prosa.
                  </p>
                  <button
                    type="button"
                    onClick={handleCreateDraft}
                    className="rounded-md bg-[#2548B5] px-4 py-2 text-xs font-medium text-white hover:bg-[#1D3A94]"
                  >
                    Empezar primer borrador
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_300px]">
                  <div className="rounded-xl border border-[#E2E2DC] bg-white p-6 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F1F1EC] pb-3">
                      {activeDraft.isReferenceOriginal ? (
                        <div className="flex items-center gap-2">
                          <Lock className="h-3.5 w-3.5 text-[#5A606B]" aria-hidden="true" />
                          <span className="text-sm font-semibold text-[#181A1F]">
                            {activeDraft.title}
                          </span>
                          <span className="text-xs text-[#5A606B]">· Solo lectura (protegido)</span>
                        </div>
                      ) : (
                        <input
                          type="text"
                          aria-label="Título del borrador"
                          value={activeDraft.title}
                          onChange={(e) =>
                            updateActivePart((p) => ({
                              ...p,
                              drafts: p.drafts.map((d) =>
                                d.id === activeDraft.id ? { ...d, title: e.target.value } : d
                              ),
                            }))
                          }
                          className="text-sm font-semibold text-[#181A1F] bg-transparent focus:outline-none focus:ring-2 focus:ring-[#2548B5]/20 rounded px-1 -ml-1 flex-1"
                        />
                      )}
                      <span className="font-mono text-xs text-[#5A606B] tabular-nums">
                        {wordCount} palabras
                      </span>
                    </div>

                    <textarea
                      aria-label="Contenido del manuscrito"
                      readOnly={Boolean(activeDraft.isReferenceOriginal)}
                      rows={16}
                      value={activeDraft.content}
                      onChange={(e) =>
                        updateActivePart((p) => ({
                          ...p,
                          drafts: p.drafts.map((d) =>
                            d.id === activeDraft.id
                              ? { ...d, content: e.target.value, updatedAt: new Date().toISOString() }
                              : d
                          ),
                        }))
                      }
                      placeholder={
                        activeDraft.isReferenceOriginal
                          ? ''
                          : 'Escribe aquí tu escena o fragmento. El texto de referencia original se conserva aparte sin sobrescribirse…'
                      }
                      className={`w-full resize-y bg-transparent text-[15px] leading-[1.75] text-[#181A1F] focus:outline-none ${
                        activeDraft.isReferenceOriginal ? 'text-[#4B505A] cursor-default' : ''
                      }`}
                    />
                  </div>

                  {/* Side Reference & Purpose Cue */}
                  <div className="space-y-4">
                    <div className="rounded-xl border border-[#E2E2DC] bg-[#FAF9F7] p-4 space-y-2">
                      <h4 className="text-xs font-semibold text-[#181A1F]">Brújula de la escena</h4>
                      <p className="text-xs leading-relaxed text-[#5A606B]">
                        <strong className="text-[#181A1F]">Propósito:</strong>{' '}
                        {activePart.purpose || 'Sin definir todavía.'}
                      </p>
                      <p className="text-xs leading-relaxed text-[#5A606B]">
                        <strong className="text-[#181A1F]">Quien lee sabe:</strong>{' '}
                        {activePart.readerKnowledge || 'Sin notas.'}
                      </p>
                    </div>

                    {referenceDraft && referenceDraft.id !== activeDraft.id && (
                      <div className="rounded-xl border border-[#E2E2DC] bg-white p-4 space-y-2">
                        <h4 className="text-xs font-semibold text-[#181A1F]">
                          Referencia original (intacta)
                        </h4>
                        <p className="text-xs leading-relaxed text-[#5A606B] whitespace-pre-wrap">
                          {referenceDraft.content}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
