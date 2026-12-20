import React, { useState } from 'react';
import { ArrowUpRight, Plus, ShieldAlert } from 'lucide-react';
import {
  AlertResolution,
  AtlasProjectState,
  CoherenceAlert,
  CoherenceAlertKind,
  SectionId,
} from '../types/atlas';
import { createId } from '../utils/storage';

interface CoherenceViewProps {
  project: AtlasProjectState;
  alerts: CoherenceAlert[];
  onSetAlertOverride: (alertId: string, resolution: AlertResolution, userNote: string) => void;
  onAddManualAlert: (alert: CoherenceAlert) => void;
  onNavigate: (section: SectionId, targetId?: string) => void;
}

const KIND_LABELS: Record<CoherenceAlertKind, string> = {
  pasado_conflictivo: 'Versiones en conflicto',
  viaje_inconsistente: 'Distancia y viaje',
  conocimiento_anticipado: 'Conocimiento de personaje',
  fecha_incompatible: 'Cronología y causalidad',
  regla_contradictoria: 'Reglas del mundo / tono',
  nombres_multiples: 'Nombres duplicados o múltiples',
  revision_manual: 'Revisión editorial',
};

const RESOLUTION_LABELS: Record<AlertResolution, string> = {
  abierta: 'Abierta',
  pendiente: 'Dejar pendiente',
  confirmada: 'Confirmada (a resolver)',
  descartada: 'Descartada',
};

export const CoherenceView: React.FC<CoherenceViewProps> = ({
  project,
  alerts,
  onSetAlertOverride,
  onAddManualAlert,
  onNavigate,
}) => {
  const [filter, setFilter] = useState<'activas' | 'todas' | 'descartada'>('activas');
  const [showNewForm, setShowNewForm] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newKind, setNewKind] = useState<CoherenceAlertKind>('revision_manual');
  const [newRefId, setNewRefId] = useState('');

  const visibleAlerts = alerts.filter((a) => {
    if (filter === 'activas') return a.resolution !== 'descartada';
    if (filter === 'descartada') return a.resolution === 'descartada';
    return true;
  });

  const handleCreateManual = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newDesc.trim()) return;
    const refEntry = project.entries.find((ent) => ent.id === newRefId);
    const alert: CoherenceAlert = {
      id: createId('alert'),
      kind: newKind,
      title: newTitle.trim(),
      description: newDesc.trim(),
      involvedRefs: refEntry
        ? [{ section: 'archivo', id: refEntry.id, label: refEntry.name }]
        : [],
      resolution: 'abierta',
      userNote: '',
      autoDetected: false,
    };
    onAddManualAlert(alert);
    setNewTitle('');
    setNewDesc('');
    setNewRefId('');
    setShowNewForm(false);
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6 pb-16">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E2E2DC] pb-4">
        <div>
          <h2 className="font-editorial text-2xl font-semibold text-[#181A1F]">
            Revisión de coherencia
          </h2>
          <p className="text-xs text-[#5A606B]">
            Compara fechas, conocimientos, rutas, nombres y estados en conflicto. Ninguna alerta cambia tus datos automáticamente.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 rounded-lg bg-[#ECECE6] p-1" role="tablist" aria-label="Filtrar alertas de coherencia">
            {(['activas', 'todas', 'descartada'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={filter === tab}
                onClick={() => setFilter(tab)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap ${
                  filter === tab ? 'bg-white text-[#181A1F] shadow-xs' : 'text-[#5A606B]'
                }`}
              >
                {tab === 'activas' ? 'Activas' : tab === 'todas' ? 'Todas' : 'Descartadas'}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setShowNewForm(!showNewForm)}
            className="inline-flex items-center gap-1.5 rounded-md bg-[#2548B5] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#1D3A94] whitespace-nowrap"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            Registrar duda
          </button>
        </div>
      </div>

      {showNewForm && (
        <form
          onSubmit={handleCreateManual}
          className="rounded-xl border border-[#E2E2DC] bg-white p-4 space-y-3"
        >
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="alert-title" className="block text-xs font-medium text-[#5A606B] mb-1">
                Posible conflicto o dependencia
              </label>
              <input
                id="alert-title"
                type="text"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="Ej. Edad de Jack al convertirse en general"
                className="w-full rounded border border-[#E2E2DC] px-2.5 py-1.5 text-sm"
              />
            </div>
            <div>
              <label htmlFor="alert-kind" className="block text-xs font-medium text-[#5A606B] mb-1">
                Tipo de revisión
              </label>
              <select
                id="alert-kind"
                value={newKind}
                onChange={(e) => setNewKind(e.target.value as CoherenceAlertKind)}
                className="h-9 w-full rounded border border-[#E2E2DC] bg-white px-2 text-xs"
              >
                {(Object.keys(KIND_LABELS) as CoherenceAlertKind[]).map((k) => (
                  <option key={k} value={k}>
                    {KIND_LABELS[k]}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label htmlFor="alert-desc" className="block text-xs font-medium text-[#5A606B] mb-1">
              Por qué podrían entrar en conflicto
            </label>
            <textarea
              id="alert-desc"
              rows={2}
              value={newDesc}
              onChange={(e) => setNewDesc(e.target.value)}
              className="w-full rounded border border-[#E2E2DC] p-2 text-xs"
            />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <select
              aria-label="Vincular ficha implicada"
              value={newRefId}
              onChange={(e) => setNewRefId(e.target.value)}
              className="h-8 rounded border border-[#E2E2DC] bg-[#FAF9F7] px-2 text-xs"
            >
              <option value="">Vincular ficha opcional…</option>
              {project.entries.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.name}
                </option>
              ))}
            </select>
            <button
              type="submit"
              className="rounded-md bg-[#2548B5] px-4 py-1.5 text-xs font-medium text-white hover:bg-[#1D3A94]"
            >
              Guardar alerta
            </button>
          </div>
        </form>
      )}

      {visibleAlerts.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#D8D8D0] bg-white p-10 text-center space-y-2">
          <ShieldAlert className="mx-auto h-6 w-6 text-[#6B7280]" aria-hidden="true" />
          <p className="text-sm font-medium text-[#181A1F]">No hay alertas en esta vista</p>
          <p className="text-xs text-[#5A606B]">
            El verificador sigue vigilando fechas invertidas, rutas inconsistentes, nombres repetidos y fichas en conflicto.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {visibleAlerts.map((alert) => (
            <article
              key={alert.id}
              className="rounded-xl border border-[#E2E2DC] bg-white p-5 space-y-3"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-x-2 text-xs text-[#5A606B]">
                    <span className="font-medium text-[#B4232C]">{KIND_LABELS[alert.kind]}</span>
                    <span aria-hidden="true">·</span>
                    <span>{alert.autoDetected ? 'Detectado automáticamente' : 'Anotado por ti'}</span>
                    <span aria-hidden="true">·</span>
                    <span>{RESOLUTION_LABELS[alert.resolution]}</span>
                  </div>
                  <h3 className="text-base font-semibold text-[#181A1F]">{alert.title}</h3>
                </div>

                <select
                  aria-label={`Decisión para ${alert.title}`}
                  value={alert.resolution}
                  onChange={(e) =>
                    onSetAlertOverride(
                      alert.id,
                      e.target.value as AlertResolution,
                      alert.userNote
                    )
                  }
                  className="h-9 rounded-md border border-[#E2E2DC] bg-[#FAF9F7] px-2.5 text-xs font-medium text-[#181A1F]"
                >
                  <option value="abierta">Abierta</option>
                  <option value="confirmada">Confirmar alerta</option>
                  <option value="pendiente">Dejar pendiente</option>
                  <option value="descartada">Descartar</option>
                </select>
              </div>

              <p className="text-sm leading-relaxed text-[#4B505A]">{alert.description}</p>

              {/* Involved records with direct jump buttons */}
              {alert.involvedRefs.length > 0 && (
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pt-1 text-xs">
                  <span className="font-medium text-[#5A606B]">Datos implicados:</span>
                  {alert.involvedRefs.map((ref, idx) => (
                    <button
                      key={`${ref.section}-${ref.id}-${idx}`}
                      type="button"
                      onClick={() => onNavigate(ref.section, ref.id)}
                      className="inline-flex items-center gap-1 font-medium text-[#2548B5] hover:underline underline-offset-4"
                    >
                      <span>Abrir {ref.label}</span>
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  ))}
                </div>
              )}

              {/* Author note */}
              <div className="border-t border-[#F1F1EC] pt-3">
                <label htmlFor={`note-${alert.id}`} className="block text-[11px] font-medium text-[#5A606B] mb-1">
                  Tu nota de decisión (opcional)
                </label>
                <input
                  id={`note-${alert.id}`}
                  type="text"
                  value={alert.userNote}
                  onChange={(e) => onSetAlertOverride(alert.id, alert.resolution, e.target.value)}
                  placeholder="Anota cómo piensas resolverlo o por qué decides mantenerlo así…"
                  className="w-full rounded border border-[#E2E2DC] px-2.5 py-1.5 text-xs text-[#181A1F] focus:border-[#2548B5] focus:outline-none"
                />
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};
