import React, { useState } from 'react';
import { ArrowUpRight, MessageSquarePlus, Plus, Trash2 } from 'lucide-react';
import {
  AtlasProjectState,
  CanonStatus,
  NameRecord,
  NameTargetType,
  SectionId,
} from '../types/atlas';
import { createId } from '../utils/storage';
import {
  ALL_CANON_STATUSES,
  CANON_STATUS_META,
  CanonStatusSelect,
  CanonStatusText,
} from './CanonStatusControl';

interface NameWorkshopViewProps {
  project: AtlasProjectState;
  selectedId?: string;
  onSelectId: (id: string) => void;
  onUpdateNames: (
    names: NameRecord[],
    revisionInfo?: { itemId: string; itemTitle: string; summary: string; previous: NameRecord }
  ) => void;
  onNavigate: (section: SectionId, targetId?: string) => void;
  onOpenAIWithPrompt: (prompt: string) => void;
}

const TARGET_TYPE_LABELS: Record<NameTargetType, string> = {
  persona: 'Persona',
  lugar: 'Lugar',
  cultura: 'Cultura',
  criatura: 'Criatura',
  grupo: 'Grupo',
  titulo: 'Título',
  objeto: 'Objeto',
  acontecimiento: 'Acontecimiento',
};

export const NameWorkshopView: React.FC<NameWorkshopViewProps> = ({
  project,
  selectedId,
  onSelectId,
  onUpdateNames,
  onNavigate,
  onOpenAIWithPrompt,
}) => {
  const [typeFilter, setTypeFilter] = useState<'todos' | NameTargetType>('todos');
  const [statusFilter, setStatusFilter] = useState<'todos' | CanonStatus>('todos');
  const [variantDraft, setVariantDraft] = useState('');

  const filtered = project.names.filter((n) => {
    if (typeFilter !== 'todos' && n.targetType !== typeFilter) return false;
    if (statusFilter !== 'todos' && n.status !== statusFilter) return false;
    return true;
  });

  const activeName = project.names.find((n) => n.id === selectedId) || filtered[0] || null;

  const updateActive = (updater: (rec: NameRecord) => NameRecord, revisionSummary?: string) => {
    if (!activeName) return;
    const updated = { ...updater(activeName), updatedAt: new Date().toISOString() };
    onUpdateNames(
      project.names.map((n) => (n.id === activeName.id ? updated : n)),
      revisionSummary
        ? {
            itemId: activeName.id,
            itemTitle: activeName.writtenForm,
            summary: revisionSummary,
            previous: activeName,
          }
        : undefined
    );
  };

  const handleCreateName = (asUnnamed = false) => {
    const rec: NameRecord = {
      id: createId('name'),
      writtenForm: asUnnamed ? '[Sin nombre todavía]' : 'Nueva propuesta',
      isUnnamedPlaceholder: asUnnamed,
      placeholderLabel: asUnnamed ? '[Etiqueta descriptiva temporal]' : '',
      pronunciation: '',
      originCulture: '',
      meaning: '',
      variants: [],
      targetType: typeFilter === 'todos' ? 'lugar' : typeFilter,
      status: asUnnamed ? 'INCOGNITA' : 'PROPUESTA',
      toneNotes: '',
      updatedAt: new Date().toISOString(),
    };
    onUpdateNames([rec, ...project.names]);
    onSelectId(rec.id);
  };

  const handleDelete = (id: string) => {
    const remaining = project.names.filter((n) => n.id !== id);
    onUpdateNames(remaining);
    if (activeName?.id === id && remaining[0]) {
      onSelectId(remaining[0].id);
    }
  };

  return (
    <div className="space-y-6 pb-16">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E2E2DC] pb-4">
        <div>
          <h2 className="font-editorial text-2xl font-semibold text-[#181A1F]">
            Taller de nombres
          </h2>
          <p className="text-xs text-[#5A606B]">
            Compara opciones, pronunciaciones, tonos y etiquetas temporales sin fijar nombres antes de tiempo.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => handleCreateName(true)}
            className="rounded-md border border-[#E2E2DC] bg-white px-3 py-2 text-xs font-medium text-[#181A1F] hover:bg-[#FAF9F7] whitespace-nowrap"
          >
            Dejar sin nombre (etiqueta)
          </button>
          <button
            type="button"
            onClick={() => handleCreateName(false)}
            className="inline-flex items-center gap-1.5 rounded-md bg-[#2548B5] px-4 py-2 text-xs font-medium text-white hover:bg-[#1D3A94] whitespace-nowrap"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            Añadir nombre
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <select
          aria-label="Filtrar por tipo de nombre"
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value as 'todos' | NameTargetType)}
          className="h-9 rounded-md border border-[#E2E2DC] bg-white px-2.5 text-xs text-[#181A1F]"
        >
          <option value="todos">Tipo: Todos</option>
          {(Object.keys(TARGET_TYPE_LABELS) as NameTargetType[]).map((t) => (
            <option key={t} value={t}>
              {TARGET_TYPE_LABELS[t]}
            </option>
          ))}
        </select>

        <select
          aria-label="Filtrar nombres por estado"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as 'todos' | CanonStatus)}
          className="h-9 rounded-md border border-[#E2E2DC] bg-white px-2.5 text-xs text-[#181A1F]"
        >
          <option value="todos">Estado: Todos</option>
          {ALL_CANON_STATUSES.map((st) => (
            <option key={st} value={st}>
              {CANON_STATUS_META[st].label}
            </option>
          ))}
        </select>

        <button
          type="button"
          onClick={() =>
            onOpenAIWithPrompt(
              activeName
                ? `Propón 4 alternativas de nombre para «${activeName.writtenForm}» (${TARGET_TYPE_LABELS[activeName.targetType]}). Explica tono, sonoridad y facilidad de pronunciación sin confirmarlos.`
                : 'Ayúdame a explorar nombres para uno de los elementos que aún usan etiqueta temporal.'
            )
          }
          className="inline-flex items-center gap-1.5 rounded-md border border-[#E2E2DC] bg-white px-3 py-2 text-xs font-medium text-[#2548B5] hover:bg-[#F0F2F9] whitespace-nowrap"
        >
          <MessageSquarePlus className="h-3.5 w-3.5" aria-hidden="true" />
          Pedir sugerencias al Taller IA
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_390px]">
        {/* Comparative Table */}
        <div className="rounded-xl border border-[#E2E2DC] bg-white overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E2E2DC] bg-[#FAF9F7] text-xs font-medium text-[#5A606B]">
                <th className="px-4 py-2.5">Forma escrita</th>
                <th className="px-3 py-2.5">Tipo</th>
                <th className="px-3 py-2.5">Origen / tono</th>
                <th className="px-3 py-2.5">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F1EC] text-sm">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-4 py-8 text-center text-xs text-[#5A606B]">
                    No hay registros con este filtro.
                  </td>
                </tr>
              ) : (
                filtered.map((rec) => {
                  const isSelected = rec.id === activeName?.id;
                  return (
                    <tr
                      key={rec.id}
                      className={isSelected ? 'bg-[#F0F2F9]' : 'hover:bg-[#FAF9F7]'}
                    >
                      <td className="px-4 py-2.5">
                        <button
                          type="button"
                          onClick={() => onSelectId(rec.id)}
                          className={`text-left font-medium ${
                            isSelected ? 'text-[#2548B5]' : 'text-[#181A1F]'
                          }`}
                        >
                          {rec.writtenForm}
                        </button>
                        {rec.pronunciation && (
                          <div className="font-mono text-[11px] text-[#6B7280]">
                            /{rec.pronunciation}/
                          </div>
                        )}
                      </td>
                      <td className="px-3 py-2.5 text-xs text-[#5A606B] whitespace-nowrap">
                        {TARGET_TYPE_LABELS[rec.targetType]}
                      </td>
                      <td className="px-3 py-2.5 text-xs text-[#5A606B] max-w-[220px] truncate">
                        {rec.originCulture || rec.toneNotes || '—'}
                      </td>
                      <td className="px-3 py-2.5">
                        <CanonStatusText status={rec.status} />
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Name Detail Editor */}
        {!activeName ? (
          <div className="rounded-xl border border-dashed border-[#D8D8D0] p-8 text-center text-xs text-[#5A606B]">
            Selecciona un nombre de la tabla para editar sus detalles.
          </div>
        ) : (
          <div className="rounded-xl border border-[#E2E2DC] bg-white p-5 space-y-4">
            <div className="flex items-start justify-between gap-2 border-b border-[#F1F1EC] pb-3">
              <div className="space-y-1 flex-1">
                <label htmlFor="name-written" className="block text-xs font-medium text-[#5A606B]">
                  Forma escrita o etiqueta temporal
                </label>
                <input
                  id="name-written"
                  type="text"
                  value={activeName.writtenForm}
                  onChange={(e) =>
                    updateActive((n) => ({ ...n, writtenForm: e.target.value }))
                  }
                  className="font-editorial w-full text-xl font-semibold text-[#181A1F] bg-transparent focus:outline-none focus:ring-2 focus:ring-[#2548B5]/20 rounded px-1 -ml-1"
                />
              </div>
              <button
                type="button"
                aria-label={`Eliminar nombre ${activeName.writtenForm}`}
                onClick={() => handleDelete(activeName.id)}
                className="inline-flex h-8 w-8 items-center justify-center rounded text-[#6B7280] hover:text-[#B4232C]"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="name-status" className="block text-xs font-medium text-[#5A606B] mb-1">
                  Estado
                </label>
                <CanonStatusSelect
                  id="name-status"
                  value={activeName.status}
                  onChange={(status) =>
                    updateActive(
                      (n) => ({ ...n, status }),
                      `Estado del nombre «${activeName.writtenForm}» cambiado a ${CANON_STATUS_META[status].label}`
                    )
                  }
                />
              </div>
              <div>
                <label htmlFor="name-type" className="block text-xs font-medium text-[#5A606B] mb-1">
                  Categoría
                </label>
                <select
                  id="name-type"
                  value={activeName.targetType}
                  onChange={(e) =>
                    updateActive((n) => ({ ...n, targetType: e.target.value as NameTargetType }))
                  }
                  className="h-9 w-full rounded-md border border-[#E2E2DC] bg-white px-2 text-xs text-[#181A1F]"
                >
                  {(Object.keys(TARGET_TYPE_LABELS) as NameTargetType[]).map((t) => (
                    <option key={t} value={t}>
                      {TARGET_TYPE_LABELS[t]}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <label className="inline-flex items-center gap-2 text-xs text-[#5A606B] cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(activeName.isUnnamedPlaceholder)}
                onChange={(e) =>
                  updateActive((n) => ({ ...n, isUnnamedPlaceholder: e.target.checked }))
                }
              />
              Usar como etiqueta descriptiva temporal (aún sin nombre propio)
            </label>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="name-pron" className="block text-xs font-medium text-[#5A606B] mb-1">
                  Pronunciación (opcional)
                </label>
                <input
                  id="name-pron"
                  type="text"
                  value={activeName.pronunciation}
                  onChange={(e) =>
                    updateActive((n) => ({ ...n, pronunciation: e.target.value }))
                  }
                  placeholder="Ej. Lú-sian"
                  className="w-full rounded border border-[#E2E2DC] px-2.5 py-1.5 text-xs focus:border-[#2548B5] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="name-origin" className="block text-xs font-medium text-[#5A606B] mb-1">
                  Idioma o cultura de origen
                </label>
                <input
                  id="name-origin"
                  type="text"
                  value={activeName.originCulture}
                  onChange={(e) =>
                    updateActive((n) => ({ ...n, originCulture: e.target.value }))
                  }
                  placeholder="Por decidir o cultura concreta"
                  className="w-full rounded border border-[#E2E2DC] px-2.5 py-1.5 text-xs focus:border-[#2548B5] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label htmlFor="name-meaning" className="block text-xs font-medium text-[#5A606B] mb-1">
                Significado (solo si está decidido)
              </label>
              <input
                id="name-meaning"
                type="text"
                value={activeName.meaning}
                onChange={(e) => updateActive((n) => ({ ...n, meaning: e.target.value }))}
                placeholder="Dejar en blanco si no tiene significado fijado"
                className="w-full rounded border border-[#E2E2DC] px-2.5 py-1.5 text-xs focus:border-[#2548B5] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="name-tone" className="block text-xs font-medium text-[#5A606B] mb-1">
                Tono e impresión que produce
              </label>
              <textarea
                id="name-tone"
                rows={2}
                value={activeName.toneNotes}
                onChange={(e) => updateActive((n) => ({ ...n, toneNotes: e.target.value }))}
                placeholder="Sonoridad, cercanía, contraste cultural…"
                className="w-full rounded border border-[#E2E2DC] p-2 text-xs leading-relaxed focus:border-[#2548B5] focus:outline-none"
              />
            </div>

            {/* Variants / nicknames / titles */}
            <div className="space-y-1.5">
              <span className="block text-xs font-medium text-[#5A606B]">
                Variantes, títulos, apodos y nombres alternativos
              </span>
              <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-[#181A1F]">
                {activeName.variants.map((v, idx) => (
                  <span key={idx} className="inline-flex items-center gap-1">
                    {v}
                    <button
                      type="button"
                      aria-label={`Quitar variante ${v}`}
                      onClick={() =>
                        updateActive((n) => ({
                          ...n,
                          variants: n.variants.filter((_, i) => i !== idx),
                        }))
                      }
                      className="text-[#9CA3AF] hover:text-[#B4232C]"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  aria-label="Añadir variante o apodo"
                  value={variantDraft}
                  onChange={(e) => setVariantDraft(e.target.value)}
                  placeholder="Ej. apodo, exónimo o título…"
                  className="flex-1 rounded border border-[#E2E2DC] px-2.5 py-1 text-xs focus:border-[#2548B5] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!variantDraft.trim()) return;
                    updateActive((n) => ({
                      ...n,
                      variants: [...n.variants, variantDraft.trim()],
                    }));
                    setVariantDraft('');
                  }}
                  className="rounded border border-[#E2E2DC] px-2.5 py-1 text-xs font-medium hover:bg-[#F6F6F3]"
                >
                  Añadir
                </button>
              </div>
            </div>

            {/* Link to World Entry */}
            <div className="space-y-1.5 border-t border-[#F1F1EC] pt-3">
              <label htmlFor="name-linked-entry" className="block text-xs font-medium text-[#5A606B]">
                Ficha vinculada en el Archivo del mundo
              </label>
              <div className="flex items-center gap-2">
                <select
                  id="name-linked-entry"
                  value={activeName.linkedEntryId || ''}
                  onChange={(e) =>
                    updateActive((n) => ({
                      ...n,
                      linkedEntryId: e.target.value || undefined,
                    }))
                  }
                  className="h-8 flex-1 rounded border border-[#E2E2DC] bg-[#FAF9F7] px-2 text-xs text-[#181A1F]"
                >
                  <option value="">Sin ficha enlazada</option>
                  {project.entries.map((e) => (
                    <option key={e.id} value={e.id}>
                      {e.name}
                    </option>
                  ))}
                </select>
                {activeName.linkedEntryId && (
                  <button
                    type="button"
                    onClick={() => onNavigate('archivo', activeName.linkedEntryId)}
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#2548B5] hover:underline whitespace-nowrap"
                  >
                    Abrir
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
