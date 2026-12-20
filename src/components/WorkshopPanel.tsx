import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Check,
  Clock,
  Edit3,
  History,
  Maximize2,
  Minimize2,
  RefreshCw,
  RotateCcw,
  Send,
  SlidersHorizontal,
  Sparkles,
  Square,
  X,
} from 'lucide-react';
import {
  AIProposal,
  AtlasProjectState,
  ChatMessage,
  SectionId,
  WorkshopMode,
} from '../types/atlas';
import { buildProjectContextSummary } from '../utils/coherence';
import { createId } from '../utils/storage';
import {
  AIEngineConfig,
  AIProviderId,
  GEMINI_SPEED_META,
  GeminiSpeedPreset,
  ProbeResult,
  loadAIEngineConfig,
  probeLocalLlmServer,
  saveAIEngineConfig,
  streamWorkshopReply,
} from '../utils/aiWorkshopClient';
import { EditorialMarkdown } from './EditorialMarkdown';

interface WorkshopPanelProps {
  project: AtlasProjectState;
  activeTab: 'taller' | 'contexto';
  onTabChange: (tab: 'taller' | 'contexto') => void;
  expanded?: boolean;
  onToggleExpand?: () => void;
  prefilledPrompt?: string;
  onClearPrefilledPrompt?: () => void;
  onAppendChatAndProposals: (messages: ChatMessage[], newProposals: AIProposal[]) => void;
  onClearChat: () => void;
  onAcceptProposal: (
    proposalId: string,
    edited?: Partial<Pick<AIProposal, 'title' | 'summary' | 'content'>>
  ) => void;
  onUpdateProposalResolution: (proposalId: string, resolution: AIProposal['resolution']) => void;
  onRestoreRevision: (revisionId: string) => void;
  onNavigate: (section: SectionId, targetId?: string) => void;
  onCloseMobile?: () => void;
}

const MODE_META: Record<
  WorkshopMode,
  { label: string; hint: string; starters: string[] }
> = {
  explorar: {
    label: 'Explorar una idea',
    hint: 'Desdobla posibilidades y consecuencias sin cerrar decisiones por ti.',
    starters: [
      'Explora cómo podrían relacionarse [el planeta descubierto] y [el mundo fantástico].',
      '¿Qué consecuencias tendría que Jack no recuerde nada de su origen al inicio?',
    ],
  },
  personaje: {
    label: 'Desarrollar un personaje',
    hint: 'Trabaja identidad, contradicciones y vínculos paso a paso.',
    starters: [
      'Ayúdame a conciliar el pasado de Lucian como guerrero viajero y monje exiliado.',
      'Explora cómo cambia la voz emocional de Jack tras perder a su escuadrón.',
    ],
  },
  lugar_cultura: {
    label: 'Trabajar lugar o cultura',
    hint: 'Define atmósferas, costumbres o tensiones internas sin clichés.',
    starters: [
      'Propón aspectos culturales iniciales para [el pueblo cerca del bosque].',
      'Explora qué podría representar [la torre blanca del horizonte] para los locales.',
    ],
  },
  cronologia: {
    label: 'Ordenar la cronología',
    hint: 'Revisa secuencias, causas, intervalos y posibles desajustes.',
    starters: [
      'Revisa la secuencia entre la crisis de recursos, la infancia de Jack y la invasión.',
      '¿Qué intervalos temporales conviene dejar abiertos por ahora?',
    ],
  },
  nombres: {
    label: 'Proponer nombres',
    hint: 'Sugiere opciones por tono y sonoridad sin confirmarlas nunca.',
    starters: [
      'Propón 4 opciones de nombre para [el mundo fantástico] explicando su tono.',
      'Sugiere cómo llamarían los habitantes locales a [las criaturas hombre-árbol].',
    ],
  },
  coherencia: {
    label: 'Revisar coherencia',
    hint: 'Detecta contradicciones entre canon, fechas o conocimientos sin editar nada.',
    starters: [
      'Revisa las tensiones actuales entre la crisis terrestre y el nivel militar del prólogo.',
      'Señala qué sabe Jack frente a lo que sabe quien lee en los primeros capítulos.',
    ],
  },
  fragmento: {
    label: 'Escribir o editar fragmento',
    hint: 'Entrega borradores breves como propuesta respetando tu voz narrativa.',
    starters: [
      'Propón una apertura breve del Capítulo I en primera persona desde la voz de Jack.',
      'Sugiere una reescritura emotiva del momento de [la flor roja] sin cambiar los hechos.',
    ],
  },
  resumir: {
    label: 'Resumir información existente',
    hint: 'Sintetiza solo lo registrado separando estados de canon e incógnitas.',
    starters: [
      'Resume qué tenemos como PROVISIONAL frente a INCÓGNITA en el archivo actual.',
      'Haz un mapa breve de relaciones alrededor de Jack y Lucian.',
    ],
  },
};

const PROPOSAL_KIND_META: Record<
  AIProposal['kind'],
  { label: string; destinationSection: SectionId; destinationLabel: string }
> = {
  entry: {
    label: 'Propuesta de ficha',
    destinationSection: 'archivo',
    destinationLabel: 'Archivo del mundo',
  },
  name: {
    label: 'Propuesta de nombre',
    destinationSection: 'nombres',
    destinationLabel: 'Taller de nombres',
  },
  event: {
    label: 'Propuesta de hito',
    destinationSection: 'cronologia',
    destinationLabel: 'Cronología',
  },
  chapter_draft: {
    label: 'Propuesta de borrador',
    destinationSection: 'historia',
    destinationLabel: 'Historia',
  },
  task: {
    label: 'Propuesta de tarea',
    destinationSection: 'proyecto',
    destinationLabel: 'Proyecto',
  },
  note: {
    label: 'Nota de propuesta',
    destinationSection: 'archivo',
    destinationLabel: 'Archivo del mundo',
  },
};

function formatMessageTime(iso: string): string {
  try {
    return new Date(iso).toLocaleTimeString('es-ES', {
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
}

export const WorkshopPanel: React.FC<WorkshopPanelProps> = ({
  project,
  activeTab,
  onTabChange,
  expanded = false,
  onToggleExpand,
  prefilledPrompt,
  onClearPrefilledPrompt,
  onAppendChatAndProposals,
  onClearChat,
  onAcceptProposal,
  onUpdateProposalResolution,
  onRestoreRevision,
  onNavigate,
  onCloseMobile,
}) => {
  const [mode, setMode] = useState<WorkshopMode>('explorar');
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [streamingText, setStreamingText] = useState('');
  const [receivingProposals, setReceivingProposals] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [editingProposalId, setEditingProposalId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState({ title: '', summary: '', content: '' });
  const [showStarters, setShowStarters] = useState(false);

  const [engineConfig, setEngineConfig] = useState<AIEngineConfig>(() => loadAIEngineConfig());
  const [showEngineSettings, setShowEngineSettings] = useState(false);
  const [probing, setProbing] = useState(false);
  const [probeResult, setProbeResult] = useState<ProbeResult | null>(null);

  const chatContainerRef = useRef<HTMLDivElement | null>(null);
  const prevMsgCountRef = useRef<number>(project.chatMessages.length);
  const abortControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    if (prefilledPrompt) {
      setInput(prefilledPrompt);
      if (prefilledPrompt.toLowerCase().includes('nombre')) {
        setMode('nombres');
      }
      onClearPrefilledPrompt?.();
    }
  }, [prefilledPrompt]);

  useEffect(() => {
    if (project.chatMessages.length > prevMsgCountRef.current && chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
    prevMsgCountRef.current = project.chatMessages.length;
  }, [project.chatMessages.length]);

  useEffect(() => {
    if (loading && streamingText && chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [loading, streamingText]);

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  const updateEngineConfig = (patch: Partial<AIEngineConfig>) => {
    setEngineConfig((prev) => {
      const next = { ...prev, ...patch };
      saveAIEngineConfig(next);
      return next;
    });
  };

  const handleProbeLocal = async (providerOverride?: 'lmstudio' | 'ollama') => {
    const targetProvider =
      providerOverride ?? (engineConfig.provider === 'ollama' ? 'ollama' : 'lmstudio');
    const targetUrl =
      targetProvider === 'lmstudio' ? engineConfig.lmStudioUrl : engineConfig.ollamaUrl;
    setProbing(true);
    setProbeResult(null);
    const result = await probeLocalLlmServer(targetProvider, targetUrl);
    setProbeResult(result);
    if (result.ok && result.models.length > 0) {
      if (targetProvider === 'lmstudio' && !engineConfig.lmStudioModel) {
        updateEngineConfig({ lmStudioModel: result.models[0] });
      } else if (targetProvider === 'ollama' && !result.models.includes(engineConfig.ollamaModel)) {
        updateEngineConfig({ ollamaModel: result.models[0] });
      }
    }
    setProbing(false);
  };

  const engineSummaryLabel =
    engineConfig.provider === 'gemini'
      ? `Gemini · ${GEMINI_SPEED_META[engineConfig.geminiSpeed].shortLabel}`
      : engineConfig.provider === 'lmstudio'
      ? `LM Studio${engineConfig.lmStudioModel ? ` · ${engineConfig.lmStudioModel}` : ' · Local'}`
      : `Ollama${engineConfig.ollamaModel ? ` · ${engineConfig.ollamaModel}` : ' · Local'}`;

  const pendingProposals = project.proposals.filter((p) => p.resolution === 'pendiente');
  const currentModeInfo = MODE_META[mode];

  const handleStopGeneration = () => {
    abortControllerRef.current?.abort();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userText = input.trim();
    const userMsg: ChatMessage = {
      id: createId('msg'),
      role: 'user',
      mode,
      text: userText,
      createdAt: new Date().toISOString(),
    };

    const controller = new AbortController();
    abortControllerRef.current = controller;

    setInput('');
    setErrorMsg('');
    setStreamingText('');
    setReceivingProposals(false);
    setLoading(true);
    setShowStarters(false);
    setShowEngineSettings(false);
    onAppendChatAndProposals([userMsg], []);

    let latestVisibleReply = '';

    try {
      const context = buildProjectContextSummary(project, mode);
      const historyPayload = [...project.chatMessages, userMsg].slice(-6).map((m) => ({
        role: m.role,
        text: m.text,
      }));

      const result = await streamWorkshopReply({
        config: engineConfig,
        mode,
        message: userText,
        history: historyPayload,
        projectContext: context,
        signal: controller.signal,
        onTextUpdate: (visibleReply, inProposals) => {
          latestVisibleReply = visibleReply;
          setStreamingText(visibleReply);
          setReceivingProposals(inProposals);
        },
      });

      const createdProposals: AIProposal[] = (result.proposals || []).map((p) => ({
        id: createId('prop'),
        kind: p.kind || 'note',
        title: p.title || 'Propuesta sin título',
        summary: p.summary || '',
        content: p.content || '',
        targetCategory: p.targetCategory,
        metadata: p.metadata,
        resolution: 'pendiente',
        createdAt: new Date().toISOString(),
        source: 'ia',
      }));

      const assistantMsg: ChatMessage = {
        id: createId('msg'),
        role: 'assistant',
        mode,
        text: result.reply || 'Sin respuesta textual.',
        proposalIds: createdProposals.map((p) => p.id),
        createdAt: new Date().toISOString(),
      };

      onAppendChatAndProposals([assistantMsg], createdProposals);
    } catch (err: unknown) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        if (latestVisibleReply.trim()) {
          const partialMsg: ChatMessage = {
            id: createId('msg'),
            role: 'assistant',
            mode,
            text: `${latestVisibleReply.trim()}\n\n*(Respuesta detenida por la autora)*`,
            createdAt: new Date().toISOString(),
          };
          onAppendChatAndProposals([partialMsg], []);
        }
      } else {
        setErrorMsg(
          err instanceof Error ? err.message : 'Error de conexión con el Taller con IA.'
        );
      }
    } finally {
      abortControllerRef.current = null;
      setLoading(false);
      setStreamingText('');
      setReceivingProposals(false);
    }
  };

  const renderProposalCard = (prop: AIProposal) => {
    const isEditing = editingProposalId === prop.id;
    const kindInfo = PROPOSAL_KIND_META[prop.kind];
    const metaDetails = [
      prop.targetCategory ? `Categoría: ${prop.targetCategory}` : '',
      prop.metadata?.pronunciation ? `Pronunciación: /${prop.metadata.pronunciation}/` : '',
      prop.metadata?.originCulture ? `Origen: ${prop.metadata.originCulture}` : '',
      prop.metadata?.dateLabel ? `Fecha: ${prop.metadata.dateLabel}` : '',
      prop.metadata?.targetPartTitle ? `Parte: ${prop.metadata.targetPartTitle}` : '',
    ].filter(Boolean);

    return (
      <article
        key={prop.id}
        className="rounded-xl border border-[#D8DCEB] bg-white p-4 space-y-3"
      >
        {/* Unboxed editorial metadata line */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F1F1EC] pb-2 text-xs">
          <span className="font-medium text-[#8C5B14]">
            {kindInfo.label} · Propuesta
          </span>
          {prop.resolution === 'pendiente' ? (
            <span className="text-[#5A606B]">Pendiente de tu decisión</span>
          ) : prop.resolution === 'aceptada' ? (
            <button
              type="button"
              onClick={() => onNavigate(kindInfo.destinationSection)}
              className="inline-flex items-center gap-1 font-medium text-[#1F6A45] hover:underline"
            >
              <span>Guardada en {kindInfo.destinationLabel}</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          ) : (
            <span className="text-[#6B7280]">Descartada</span>
          )}
        </div>

        {isEditing ? (
          <div className="space-y-2.5">
            <div>
              <label htmlFor={`edit-prop-title-${prop.id}`} className="block text-[11px] font-medium text-[#5A606B] mb-1">
                Título
              </label>
              <input
                id={`edit-prop-title-${prop.id}`}
                type="text"
                value={editDraft.title}
                onChange={(e) => setEditDraft({ ...editDraft, title: e.target.value })}
                className="w-full rounded-md border border-[#E2E2DC] bg-white px-2.5 py-1.5 text-sm font-medium focus:border-[#2548B5] focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor={`edit-prop-summary-${prop.id}`} className="block text-[11px] font-medium text-[#5A606B] mb-1">
                Resumen
              </label>
              <input
                id={`edit-prop-summary-${prop.id}`}
                type="text"
                value={editDraft.summary}
                onChange={(e) => setEditDraft({ ...editDraft, summary: e.target.value })}
                className="w-full rounded-md border border-[#E2E2DC] bg-white px-2.5 py-1.5 text-xs focus:border-[#2548B5] focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor={`edit-prop-content-${prop.id}`} className="block text-[11px] font-medium text-[#5A606B] mb-1">
                Contenido / notas
              </label>
              <textarea
                id={`edit-prop-content-${prop.id}`}
                rows={4}
                value={editDraft.content}
                onChange={(e) => setEditDraft({ ...editDraft, content: e.target.value })}
                className="w-full rounded-md border border-[#E2E2DC] bg-white p-2.5 text-xs leading-relaxed focus:border-[#2548B5] focus:outline-none"
              />
            </div>
            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  onAcceptProposal(prop.id, editDraft);
                  setEditingProposalId(null);
                }}
                className="rounded-md bg-[#2548B5] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#1D3A94]"
              >
                Guardar y aceptar
              </button>
              <button
                type="button"
                onClick={() => setEditingProposalId(null)}
                className="rounded-md border border-[#E2E2DC] bg-white px-3 py-1.5 text-xs text-[#5A606B] hover:text-[#181A1F]"
              >
                Cancelar
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="space-y-1.5">
              <h4 className="font-editorial text-[15px] font-semibold text-[#181A1F]">
                {prop.title}
              </h4>
              {metaDetails.length > 0 && (
                <p className="text-[11px] text-[#5A606B]">
                  {metaDetails.join(' · ')}
                </p>
              )}
              {prop.summary && (
                <p className="text-[13px] leading-relaxed text-[#3A3F49]">{prop.summary}</p>
              )}
            </div>

            {prop.content && (
              <div className="rounded-lg bg-[#FAF9F7] border border-[#EFEFE9] p-3">
                <EditorialMarkdown content={prop.content} compact />
              </div>
            )}

            {prop.resolution === 'pendiente' && (
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => onAcceptProposal(prop.id)}
                  className="inline-flex items-center gap-1.5 rounded-md bg-[#2548B5] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#1D3A94]"
                >
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  Aceptar
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEditingProposalId(prop.id);
                    setEditDraft({
                      title: prop.title,
                      summary: prop.summary,
                      content: prop.content,
                    });
                  }}
                  className="inline-flex items-center gap-1.5 rounded-md border border-[#D4D4CC] bg-white px-3 py-1.5 text-xs font-medium text-[#181A1F] hover:bg-[#F6F6F3]"
                >
                  <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                  Editar
                </button>
                <button
                  type="button"
                  onClick={() => onUpdateProposalResolution(prop.id, 'descartada')}
                  className="rounded-md border border-[#E2E2DC] bg-white px-3 py-1.5 text-xs font-medium text-[#5A606B] hover:text-[#B4232C]"
                >
                  Descartar
                </button>
                <button
                  type="button"
                  onClick={() => onTabChange('contexto')}
                  className="inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-medium text-[#5A606B] hover:text-[#181A1F]"
                >
                  <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                  Dejar pendiente
                </button>
              </div>
            )}
          </>
        )}
      </article>
    );
  };

  return (
    <div className="flex h-full flex-col bg-[#F9F9F6] border-l border-[#E2E2DC]">
      {/* Header Bar */}
      <div className="flex items-center justify-between gap-2 border-b border-[#E2E2DC] bg-white px-4 py-3">
        <div
          className="flex items-center gap-1 rounded-lg bg-[#ECECE6] p-1"
          role="tablist"
          aria-label="Panel auxiliar"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'taller'}
            onClick={() => onTabChange('taller')}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap ${
              activeTab === 'taller' ? 'bg-white text-[#181A1F] shadow-xs' : 'text-[#5A606B]'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5 text-[#2548B5]" aria-hidden="true" />
            Taller IA
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'contexto'}
            onClick={() => onTabChange('contexto')}
            className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap tabular-nums ${
              activeTab === 'contexto' ? 'bg-white text-[#181A1F] shadow-xs' : 'text-[#5A606B]'
            }`}
          >
            Propuestas ({pendingProposals.length})
          </button>
        </div>

        <div className="flex items-center gap-1">
          {activeTab === 'taller' && project.chatMessages.length > 1 && (
            <button
              type="button"
              onClick={onClearChat}
              title="Reiniciar conversación (conserva propuestas pendientes)"
              aria-label="Reiniciar conversación del taller"
              className="inline-flex h-8 w-8 items-center justify-center rounded-md text-[#5A606B] hover:bg-[#F6F6F3] hover:text-[#181A1F]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}

          {onToggleExpand && (
            <button
              type="button"
              onClick={onToggleExpand}
              title={expanded ? 'Compactar panel de Taller IA' : 'Ampliar panel de Taller IA para leer mejor'}
              aria-label={expanded ? 'Compactar panel de Taller IA' : 'Ampliar panel de Taller IA'}
              className="hidden xl:inline-flex h-8 items-center gap-1.5 rounded-md border border-[#E2E2DC] bg-white px-2.5 text-xs font-medium text-[#4B505A] hover:bg-[#FAF9F7] hover:text-[#181A1F] whitespace-nowrap"
            >
              {expanded ? (
                <>
                  <Minimize2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Compactar</span>
                </>
              ) : (
                <>
                  <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Ampliar</span>
                </>
              )}
            </button>
          )}

          {onCloseMobile && (
            <button
              type="button"
              aria-label="Cerrar panel auxiliar"
              onClick={onCloseMobile}
              className="inline-flex h-8 w-8 items-center justify-center rounded-md text-[#5A606B] hover:bg-[#F6F6F3]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {activeTab === 'taller' ? (
        <>
          {/* Mode Selector + Compact AI Engine Bar */}
          <div className="border-b border-[#E2E2DC] bg-white px-4 py-3 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="ai-mode-select" className="text-xs font-medium text-[#5A606B]">
                Modo de trabajo
              </label>
              <button
                type="button"
                onClick={() => setShowStarters((s) => !s)}
                className="text-[11px] font-medium text-[#2548B5] hover:underline"
              >
                {showStarters ? 'Ocultar ideas de inicio' : 'Ver ideas de inicio'}
              </button>
            </div>

            <select
              id="ai-mode-select"
              value={mode}
              onChange={(e) => setMode(e.target.value as WorkshopMode)}
              className="h-9 w-full rounded-md border border-[#D8D8D0] bg-[#FAF9F7] px-3 text-xs font-semibold text-[#181A1F] focus:border-[#2548B5] focus:bg-white focus:outline-none"
            >
              {(Object.keys(MODE_META) as WorkshopMode[]).map((m) => (
                <option key={m} value={m}>
                  {MODE_META[m].label}
                </option>
              ))}
            </select>

            <p className="text-xs leading-relaxed text-[#5A606B]">{currentModeInfo.hint}</p>

            {/* Unboxed engine summary + settings toggle */}
            <div className="flex items-center justify-between gap-2 border-t border-[#F1F1EC] pt-2 text-[11px]">
              <span className="text-[#5A606B] truncate" title={engineSummaryLabel}>
                Motor: <strong className="font-medium text-[#181A1F]">{engineSummaryLabel}</strong>
              </span>
              <button
                type="button"
                onClick={() => setShowEngineSettings((v) => !v)}
                aria-expanded={showEngineSettings}
                className="inline-flex items-center gap-1 font-medium text-[#2548B5] hover:underline shrink-0"
              >
                <SlidersHorizontal className="h-3 w-3" aria-hidden="true" />
                <span>{showEngineSettings ? 'Cerrar motor' : 'Motor y velocidad'}</span>
              </button>
            </div>

            {showEngineSettings && (
              <div className="rounded-lg border border-[#E2E2DC] bg-[#FAF9F7] p-3 space-y-3 text-xs">
                <div className="space-y-1.5">
                  <p className="text-[11px] font-medium text-[#5A606B]">Proveedor de IA</p>
                  <div
                    className="grid grid-cols-3 gap-1 rounded-md bg-[#ECECE6] p-1"
                    role="radiogroup"
                    aria-label="Proveedor de IA"
                  >
                    {(
                      [
                        { id: 'gemini', label: 'Gemini' },
                        { id: 'lmstudio', label: 'LM Studio' },
                        { id: 'ollama', label: 'Ollama' },
                      ] as Array<{ id: AIProviderId; label: string }>
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        role="radio"
                        aria-checked={engineConfig.provider === opt.id}
                        onClick={() => {
                          updateEngineConfig({ provider: opt.id });
                          setProbeResult(null);
                        }}
                        className={`rounded px-2 py-1 text-[11px] font-medium ${
                          engineConfig.provider === opt.id
                            ? 'bg-white text-[#181A1F] shadow-xs'
                            : 'text-[#5A606B] hover:text-[#181A1F]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                {engineConfig.provider === 'gemini' ? (
                  <div className="space-y-2">
                    <p className="text-[11px] font-medium text-[#5A606B]">Velocidad de respuesta</p>
                    <div className="grid grid-cols-3 gap-1.5">
                      {(['ultrarrapido', 'rapido', 'profundo'] as GeminiSpeedPreset[]).map(
                        (preset) => (
                          <button
                            key={preset}
                            type="button"
                            onClick={() => updateEngineConfig({ geminiSpeed: preset })}
                            className={`rounded-md border px-2 py-1.5 text-[11px] font-medium text-center ${
                              engineConfig.geminiSpeed === preset
                                ? 'border-[#2548B5] bg-[#EDF1FA] text-[#2548B5]'
                                : 'border-[#E2E2DC] bg-white text-[#4B505A] hover:border-[#C5C5BC]'
                            }`}
                          >
                            {GEMINI_SPEED_META[preset].shortLabel}
                          </button>
                        )
                      )}
                    </div>
                    <p className="text-[11px] leading-relaxed text-[#5A606B]">
                      {GEMINI_SPEED_META[engineConfig.geminiSpeed].description} Respuesta en vivo
                      palabra por palabra.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    <div>
                      <label
                        htmlFor="local-llm-url"
                        className="block text-[11px] font-medium text-[#5A606B] mb-1"
                      >
                        URL del servidor local ({engineConfig.provider === 'lmstudio' ? 'LM Studio' : 'Ollama'})
                      </label>
                      <input
                        id="local-llm-url"
                        type="url"
                        value={
                          engineConfig.provider === 'lmstudio'
                            ? engineConfig.lmStudioUrl
                            : engineConfig.ollamaUrl
                        }
                        onChange={(e) =>
                          updateEngineConfig(
                            engineConfig.provider === 'lmstudio'
                              ? { lmStudioUrl: e.target.value }
                              : { ollamaUrl: e.target.value }
                          )
                        }
                        placeholder={
                          engineConfig.provider === 'lmstudio'
                            ? 'http://localhost:1234'
                            : 'http://localhost:11434'
                        }
                        className="h-8 w-full rounded-md border border-[#D8D8D0] bg-white px-2.5 font-mono text-[11px] text-[#181A1F] focus:border-[#2548B5] focus:outline-none"
                      />
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={probing}
                        onClick={() =>
                          handleProbeLocal(
                            engineConfig.provider === 'ollama' ? 'ollama' : 'lmstudio'
                          )
                        }
                        className="inline-flex items-center gap-1.5 rounded-md border border-[#D4D4CC] bg-white px-2.5 py-1.5 text-[11px] font-medium text-[#181A1F] hover:bg-[#F6F6F3] disabled:opacity-50"
                      >
                        <RefreshCw
                          className={`h-3 w-3 ${probing ? 'animate-spin' : ''}`}
                          aria-hidden="true"
                        />
                        <span>{probing ? 'Probando…' : 'Probar y detectar modelos'}</span>
                      </button>
                    </div>

                    {probeResult && (
                      <p
                        className={`text-[11px] leading-relaxed ${
                          probeResult.ok ? 'text-[#1F6A45]' : 'text-[#B4232C]'
                        }`}
                      >
                        {probeResult.message}
                      </p>
                    )}

                    {probeResult?.ok && probeResult.models.length > 0 && (
                      <div>
                        <label
                          htmlFor="local-llm-detected-model"
                          className="block text-[11px] font-medium text-[#5A606B] mb-1"
                        >
                          Modelos detectados
                        </label>
                        <select
                          id="local-llm-detected-model"
                          value={
                            engineConfig.provider === 'lmstudio'
                              ? engineConfig.lmStudioModel
                              : engineConfig.ollamaModel
                          }
                          onChange={(e) =>
                            updateEngineConfig(
                              engineConfig.provider === 'lmstudio'
                                ? { lmStudioModel: e.target.value }
                                : { ollamaModel: e.target.value }
                            )
                          }
                          className="h-8 w-full rounded-md border border-[#D8D8D0] bg-white px-2.5 text-[11px] font-medium text-[#181A1F] focus:border-[#2548B5] focus:outline-none"
                        >
                          {probeResult.models.map((m) => (
                            <option key={m} value={m}>
                              {m}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}

                    <div>
                      <label
                        htmlFor="local-llm-model"
                        className="block text-[11px] font-medium text-[#5A606B] mb-1"
                      >
                        Nombre del modelo{' '}
                        {engineConfig.provider === 'lmstudio' ? '(opcional si ya hay uno cargado)' : '(requerido)'}
                      </label>
                      <input
                        id="local-llm-model"
                        type="text"
                        value={
                          engineConfig.provider === 'lmstudio'
                            ? engineConfig.lmStudioModel
                            : engineConfig.ollamaModel
                        }
                        onChange={(e) =>
                          updateEngineConfig(
                            engineConfig.provider === 'lmstudio'
                              ? { lmStudioModel: e.target.value }
                              : { ollamaModel: e.target.value }
                          )
                        }
                        placeholder={
                          engineConfig.provider === 'lmstudio'
                            ? 'Ej. qwen2.5-14b-instruct'
                            : 'Ej. qwen2.5:7b o llama3.2'
                        }
                        className="h-8 w-full rounded-md border border-[#D8D8D0] bg-white px-2.5 font-mono text-[11px] text-[#181A1F] focus:border-[#2548B5] focus:outline-none"
                      />
                    </div>

                    <p className="text-[11px] leading-relaxed text-[#5A606B]">
                      Se conecta directo desde tu navegador.{' '}
                      {engineConfig.provider === 'lmstudio'
                        ? 'En LM Studio activa "Enable CORS" dentro de Local Server.'
                        : 'En Ollama inicia con OLLAMA_ORIGINS=* para permitir la conexión desde el navegador.'}
                    </p>
                  </div>
                )}
              </div>
            )}

            {showStarters && (
              <div className="space-y-1.5 pt-1">
                {currentModeInfo.starters.map((promptText, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setInput(promptText)}
                    className="w-full text-left rounded-lg border border-[#E8E8E2] bg-[#FAF9F7] px-3 py-2 text-xs leading-snug text-[#3A3F49] hover:border-[#2548B5]/40 hover:bg-[#F4F6FC] hover:text-[#181A1F]"
                  >
                    {promptText}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Editorial Conversation Sheet */}
          <div
            ref={chatContainerRef}
            className="flex-1 overflow-y-auto px-4 py-5 space-y-5"
          >
            {project.chatMessages.map((msg) => {
              const linkedProps = (msg.proposalIds || [])
                .map((pid) => project.proposals.find((p) => p.id === pid))
                .filter((p): p is AIProposal => Boolean(p));
              const modeLabel = MODE_META[msg.mode]?.label || 'Taller';
              const timeLabel = formatMessageTime(msg.createdAt);

              if (msg.role === 'user') {
                return (
                  <div key={msg.id} className="space-y-1.5 pl-6">
                    <div className="flex items-center justify-end gap-2 text-[11px] text-[#5A606B] tabular-nums">
                      <span className="font-medium text-[#181A1F]">Tú</span>
                      <span aria-hidden="true">·</span>
                      <span>{modeLabel}</span>
                      {timeLabel && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>{timeLabel}</span>
                        </>
                      )}
                    </div>
                    <div className="rounded-xl border border-[#CED6EE] bg-[#EDF1FA] px-4 py-3 text-[13.5px] leading-[1.6] text-[#181A1F] whitespace-pre-wrap">
                      {msg.text}
                    </div>
                  </div>
                );
              }

              return (
                <div key={msg.id} className="space-y-3">
                  <div className="rounded-xl border border-[#E2E2DC] bg-white px-4 py-4 space-y-2.5">
                    <div className="flex items-center justify-between gap-2 border-b border-[#F1F1EC] pb-2 text-[11px] text-[#5A606B] tabular-nums">
                      <span className="font-semibold text-[#181A1F]">
                        Asistente editorial · <span className="font-normal text-[#5A606B]">{modeLabel}</span>
                      </span>
                      {timeLabel && <span>{timeLabel}</span>}
                    </div>
                    <EditorialMarkdown content={msg.text} />
                  </div>

                  {linkedProps.length > 0 && (
                    <div className="space-y-3 pl-1">{linkedProps.map(renderProposalCard)}</div>
                  )}
                </div>
              );
            })}

            {loading && (
              <div className="rounded-xl border border-[#D8DCEB] bg-white px-4 py-4 space-y-2.5">
                <div className="flex items-center justify-between gap-2 border-b border-[#F1F1EC] pb-2 text-[11px] text-[#2548B5]">
                  <span className="font-semibold">
                    Asistente editorial · {currentModeInfo.label}
                  </span>
                  <span>
                    {receivingProposals
                      ? 'Preparando propuestas…'
                      : streamingText
                      ? 'Escribiendo en vivo…'
                      : 'Conectando…'}
                  </span>
                </div>
                {streamingText ? (
                  <EditorialMarkdown content={streamingText} />
                ) : (
                  <p className="text-[13px] text-[#5A606B]">
                    Consultando tu canon registrado con {engineSummaryLabel}…
                  </p>
                )}
              </div>
            )}

            {errorMsg && (
              <div
                role="alert"
                className="rounded-xl border border-[#B4232C]/30 bg-[#FDF7F7] px-4 py-3 text-xs leading-relaxed text-[#B4232C]"
              >
                {errorMsg}
              </div>
            )}
          </div>

          {/* Spacious Editorial Composer */}
          <form
            onSubmit={handleSubmit}
            className="border-t border-[#E2E2DC] bg-white p-3.5 space-y-2.5"
          >
            <label htmlFor="ai-workshop-input" className="sr-only">
              Mensaje para el taller con IA
            </label>
            <textarea
              id="ai-workshop-input"
              rows={3}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSubmit(e);
                }
              }}
              placeholder="Escribe una duda, escena o idea acotada…"
              className="w-full resize-none rounded-lg border border-[#D8D8D0] bg-[#FAF9F7] p-3 text-[13.5px] leading-relaxed text-[#181A1F] placeholder:text-[#7B808B] focus:border-[#2548B5] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2548B5]/15"
            />
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] text-[#5A606B]">
                Enter para enviar · Nada pasa a Confirmado sin ti
              </span>
              {loading ? (
                <button
                  type="button"
                  onClick={handleStopGeneration}
                  className="inline-flex items-center gap-1.5 rounded-md border border-[#D4D4CC] bg-white px-3.5 py-2 text-xs font-medium text-[#B4232C] hover:bg-[#FDF7F7] whitespace-nowrap shrink-0"
                >
                  <Square className="h-3 w-3 fill-current" aria-hidden="true" />
                  Detener
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={!input.trim()}
                  className="inline-flex items-center gap-1.5 rounded-md bg-[#2548B5] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#1D3A94] disabled:opacity-45 whitespace-nowrap shrink-0"
                >
                  <Send className="h-3.5 w-3.5" aria-hidden="true" />
                  Enviar
                </button>
              )}
            </div>
          </form>
        </>
      ) : (
        /* Context, Pending Proposals & Recent History */
        <div className="flex-1 overflow-y-auto p-4 space-y-6">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-editorial text-base font-semibold text-[#181A1F]">
                Propuestas pendientes ({pendingProposals.length})
              </h3>
            </div>
            {pendingProposals.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[#D8D8D0] bg-white p-5 text-xs leading-relaxed text-[#5A606B]">
                No hay propuestas pendientes. Cuando pidas opciones al Taller IA o extraigas fichas de un texto fuente, aparecerán aquí para que las aceptes, edites o descartes.
              </div>
            ) : (
              <div className="space-y-3">{pendingProposals.map(renderProposalCard)}</div>
            )}
          </div>

          <div className="space-y-3 border-t border-[#E2E2DC] pt-5">
            <h3 className="text-xs font-semibold text-[#181A1F] flex items-center gap-1.5">
              <History className="h-3.5 w-3.5 text-[#5A606B]" aria-hidden="true" />
              Cambios recientes
            </h3>
            <ul className="divide-y divide-[#ECECE6] rounded-xl border border-[#E2E2DC] bg-white">
              {project.history.slice(0, 6).map((rev) => (
                <li key={rev.id} className="p-3 text-xs space-y-1">
                  <p className="font-medium text-[#181A1F]">{rev.itemTitle}</p>
                  <p className="text-[#5A606B] leading-relaxed">{rev.summary}</p>
                  {rev.previousState !== null && rev.previousState !== undefined && (
                    <button
                      type="button"
                      onClick={() => onRestoreRevision(rev.id)}
                      className="text-[#2548B5] font-medium hover:underline"
                    >
                      Restaurar versión anterior
                    </button>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
};
