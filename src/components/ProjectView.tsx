import React, { useState } from 'react';
import { ArrowUpRight, Plus, Trash2 } from 'lucide-react';
import {
  AtlasProjectState,
  EntityReference,
  SectionId,
  TaskStatus,
  WritingTask,
} from '../types/atlas';
import { createId } from '../utils/storage';
import { CanonStatusText } from './CanonStatusControl';

interface ProjectViewProps {
  project: AtlasProjectState;
  openAlertsCount: number;
  pendingProposalsCount: number;
  onUpdateMeta: (patch: Partial<AtlasProjectState['meta']>) => void;
  onUpdateTasks: (tasks: WritingTask[]) => void;
  onNavigate: (section: SectionId, targetId?: string) => void;
}

const TASK_STATUS_LABEL: Record<TaskStatus, string> = {
  pendiente: 'Pendiente',
  en_curso: 'En curso',
  completa: 'Completa',
};

export const ProjectView: React.FC<ProjectViewProps> = ({
  project,
  openAlertsCount,
  pendingProposalsCount,
  onUpdateMeta,
  onUpdateTasks,
  onNavigate,
}) => {
  const [taskFilter, setTaskFilter] = useState<'todas' | TaskStatus>('todas');
  const [newTitle, setNewTitle] = useState('');
  const [newObjective, setNewObjective] = useState('');
  const [selectedRefKey, setSelectedRefKey] = useState('');
  const [draftRefs, setDraftRefs] = useState<EntityReference[]>([]);
  const [formError, setFormError] = useState('');

  // Build linkable reference catalog from entries, story parts, and timeline
  const linkableCatalog: EntityReference[] = [
    ...project.entries.map((e) => ({ section: 'archivo' as const, id: e.id, label: e.name })),
    ...project.storyParts.map((p) => ({ section: 'historia' as const, id: p.id, label: p.title })),
    ...project.timeline.map((t) => ({ section: 'cronologia' as const, id: t.id, label: t.title })),
  ];

  const handleAddDraftRef = () => {
    if (!selectedRefKey) return;
    const [sec, id] = selectedRefKey.split('::');
    const found = linkableCatalog.find((r) => r.section === sec && r.id === id);
    if (found && !draftRefs.some((r) => r.section === found.section && r.id === found.id)) {
      setDraftRefs([...draftRefs, found]);
    }
    setSelectedRefKey('');
  };

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newObjective.trim()) {
      setFormError('Indica un título breve y un objetivo concreto para la tarea.');
      return;
    }
    setFormError('');
    const task: WritingTask = {
      id: createId('task'),
      title: newTitle.trim(),
      objective: newObjective.trim(),
      status: 'pendiente',
      linkedRefs: draftRefs,
      createdAt: new Date().toISOString(),
    };
    onUpdateTasks([task, ...project.tasks]);
    setNewTitle('');
    setNewObjective('');
    setDraftRefs([]);
  };

  const handleStatusChange = (taskId: string, status: TaskStatus) => {
    onUpdateTasks(project.tasks.map((t) => (t.id === taskId ? { ...t, status } : t)));
  };

  const handleDeleteTask = (taskId: string) => {
    onUpdateTasks(project.tasks.filter((t) => t.id !== taskId));
  };

  const filteredTasks =
    taskFilter === 'todas'
      ? project.tasks
      : project.tasks.filter((t) => t.status === taskFilter);

  const openQuestions = project.storyParts.flatMap((p) =>
    p.openQuestions.map((q, idx) => ({
      id: `${p.id}-q-${idx}`,
      partId: p.id,
      partTitle: p.title,
      question: q,
    }))
  );

  const unresolvedEntities = project.entries.filter(
    (e) => e.status === 'EN_CONFLICTO' || e.status === 'INCOGNITA'
  );

  return (
    <div className="mx-auto max-w-4xl space-y-10 pb-16">
      {/* Editable Project Identity */}
      <section aria-labelledby="project-heading" className="space-y-5 border-b border-[#E2E2DC] pb-8">
        <div className="space-y-2">
          <label htmlFor="project-title-input" className="sr-only">
            Nombre del proyecto
          </label>
          <textarea
            id="project-title-input"
            rows={2}
            value={project.meta.title}
            onChange={(e) => onUpdateMeta({ title: e.target.value.replace(/\n/g, ' ') })}
            className="font-editorial w-full resize-none bg-transparent text-2xl sm:text-3xl font-semibold leading-tight tracking-tight text-[#181A1F] focus:outline-none focus:ring-2 focus:ring-[#2548B5]/20 rounded px-1 -ml-1"
          />
          <label htmlFor="project-subtitle-input" className="sr-only">
            Subtítulo o género
          </label>
          <input
            id="project-subtitle-input"
            type="text"
            value={project.meta.subtitle}
            onChange={(e) => onUpdateMeta({ subtitle: e.target.value })}
            placeholder="Subtítulo, tono o etapa del proyecto"
            className="w-full bg-transparent text-sm text-[#5A606B] focus:outline-none focus:ring-2 focus:ring-[#2548B5]/20 rounded px-1 -ml-1"
          />
        </div>

        {/* Quiet inline overview line (Zero-pill) */}
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#5A606B] tabular-nums">
          <button
            type="button"
            onClick={() => onNavigate('historia')}
            className="hover:text-[#181A1F] underline-offset-4 hover:underline"
          >
            {project.storyParts.length} partes de historia
          </button>
          <span aria-hidden="true">·</span>
          <button
            type="button"
            onClick={() => onNavigate('archivo')}
            className="hover:text-[#181A1F] underline-offset-4 hover:underline"
          >
            {project.entries.length} fichas del mundo
          </button>
          <span aria-hidden="true">·</span>
          <button
            type="button"
            onClick={() => onNavigate('cronologia')}
            className="hover:text-[#181A1F] underline-offset-4 hover:underline"
          >
            {project.timeline.length} hitos cronológicos
          </button>
          <span aria-hidden="true">·</span>
          <button
            type="button"
            onClick={() => onNavigate('coherencia')}
            className={openAlertsCount > 0 ? 'text-[#B4232C] font-medium hover:underline underline-offset-4' : 'hover:text-[#181A1F]'}
          >
            {openAlertsCount} alertas de coherencia abiertas
          </button>
          {pendingProposalsCount > 0 && (
            <>
              <span aria-hidden="true">·</span>
              <span className="text-[#8C5B14] font-medium">
                {pendingProposalsCount} propuestas pendientes de revisión
              </span>
            </>
          )}
        </div>

        <div className="grid grid-cols-1 gap-5 pt-2 md:grid-cols-2">
          <div className="space-y-1.5">
            <label htmlFor="project-summary" className="block text-xs font-medium text-[#5A606B]">
              Resumen del proyecto
            </label>
            <textarea
              id="project-summary"
              rows={6}
              value={project.meta.summary}
              onChange={(e) => onUpdateMeta({ summary: e.target.value })}
              className="w-full rounded-lg border border-[#E2E2DC] bg-white p-3 text-sm leading-relaxed text-[#181A1F] focus:border-[#2548B5] focus:outline-none focus:ring-2 focus:ring-[#2548B5]/15"
            />
          </div>
          <div className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="project-focus" className="block text-xs font-medium text-[#5A606B]">
                Foco actual de escritura
              </label>
              <textarea
                id="project-focus"
                rows={3}
                value={project.meta.currentFocus}
                onChange={(e) => onUpdateMeta({ currentFocus: e.target.value })}
                className="w-full rounded-lg border border-[#E2E2DC] bg-white p-3 text-sm leading-relaxed text-[#181A1F] focus:border-[#2548B5] focus:outline-none focus:ring-2 focus:ring-[#2548B5]/15"
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="project-voice" className="block text-xs font-medium text-[#5A606B]">
                Intención y voz narrativa
              </label>
              <textarea
                id="project-voice"
                rows={3}
                value={project.meta.narrativeVoiceNotes}
                onChange={(e) => onUpdateMeta({ narrativeVoiceNotes: e.target.value })}
                className="w-full rounded-lg border border-[#E2E2DC] bg-white p-3 text-sm leading-relaxed text-[#181A1F] focus:border-[#2548B5] focus:outline-none focus:ring-2 focus:ring-[#2548B5]/15"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Writing Tasks Section */}
      <section aria-labelledby="tasks-heading" className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 id="tasks-heading" className="font-editorial text-xl font-semibold text-[#181A1F]">
              Tareas de escritura y worldbuilding
            </h2>
            <p className="text-xs text-[#5A606B]">
              Pasos pequeños con objetivo concreto vinculados a tus fichas, capítulos o cronología.
            </p>
          </div>
          <div className="flex items-center gap-1 rounded-lg bg-[#ECECE6] p-1" role="tablist" aria-label="Filtrar tareas por estado">
            {(['todas', 'pendiente', 'en_curso', 'completa'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={taskFilter === tab}
                onClick={() => setTaskFilter(tab)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap ${
                  taskFilter === tab
                    ? 'bg-white text-[#181A1F] shadow-xs'
                    : 'text-[#5A606B] hover:text-[#181A1F]'
                }`}
              >
                {tab === 'todas' ? 'Todas' : TASK_STATUS_LABEL[tab]}
              </button>
            ))}
          </div>
        </div>

        {/* New task form */}
        <form
          onSubmit={handleCreateTask}
          className="rounded-xl border border-[#E2E2DC] bg-white p-4 space-y-3"
        >
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="new-task-title" className="block text-xs font-medium text-[#5A606B] mb-1">
                Nueva tarea
              </label>
              <input
                id="new-task-title"
                type="text"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="Ej. Definir el clima de [el pueblo cerca del bosque]"
                className="w-full rounded-md border border-[#E2E2DC] px-3 py-2 text-sm focus:border-[#2548B5] focus:outline-none focus:ring-2 focus:ring-[#2548B5]/15"
              />
            </div>
            <div>
              <label htmlFor="new-task-objective" className="block text-xs font-medium text-[#5A606B] mb-1">
                Objetivo concreto
              </label>
              <input
                id="new-task-objective"
                type="text"
                value={newObjective}
                onChange={(e) => setNewObjective(e.target.value)}
                placeholder="Ej. Decidir si hay estaciones marcadas para la escena del camino"
                className="w-full rounded-md border border-[#E2E2DC] px-3 py-2 text-sm focus:border-[#2548B5] focus:outline-none focus:ring-2 focus:ring-[#2548B5]/15"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex flex-wrap items-center gap-2">
              <label htmlFor="task-link-select" className="sr-only">
                Vincular elemento a la tarea
              </label>
              <select
                id="task-link-select"
                value={selectedRefKey}
                onChange={(e) => setSelectedRefKey(e.target.value)}
                className="h-9 rounded-md border border-[#E2E2DC] bg-[#FAF9F7] px-2.5 text-xs text-[#181A1F]"
              >
                <option value="">Vincular personaje, lugar o capítulo…</option>
                {linkableCatalog.map((item) => (
                  <option key={`${item.section}::${item.id}`} value={`${item.section}::${item.id}`}>
                    {item.label} ({item.section})
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={handleAddDraftRef}
                className="h-9 rounded-md border border-[#E2E2DC] px-3 text-xs font-medium text-[#181A1F] hover:bg-[#F6F6F3]"
              >
                Añadir enlace
              </button>
              {draftRefs.length > 0 && (
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#2548B5]">
                  {draftRefs.map((ref) => (
                    <button
                      key={`${ref.section}-${ref.id}`}
                      type="button"
                      onClick={() =>
                        setDraftRefs(draftRefs.filter((r) => !(r.section === ref.section && r.id === ref.id)))
                      }
                      className="underline decoration-[#2548B5]/40 hover:text-[#B4232C]"
                      title="Quitar enlace"
                    >
                      {ref.label} ×
                    </button>
                  ))}
                </div>
              )}
            </div>

            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-md bg-[#2548B5] px-4 py-2 text-xs font-medium text-white hover:bg-[#1D3A94] whitespace-nowrap shrink-0"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              Añadir tarea
            </button>
          </div>
          {formError && (
            <p role="alert" className="text-xs text-[#B4232C]">
              {formError}
            </p>
          )}
        </form>

        {/* Task List */}
        {filteredTasks.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#D8D8D0] p-6 text-center text-sm text-[#5A606B]">
            No hay tareas en esta vista. Crea una tarea pequeña arriba para avanzar en el capítulo o ficha que prefieras.
          </div>
        ) : (
          <div className="divide-y divide-[#E2E2DC] rounded-xl border border-[#E2E2DC] bg-white">
            {filteredTasks.map((task) => (
              <div key={task.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="space-y-1.5 min-w-0">
                  <p
                    className={`text-sm font-medium ${
                      task.status === 'completa' ? 'line-through text-[#6B7280]' : 'text-[#181A1F]'
                    }`}
                  >
                    {task.title}
                  </p>
                  <p className="text-xs leading-relaxed text-[#5A606B]">{task.objective}</p>
                  {task.linkedRefs.length > 0 && (
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-1 text-xs">
                      {task.linkedRefs.map((ref) => (
                        <button
                          key={`${ref.section}-${ref.id}`}
                          type="button"
                          onClick={() => onNavigate(ref.section, ref.id)}
                          className="inline-flex items-center gap-0.5 text-[#2548B5] hover:underline underline-offset-4"
                        >
                          <span>{ref.label}</span>
                          <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <select
                    aria-label={`Estado de la tarea ${task.title}`}
                    value={task.status}
                    onChange={(e) => handleStatusChange(task.id, e.target.value as TaskStatus)}
                    className="h-9 rounded-md border border-[#E2E2DC] bg-[#FAF9F7] px-2.5 text-xs font-medium text-[#181A1F]"
                  >
                    <option value="pendiente">Pendiente</option>
                    <option value="en_curso">En curso</option>
                    <option value="completa">Completa</option>
                  </select>
                  <button
                    type="button"
                    aria-label={`Eliminar tarea ${task.title}`}
                    onClick={() => handleDeleteTask(task.id)}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-md text-[#6B7280] hover:bg-[#F6F6F3] hover:text-[#B4232C]"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Open Mysteries & Pending Canon Elements */}
      <section className="grid grid-cols-1 gap-8 border-t border-[#E2E2DC] pt-8 md:grid-cols-2">
        <div className="space-y-3">
          <h3 className="font-editorial text-lg font-semibold text-[#181A1F]">
            Elementos en conflicto o incógnita
          </h3>
          {unresolvedEntities.length === 0 ? (
            <p className="text-xs text-[#5A606B]">Sin elementos en conflicto o incógnita actualmente.</p>
          ) : (
            <ul className="divide-y divide-[#E2E2DC] border-t border-b border-[#E2E2DC]">
              {unresolvedEntities.map((entry) => (
                <li key={entry.id} className="py-2.5 flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <button
                      type="button"
                      onClick={() => onNavigate('archivo', entry.id)}
                      className="text-sm font-medium text-[#181A1F] hover:text-[#2548B5] text-left"
                    >
                      {entry.name}
                    </button>
                    <p className="text-xs text-[#5A606B] line-clamp-2 mt-0.5">{entry.summary}</p>
                  </div>
                  <CanonStatusText status={entry.status} className="pt-0.5" />
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="space-y-3">
          <h3 className="font-editorial text-lg font-semibold text-[#181A1F]">
            Preguntas abiertas en la historia
          </h3>
          {openQuestions.length === 0 ? (
            <p className="text-xs text-[#5A606B]">No hay preguntas abiertas registradas en los capítulos.</p>
          ) : (
            <ul className="divide-y divide-[#E2E2DC] border-t border-b border-[#E2E2DC]">
              {openQuestions.slice(0, 6).map((item) => (
                <li key={item.id} className="py-2.5 space-y-1">
                  <p className="text-sm text-[#181A1F]">{item.question}</p>
                  <button
                    type="button"
                    onClick={() => onNavigate('historia', item.partId)}
                    className="text-xs text-[#2548B5] hover:underline underline-offset-4"
                  >
                    Abrir en {item.partTitle}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
};
