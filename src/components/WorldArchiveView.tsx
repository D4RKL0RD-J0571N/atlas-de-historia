import React, { useState } from 'react';
import { ArrowUpRight, FolderPlus, History, Plus, Search, Trash2 } from 'lucide-react';
import {
  AtlasProjectState,
  CanonStatus,
  CustomFieldItem,
  WorldCategory,
  WorldEntry,
} from '../types/atlas';
import { createId } from '../utils/storage';
import {
  ALL_CANON_STATUSES,
  CANON_STATUS_META,
  CanonStatusSelect,
  CanonStatusText,
} from './CanonStatusControl';

interface WorldArchiveViewProps {
  project: AtlasProjectState;
  selectedId?: string;
  onSelectId: (id: string) => void;
  onUpdateEntries: (
    entries: WorldEntry[],
    revisionInfo?: { itemId: string; itemTitle: string; summary: string; previous: WorldEntry }
  ) => void;
  onUpdateCategories: (categories: WorldCategory[]) => void;
}

export const WorldArchiveView: React.FC<WorldArchiveViewProps> = ({
  project,
  selectedId,
  onSelectId,
  onUpdateEntries,
  onUpdateCategories,
}) => {
  const [activeCategoryId, setActiveCategoryId] = useState<string>('todas');
  const [statusFilter, setStatusFilter] = useState<'todos' | CanonStatus>('todos');
  const [searchQuery, setSearchQuery] = useState('');
  const [showNewCatForm, setShowNewCatForm] = useState(false);
  const [newCatName, setNewCatName] = useState('');
  const [newCatDesc, setNewCatDesc] = useState('');
  const [newFieldLabel, setNewFieldLabel] = useState('');
  const [newFieldValue, setNewFieldValue] = useState('');
  const [savedNotice, setSavedNotice] = useState('');

  const filteredEntries = project.entries.filter((entry) => {
    if (activeCategoryId !== 'todas' && entry.categoryId !== activeCategoryId) return false;
    if (statusFilter !== 'todos' && entry.status !== statusFilter) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const hay = `${entry.name} ${entry.summary} ${entry.notes}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const activeEntry =
    project.entries.find((e) => e.id === selectedId) || filteredEntries[0] || null;

  const updateActiveEntry = (
    updater: (entry: WorldEntry) => WorldEntry,
    revisionSummary?: string
  ) => {
    if (!activeEntry) return;
    const updated = { ...updater(activeEntry), updatedAt: new Date().toISOString() };
    const next = project.entries.map((e) => (e.id === activeEntry.id ? updated : e));
    onUpdateEntries(
      next,
      revisionSummary
        ? {
            itemId: activeEntry.id,
            itemTitle: activeEntry.name,
            summary: revisionSummary,
            previous: activeEntry,
          }
        : undefined
    );
  };

  const handleCreateEntry = () => {
    const cat =
      project.categories.find((c) => c.id === activeCategoryId) || project.categories[0];
    const entry: WorldEntry = {
      id: createId('ent'),
      categoryId: cat.id,
      name: '[Elemento sin nombre]',
      isUnnamedPlaceholder: true,
      summary: '',
      notes: '',
      customFields: cat.defaultFields.map((label) => ({
        id: createId('cf'),
        label,
        value: '',
      })),
      linkedEntryIds: [],
      status: 'PROPUESTA',
      sourceAuthor: 'autora',
      updatedAt: new Date().toISOString(),
    };
    onUpdateEntries([entry, ...project.entries]);
    onSelectId(entry.id);
  };

  const handleCreateCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName.trim()) return;
    const cat: WorldCategory = {
      id: createId('cat'),
      name: newCatName.trim(),
      description: newCatDesc.trim() || 'Categoría personalizada del proyecto.',
      defaultFields: ['Descripción clave', 'Relación con la trama'],
      isCustom: true,
    };
    onUpdateCategories([...project.categories, cat]);
    setActiveCategoryId(cat.id);
    setNewCatName('');
    setNewCatDesc('');
    setShowNewCatForm(false);
  };

  const handleRenameCategory = (catId: string, name: string) => {
    onUpdateCategories(project.categories.map((c) => (c.id === catId ? { ...c, name } : c)));
  };

  const handleAddField = () => {
    if (!newFieldLabel.trim() || !activeEntry) return;
    const item: CustomFieldItem = {
      id: createId('cf'),
      label: newFieldLabel.trim(),
      value: newFieldValue.trim(),
    };
    updateActiveEntry((e) => ({ ...e, customFields: [...e.customFields, item] }));
    setNewFieldLabel('');
    setNewFieldValue('');
  };

  const handleLinkEntry = (targetId: string) => {
    if (!activeEntry || !targetId || targetId === activeEntry.id) return;
    if (activeEntry.linkedEntryIds.includes(targetId)) return;
    // Bidirectional link so both entries stay connected
    const next = project.entries.map((e) => {
      if (e.id === activeEntry.id) {
        return { ...e, linkedEntryIds: [...e.linkedEntryIds, targetId] };
      }
      if (e.id === targetId && !e.linkedEntryIds.includes(activeEntry.id)) {
        return { ...e, linkedEntryIds: [...e.linkedEntryIds, activeEntry.id] };
      }
      return e;
    });
    onUpdateEntries(next);
  };

  const handleUnlinkEntry = (targetId: string) => {
    if (!activeEntry) return;
    const next = project.entries.map((e) => {
      if (e.id === activeEntry.id) {
        return { ...e, linkedEntryIds: e.linkedEntryIds.filter((id) => id !== targetId) };
      }
      return e;
    });
    onUpdateEntries(next);
  };

  const handleDeleteEntry = (entryId: string) => {
    const next = project.entries
      .filter((e) => e.id !== entryId)
      .map((e) => ({
        ...e,
        linkedEntryIds: e.linkedEntryIds.filter((id) => id !== entryId),
      }));
    onUpdateEntries(next);
    if (activeEntry?.id === entryId && next[0]) {
      onSelectId(next[0].id);
    }
  };

  const activeCategoryObj = project.categories.find((c) => c.id === activeCategoryId);

  return (
    <div className="space-y-6 pb-16">
      {/* Top toolbar: Categories & Search */}
      <div className="space-y-3 border-b border-[#E2E2DC] pb-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-editorial text-2xl font-semibold text-[#181A1F]">
              Archivo del mundo
            </h2>
            <p className="text-xs text-[#5A606B]">
              Fichas enlazables, categorías editables y estado de canon explícito.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowNewCatForm(!showNewCatForm)}
              className="inline-flex items-center gap-1.5 rounded-md border border-[#E2E2DC] bg-white px-3 py-2 text-xs font-medium text-[#181A1F] hover:bg-[#FAF9F7] whitespace-nowrap"
            >
              <FolderPlus className="h-3.5 w-3.5" aria-hidden="true" />
              Nueva categoría
            </button>
            <button
              type="button"
              onClick={handleCreateEntry}
              className="inline-flex items-center gap-1.5 rounded-md bg-[#2548B5] px-4 py-2 text-xs font-medium text-white hover:bg-[#1D3A94] whitespace-nowrap"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              Nueva ficha
            </button>
          </div>
        </div>

        {showNewCatForm && (
          <form
            onSubmit={handleCreateCategory}
            className="flex flex-wrap items-end gap-3 rounded-lg border border-[#E2E2DC] bg-white p-3"
          >
            <div className="flex-1 min-w-[180px]">
              <label htmlFor="new-cat-name" className="block text-xs font-medium text-[#5A606B] mb-1">
                Nombre de la categoría
              </label>
              <input
                id="new-cat-name"
                type="text"
                value={newCatName}
                onChange={(e) => setNewCatName(e.target.value)}
                placeholder="Ej. Linajes, Idiomas, Objetos sagrados"
                className="w-full rounded border border-[#E2E2DC] px-2.5 py-1.5 text-sm focus:border-[#2548B5] focus:outline-none"
              />
            </div>
            <div className="flex-1 min-w-[200px]">
              <label htmlFor="new-cat-desc" className="block text-xs font-medium text-[#5A606B] mb-1">
                Descripción breve
              </label>
              <input
                id="new-cat-desc"
                type="text"
                value={newCatDesc}
                onChange={(e) => setNewCatDesc(e.target.value)}
                placeholder="Qué agrupa esta categoría"
                className="w-full rounded border border-[#E2E2DC] px-2.5 py-1.5 text-sm focus:border-[#2548B5] focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="rounded-md bg-[#2548B5] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#1D3A94]"
            >
              Crear
            </button>
          </form>
        )}

        {/* Category Filter Tabs */}
        <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Categorías del archivo">
          <button
            type="button"
            role="tab"
            aria-selected={activeCategoryId === 'todas'}
            onClick={() => setActiveCategoryId('todas')}
            className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap ${
              activeCategoryId === 'todas'
                ? 'bg-[#181A1F] text-white'
                : 'bg-white border border-[#E2E2DC] text-[#5A606B] hover:text-[#181A1F]'
            }`}
          >
            Todas ({project.entries.length})
          </button>
          {project.categories.map((cat) => {
            const count = project.entries.filter((e) => e.categoryId === cat.id).length;
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={activeCategoryId === cat.id}
                onClick={() => setActiveCategoryId(cat.id)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap ${
                  activeCategoryId === cat.id
                    ? 'bg-[#181A1F] text-white'
                    : 'bg-white border border-[#E2E2DC] text-[#5A606B] hover:text-[#181A1F]'
                }`}
              >
                {cat.name} ({count})
              </button>
            );
          })}
        </div>

        {activeCategoryObj && (
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#5A606B]">
            <label htmlFor="rename-cat-input" className="font-medium">
              Renombrar categoría activa:
            </label>
            <input
              id="rename-cat-input"
              type="text"
              value={activeCategoryObj.name}
              onChange={(e) => handleRenameCategory(activeCategoryObj.id, e.target.value)}
              className="rounded border border-[#E2E2DC] bg-white px-2 py-1 text-xs text-[#181A1F] focus:border-[#2548B5] focus:outline-none"
            />
          </div>
        )}
      </div>

      {/* Main Split: Entry List + Editor */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[290px_minmax(0,1fr)]">
        {/* Left Entry List */}
        <div className="space-y-3">
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 text-[#6B7280]" aria-hidden="true" />
              <input
                type="search"
                aria-label="Buscar fichas"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar ficha…"
                className="h-9 w-full rounded-md border border-[#E2E2DC] bg-white pl-8 pr-2.5 text-xs focus:border-[#2548B5] focus:outline-none"
              />
            </div>
            <select
              aria-label="Filtrar fichas por estado de canon"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'todos' | CanonStatus)}
              className="h-9 rounded-md border border-[#E2E2DC] bg-white px-2 text-xs text-[#181A1F]"
            >
              <option value="todos">Estado: Todos</option>
              {ALL_CANON_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {CANON_STATUS_META[st].label}
                </option>
              ))}
            </select>
          </div>

          {filteredEntries.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#D8D8D0] p-5 text-center text-xs text-[#5A606B]">
              Sin fichas que coincidan con este filtro.
            </div>
          ) : (
            <ul className="divide-y divide-[#E2E2DC] rounded-xl border border-[#E2E2DC] bg-white max-h-[620px] overflow-y-auto">
              {filteredEntries.map((entry) => {
                const isSelected = entry.id === activeEntry?.id;
                const catName =
                  project.categories.find((c) => c.id === entry.categoryId)?.name || '';
                return (
                  <li key={entry.id}>
                    <button
                      type="button"
                      onClick={() => onSelectId(entry.id)}
                      className={`w-full p-3 text-left space-y-1 ${
                        isSelected ? 'bg-[#F0F2F9]' : 'hover:bg-[#FAF9F7]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`text-sm font-medium truncate ${
                            isSelected ? 'text-[#2548B5]' : 'text-[#181A1F]'
                          }`}
                        >
                          {entry.name}
                        </span>
                        <CanonStatusText status={entry.status} />
                      </div>
                      <p className="text-xs text-[#5A606B] truncate">{catName}</p>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Right Detail Editor */}
        {!activeEntry ? (
          <div className="rounded-xl border border-dashed border-[#D8D8D0] p-10 text-center text-sm text-[#5A606B]">
            Selecciona una ficha o crea una nueva para editarla.
          </div>
        ) : (
          <div className="rounded-xl border border-[#E2E2DC] bg-white p-6 space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#F1F1EC] pb-4">
              <div className="flex-1 min-w-[220px] space-y-2">
                <label htmlFor="entry-name" className="sr-only">
                  Nombre o etiqueta de la ficha
                </label>
                <input
                  id="entry-name"
                  type="text"
                  value={activeEntry.name}
                  onChange={(e) => updateActiveEntry((ent) => ({ ...ent, name: e.target.value }))}
                  className="font-editorial w-full bg-transparent text-2xl font-semibold text-[#181A1F] focus:outline-none focus:ring-2 focus:ring-[#2548B5]/20 rounded px-1 -ml-1"
                />
                <div className="flex flex-wrap items-center gap-3 text-xs text-[#5A606B]">
                  <select
                    aria-label="Categoría de la ficha"
                    value={activeEntry.categoryId}
                    onChange={(e) =>
                      updateActiveEntry((ent) => ({ ...ent, categoryId: e.target.value }))
                    }
                    className="h-8 rounded border border-[#E2E2DC] bg-[#FAF9F7] px-2 text-xs text-[#181A1F]"
                  >
                    {project.categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                  <label className="inline-flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(activeEntry.isUnnamedPlaceholder)}
                      onChange={(e) =>
                        updateActiveEntry((ent) => ({
                          ...ent,
                          isUnnamedPlaceholder: e.target.checked,
                        }))
                      }
                      className="rounded border-[#C8C8BE]"
                    />
                    Etiqueta temporal (sin nombre definitivo)
                  </label>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <CanonStatusSelect
                  value={activeEntry.status}
                  onChange={(status) =>
                    updateActiveEntry(
                      (ent) => ({ ...ent, status }),
                      `Estado actualizado a ${CANON_STATUS_META[status].label}`
                    )
                  }
                  ariaLabel={`Estado de canon de ${activeEntry.name}`}
                />
                <button
                  type="button"
                  onClick={() => {
                    updateActiveEntry((ent) => ent, `Instantánea guardada de «${activeEntry.name}»`);
                    setSavedNotice('Versión guardada en el historial.');
                    window.setTimeout(() => setSavedNotice(''), 2500);
                  }}
                  className="inline-flex h-9 items-center gap-1.5 rounded-md border border-[#E2E2DC] px-3 text-xs font-medium text-[#181A1F] hover:bg-[#FAF9F7] whitespace-nowrap"
                >
                  <History className="h-3.5 w-3.5" aria-hidden="true" />
                  Guardar versión
                </button>
                <button
                  type="button"
                  aria-label={`Eliminar ficha ${activeEntry.name}`}
                  onClick={() => handleDeleteEntry(activeEntry.id)}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-md text-[#6B7280] hover:bg-[#F6F6F3] hover:text-[#B4232C]"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            {savedNotice && (
              <p role="status" className="text-xs font-medium text-[#1F6A45]">
                {savedNotice}
              </p>
            )}

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <div className="space-y-1.5">
                <label htmlFor="entry-summary" className="block text-xs font-medium text-[#5A606B]">
                  Resumen
                </label>
                <textarea
                  id="entry-summary"
                  rows={4}
                  value={activeEntry.summary}
                  onChange={(e) =>
                    updateActiveEntry((ent) => ({ ...ent, summary: e.target.value }))
                  }
                  placeholder="Descripción breve y clara de lo que sabemos hasta ahora"
                  className="w-full rounded-lg border border-[#E2E2DC] p-3 text-sm leading-relaxed focus:border-[#2548B5] focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="entry-notes" className="block text-xs font-medium text-[#5A606B]">
                  Notas, dudas o conflictos abiertos
                </label>
                <textarea
                  id="entry-notes"
                  rows={4}
                  value={activeEntry.notes}
                  onChange={(e) => updateActiveEntry((ent) => ({ ...ent, notes: e.target.value }))}
                  placeholder="Anota versiones en tensión, detalles por decidir o dependencias"
                  className="w-full rounded-lg border border-[#E2E2DC] p-3 text-sm leading-relaxed focus:border-[#2548B5] focus:outline-none"
                />
              </div>
            </div>

            {/* Flexible Custom Fields */}
            <div className="space-y-3 border-t border-[#F1F1EC] pt-5">
              <h3 className="text-sm font-semibold text-[#181A1F]">Campos de la ficha</h3>
              <div className="space-y-2.5">
                {activeEntry.customFields.map((cf) => (
                  <div key={cf.id} className="grid grid-cols-1 gap-2 sm:grid-cols-[180px_minmax(0,1fr)_auto] items-start">
                    <input
                      type="text"
                      aria-label="Nombre del campo"
                      value={cf.label}
                      onChange={(e) =>
                        updateActiveEntry((ent) => ({
                          ...ent,
                          customFields: ent.customFields.map((x) =>
                            x.id === cf.id ? { ...x, label: e.target.value } : x
                          ),
                        }))
                      }
                      className="rounded border border-[#E2E2DC] bg-[#FAF9F7] px-2.5 py-1.5 text-xs font-medium text-[#181A1F]"
                    />
                    <input
                      type="text"
                      aria-label={`Valor de ${cf.label}`}
                      value={cf.value}
                      onChange={(e) =>
                        updateActiveEntry((ent) => ({
                          ...ent,
                          customFields: ent.customFields.map((x) =>
                            x.id === cf.id ? { ...x, value: e.target.value } : x
                          ),
                        }))
                      }
                      placeholder="Vacío o por definir…"
                      className="rounded border border-[#E2E2DC] px-2.5 py-1.5 text-sm text-[#181A1F] focus:border-[#2548B5] focus:outline-none"
                    />
                    <button
                      type="button"
                      aria-label={`Quitar campo ${cf.label}`}
                      onClick={() =>
                        updateActiveEntry((ent) => ({
                          ...ent,
                          customFields: ent.customFields.filter((x) => x.id !== cf.id),
                        }))
                      }
                      className="px-2 py-1.5 text-xs text-[#6B7280] hover:text-[#B4232C]"
                    >
                      Quitar
                    </button>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <input
                  type="text"
                  aria-label="Nuevo nombre de campo"
                  value={newFieldLabel}
                  onChange={(e) => setNewFieldLabel(e.target.value)}
                  placeholder="Añadir campo (ej. Coste, Motivación, Idioma)…"
                  className="w-56 rounded border border-[#E2E2DC] px-2.5 py-1.5 text-xs focus:border-[#2548B5] focus:outline-none"
                />
                <input
                  type="text"
                  aria-label="Nuevo valor de campo"
                  value={newFieldValue}
                  onChange={(e) => setNewFieldValue(e.target.value)}
                  placeholder="Valor inicial (opcional)"
                  className="flex-1 min-w-[160px] rounded border border-[#E2E2DC] px-2.5 py-1.5 text-xs focus:border-[#2548B5] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleAddField}
                  className="rounded border border-[#E2E2DC] px-3 py-1.5 text-xs font-medium text-[#181A1F] hover:bg-[#F6F6F3]"
                >
                  Añadir campo
                </button>
              </div>
            </div>

            {/* Linked Entries */}
            <div className="space-y-3 border-t border-[#F1F1EC] pt-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-semibold text-[#181A1F]">
                  Fichas enlazadas ({activeEntry.linkedEntryIds.length})
                </h3>
                <select
                  aria-label="Enlazar con otra ficha"
                  value=""
                  onChange={(e) => handleLinkEntry(e.target.value)}
                  className="h-8 rounded border border-[#E2E2DC] bg-[#FAF9F7] px-2.5 text-xs text-[#181A1F]"
                >
                  <option value="">Enlazar con otra ficha…</option>
                  {project.entries
                    .filter(
                      (e) =>
                        e.id !== activeEntry.id && !activeEntry.linkedEntryIds.includes(e.id)
                    )
                    .map((e) => (
                      <option key={e.id} value={e.id}>
                        {e.name}
                      </option>
                    ))}
                </select>
              </div>

              {activeEntry.linkedEntryIds.length === 0 ? (
                <p className="text-xs text-[#5A606B]">
                  Aún no hay enlaces con otras fichas del mundo.
                </p>
              ) : (
                <ul className="divide-y divide-[#F1F1EC] border-t border-b border-[#F1F1EC]">
                  {activeEntry.linkedEntryIds.map((linkedId) => {
                    const target = project.entries.find((e) => e.id === linkedId);
                    if (!target) return null;
                    return (
                      <li key={linkedId} className="flex items-center justify-between gap-3 py-2">
                        <button
                          type="button"
                          onClick={() => onSelectId(target.id)}
                          className="inline-flex items-center gap-1 text-sm font-medium text-[#2548B5] hover:underline underline-offset-4"
                        >
                          <span>{target.name}</span>
                          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <div className="flex items-center gap-3">
                          <CanonStatusText status={target.status} />
                          <button
                            type="button"
                            onClick={() => handleUnlinkEntry(target.id)}
                            className="text-xs text-[#6B7280] hover:text-[#B4232C]"
                          >
                            Desenlazar
                          </button>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
