import React, { useState } from 'react';
import {
  Check,
  Copy,
  Download,
  FileUp,
  History,
  RotateCcw,
  Sparkles,
  Upload,
} from 'lucide-react';
import { AIProposal, AtlasProjectState, ReferenceDocument } from '../types/atlas';
import {
  ExportScope,
  exportProjectToJSON,
  exportProjectToMarkdown,
  validateImportedProjectJSON,
} from '../utils/exporters';
import { createId } from '../utils/storage';

interface DataVaultViewProps {
  project: AtlasProjectState;
  onAddReference: (doc: ReferenceDocument) => void;
  onAddExtractedProposals: (proposals: AIProposal[]) => void;
  onImportFullProject: (next: AtlasProjectState) => void;
  onRestoreRevision: (revisionId: string) => void;
  onResetToSeed: () => void;
}

const SCOPE_LABELS: Record<ExportScope, string> = {
  completo: 'Proyecto completo',
  historia: 'Historia y manuscrito',
  archivo: 'Fichas del Archivo del mundo',
  cronologia: 'Cronología',
  glosario: 'Taller de nombres y glosario',
  mapas: 'Mapas esquemáticos y conexiones',
};

export const DataVaultView: React.FC<DataVaultViewProps> = ({
  project,
  onAddReference,
  onAddExtractedProposals,
  onImportFullProject,
  onRestoreRevision,
  onResetToSeed,
}) => {
  const [activeTab, setActiveTab] = useState<'importar' | 'exportar' | 'historial'>('importar');

  // Import text as immutable reference
  const [refTitle, setRefTitle] = useState('');
  const [refText, setRefText] = useState('');
  const [importMsg, setImportMsg] = useState('');
  const [importError, setImportError] = useState('');
  const [extractingId, setExtractingId] = useState<string | null>(null);
  const [extractStatus, setExtractStatus] = useState('');

  // Export state
  const [exportScope, setExportScope] = useState<ExportScope>('completo');
  const [exportFormat, setExportFormat] = useState<'markdown' | 'json'>('markdown');
  const [copied, setCopied] = useState(false);

  // Reset confirmation
  const [confirmReset, setConfirmReset] = useState(false);

  const exportOutput =
    exportFormat === 'markdown'
      ? exportProjectToMarkdown(project, exportScope)
      : exportProjectToJSON(project, exportScope);

  const handleSaveReference = (e: React.FormEvent) => {
    e.preventDefault();
    if (!refText.trim()) {
      setImportError('Pega o carga algún texto para guardarlo como material de referencia.');
      return;
    }
    setImportError('');
    const doc: ReferenceDocument = {
      id: createId('ref'),
      title: refTitle.trim() || `Texto de referencia ${project.references.length + 1}`,
      rawText: refText,
      importedAt: new Date().toISOString(),
      notes: 'Guardado sin modificaciones. Puedes extraer propuestas revisables sin alterar este documento.',
    };
    onAddReference(doc);
    setRefTitle('');
    setRefText('');
    setImportMsg('Documento guardado como material de referencia intacto.');
    window.setTimeout(() => setImportMsg(''), 3000);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    if (file.name.endsWith('.json')) {
      const check = validateImportedProjectJSON(text);
      if (check.ok) {
        onImportFullProject(check.project);
        setImportMsg(`Proyecto «${check.project.meta.title}» importado desde JSON.`);
        setImportError('');
      } else {
        setImportError(check.error);
      }
    } else {
      setRefTitle(file.name.replace(/\.(txt|md)$/i, ''));
      setRefText(text);
      setImportMsg(`Archivo «${file.name}» cargado en el cuadro de referencia. Pulsa guardar para conservarlo.`);
      setImportError('');
    }
    e.target.value = '';
  };

  const handleExtractProposals = async (doc: ReferenceDocument) => {
    setExtractingId(doc.id);
    setExtractStatus('');
    try {
      const resp = await fetch('/api/ai/extract', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ documentTitle: doc.title, rawText: doc.rawText }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        throw new Error(data.error || 'No se pudieron extraer propuestas del documento.');
      }
      const created: AIProposal[] = (data.proposals || []).map(
        (p: {
          kind?: AIProposal['kind'];
          title?: string;
          summary?: string;
          content?: string;
          targetCategory?: string;
        }) => ({
          id: createId('prop'),
          kind: p.kind || 'entry',
          title: p.title || '[Propuesta extraída]',
          summary: p.summary || '',
          content: p.content || '',
          targetCategory: p.targetCategory,
          resolution: 'pendiente',
          createdAt: new Date().toISOString(),
          source: 'extraccion',
        })
      );
      onAddExtractedProposals(created);
      setExtractStatus(
        `${created.length} propuestas revisables enviadas al panel auxiliar. El texto fuente permanece intacto.`
      );
    } catch (err: unknown) {
      setExtractStatus(
        err instanceof Error ? err.message : 'Error al extraer propuestas.'
      );
    } finally {
      setExtractingId(null);
    }
  };

  const handleDownload = () => {
    const ext = exportFormat === 'markdown' ? 'md' : 'json';
    const mime = exportFormat === 'markdown' ? 'text/markdown;charset=utf-8' : 'application/json;charset=utf-8';
    const blob = new Blob([exportOutput], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `atlas-${exportScope}.${ext}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(exportOutput);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard restriction
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6 pb-16">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E2E2DC] pb-4">
        <div>
          <h2 className="font-editorial text-2xl font-semibold text-[#181A1F]">
            Importar, exportar e historial
          </h2>
          <p className="text-xs text-[#5A606B]">
            Conserva textos fuente intactos, exporta en Markdown o JSON y recupera versiones anteriores cuando lo necesites.
          </p>
        </div>

        <div className="flex items-center gap-1 rounded-lg bg-[#ECECE6] p-1" role="tablist" aria-label="Herramientas de archivo y datos">
          {(
            [
              ['importar', 'Material e importación'],
              ['exportar', 'Exportar'],
              ['historial', `Historial (${project.history.length})`],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={activeTab === id}
              onClick={() => setActiveTab(id)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap ${
                activeTab === id ? 'bg-white text-[#181A1F] shadow-xs' : 'text-[#5A606B]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {activeTab === 'importar' && (
        <div className="space-y-6">
          {/* Upload or Paste */}
          <form
            onSubmit={handleSaveReference}
            className="rounded-xl border border-[#E2E2DC] bg-white p-5 space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-[#181A1F]">
                Guardar texto como material de referencia (sin modificar)
              </h3>
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[#E2E2DC] bg-[#FAF9F7] px-3 py-1.5 text-xs font-medium text-[#181A1F] hover:bg-[#F0F0EC]">
                <FileUp className="h-3.5 w-3.5" aria-hidden="true" />
                Cargar archivo (.txt, .md o .json)
                <input
                  type="file"
                  accept=".txt,.md,.json,text/plain,application/json"
                  onChange={handleFileUpload}
                  className="sr-only"
                />
              </label>
            </div>

            <div>
              <label htmlFor="ref-title" className="block text-xs font-medium text-[#5A606B] mb-1">
                Título del material fuente
              </label>
              <input
                id="ref-title"
                type="text"
                value={refTitle}
                onChange={(e) => setRefTitle(e.target.value)}
                placeholder="Ej. Notas antiguas del prólogo, lluvia de ideas…"
                className="w-full rounded-md border border-[#E2E2DC] px-3 py-2 text-sm focus:border-[#2548B5] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="ref-text" className="block text-xs font-medium text-[#5A606B] mb-1">
                Texto original
              </label>
              <textarea
                id="ref-text"
                rows={6}
                value={refText}
                onChange={(e) => setRefText(e.target.value)}
                placeholder="Pega aquí un borrador o notas previas. Se guardará intacto y separado de los datos extraídos…"
                className="w-full rounded-md border border-[#E2E2DC] p-3 text-sm leading-relaxed focus:border-[#2548B5] focus:outline-none"
              />
            </div>

            {importError && (
              <p role="alert" className="text-xs text-[#B4232C]">
                {importError}
              </p>
            )}
            {importMsg && (
              <p role="status" className="text-xs text-[#1F6A45]">
                {importMsg}
              </p>
            )}

            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-md bg-[#2548B5] px-4 py-2 text-xs font-medium text-white hover:bg-[#1D3A94]"
            >
              <Upload className="h-3.5 w-3.5" aria-hidden="true" />
              Guardar referencia intacta
            </button>
          </form>

          {/* Reference Document Vault */}
          <div className="space-y-3">
            <h3 className="font-editorial text-lg font-semibold text-[#181A1F]">
              Textos de referencia guardados ({project.references.length})
            </h3>
            {extractStatus && (
              <p role="status" className="text-xs font-medium text-[#2548B5]">
                {extractStatus}
              </p>
            )}
            <div className="space-y-4">
              {project.references.map((doc) => (
                <article
                  key={doc.id}
                  className="rounded-xl border border-[#E2E2DC] bg-white p-5 space-y-3"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h4 className="text-sm font-semibold text-[#181A1F]">{doc.title}</h4>
                      <p className="text-xs text-[#5A606B]">
                        Conservado sin modificar · {doc.rawText.length} caracteres
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={extractingId === doc.id}
                      onClick={() => handleExtractProposals(doc)}
                      className="inline-flex items-center gap-1.5 rounded-md border border-[#2548B5]/35 bg-[#F0F2F9] px-3 py-1.5 text-xs font-medium text-[#2548B5] hover:bg-[#E4E8F5] disabled:opacity-60 whitespace-nowrap"
                    >
                      <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                      {extractingId === doc.id
                        ? 'Extrayendo propuestas…'
                        : 'Extraer fichas como propuestas'}
                    </button>
                  </div>
                  <pre className="max-h-56 overflow-y-auto whitespace-pre-wrap rounded-lg border border-[#F1F1EC] bg-[#FAF9F7] p-3 font-sans text-xs leading-relaxed text-[#4B505A]">
                    {doc.rawText}
                  </pre>
                </article>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'exportar' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-end justify-between gap-4 rounded-xl border border-[#E2E2DC] bg-white p-5">
            <div className="flex flex-wrap items-end gap-4">
              <div>
                <label htmlFor="export-scope" className="block text-xs font-medium text-[#5A606B] mb-1">
                  Qué exportar
                </label>
                <select
                  id="export-scope"
                  value={exportScope}
                  onChange={(e) => setExportScope(e.target.value as ExportScope)}
                  className="h-9 rounded-md border border-[#E2E2DC] bg-white px-3 text-xs font-medium text-[#181A1F]"
                >
                  {(Object.keys(SCOPE_LABELS) as ExportScope[]).map((s) => (
                    <option key={s} value={s}>
                      {SCOPE_LABELS[s]}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <span className="block text-xs font-medium text-[#5A606B] mb-1">Formato</span>
                <div className="flex items-center gap-1 rounded-lg bg-[#ECECE6] p-1">
                  <button
                    type="button"
                    onClick={() => setExportFormat('markdown')}
                    className={`rounded-md px-3 py-1 text-xs font-medium ${
                      exportFormat === 'markdown' ? 'bg-white text-[#181A1F] shadow-xs' : 'text-[#5A606B]'
                    }`}
                  >
                    Markdown (.md)
                  </button>
                  <button
                    type="button"
                    onClick={() => setExportFormat('json')}
                    className={`rounded-md px-3 py-1 text-xs font-medium ${
                      exportFormat === 'json' ? 'bg-white text-[#181A1F] shadow-xs' : 'text-[#5A606B]'
                    }`}
                  >
                    JSON (.json)
                  </button>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 rounded-md border border-[#E2E2DC] bg-white px-3.5 py-2 text-xs font-medium text-[#181A1F] hover:bg-[#FAF9F7]"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-[#1F6A45]" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? 'Copiado' : 'Copiar'}
              </button>
              <button
                type="button"
                onClick={handleDownload}
                className="inline-flex items-center gap-1.5 rounded-md bg-[#2548B5] px-4 py-2 text-xs font-medium text-white hover:bg-[#1D3A94]"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                Descargar archivo
              </button>
            </div>
          </div>

          <div className="rounded-xl border border-[#E2E2DC] bg-white p-4 space-y-2">
            <div className="flex items-center justify-between text-xs text-[#5A606B]">
              <span>Vista previa ({SCOPE_LABELS[exportScope]})</span>
              <span className="font-mono tabular-nums">{exportOutput.length} caracteres</span>
            </div>
            <pre className="max-h-[420px] overflow-auto rounded-lg border border-[#F1F1EC] bg-[#FAF9F7] p-4 font-mono text-xs leading-relaxed text-[#181A1F]">
              {exportOutput}
            </pre>
          </div>
        </div>
      )}

      {activeTab === 'historial' && (
        <div className="space-y-6">
          <div className="divide-y divide-[#E2E2DC] rounded-xl border border-[#E2E2DC] bg-white">
            {project.history.map((rev) => (
              <div key={rev.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
                <div className="space-y-0.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#5A606B] tabular-nums">
                    <History className="h-3.5 w-3.5" aria-hidden="true" />
                    <span className="font-mono">
                      {new Date(rev.timestamp).toLocaleString('es-ES', {
                        dateStyle: 'short',
                        timeStyle: 'short',
                      })}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="capitalize">{rev.section}</span>
                  </div>
                  <p className="text-sm font-medium text-[#181A1F]">{rev.itemTitle}</p>
                  <p className="text-xs text-[#5A606B]">{rev.summary}</p>
                </div>

                {rev.previousState !== null && rev.previousState !== undefined && (
                  <button
                    type="button"
                    onClick={() => onRestoreRevision(rev.id)}
                    className="inline-flex items-center gap-1.5 rounded-md border border-[#E2E2DC] bg-[#FAF9F7] px-3 py-1.5 text-xs font-medium text-[#181A1F] hover:bg-[#EFEFE9] whitespace-nowrap"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    Restaurar versión anterior
                  </button>
                )}
              </div>
            ))}
          </div>

          <div className="rounded-xl border border-[#E2E2DC] bg-white p-5 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h3 className="text-sm font-semibold text-[#181A1F]">
                Restablecer al material inicial del proyecto
              </h3>
              <p className="text-xs text-[#5A606B]">
                Vuelve a cargar los datos iniciales de ejemplo en este navegador. Exporta primero en JSON si quieres conservar tus cambios.
              </p>
            </div>
            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="rounded-md border border-[#B4232C]/35 px-3.5 py-2 text-xs font-medium text-[#B4232C] hover:bg-[#FDF7F7]"
              >
                Restablecer datos iniciales
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onResetToSeed();
                    setConfirmReset(false);
                  }}
                  className="rounded-md bg-[#B4232C] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#911C23]"
                >
                  Confirmar restablecimiento
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="rounded-md border border-[#E2E2DC] px-3 py-2 text-xs font-medium text-[#5A606B]"
                >
                  Cancelar
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
