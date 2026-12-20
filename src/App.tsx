import React, { useEffect, useMemo, useState } from 'react';
import {
  Archive,
  BookOpen,
  Clock,
  Compass,
  FolderKanban,
  Map,
  Menu,
  PanelRight,
  ShieldAlert,
  Sparkles,
  Tag,
  X,
} from 'lucide-react';
import {
  AIProposal,
  AlertResolution,
  AtlasProjectState,
  ChatMessage,
  CoherenceAlert,
  ReferenceDocument,
  SectionId,
} from './types/atlas';
import { createSeedProject } from './data/seedProject';
import { computeCoherenceAlerts } from './utils/coherence';
import {
  appendHistoryRevision,
  applyApprovedProposal,
  loadProjectState,
  restoreHistoryRevision,
  saveProjectState,
} from './utils/storage';
import { ProjectView } from './components/ProjectView';
import { StoryView } from './components/StoryView';
import { WorldArchiveView } from './components/WorldArchiveView';
import { NameWorkshopView } from './components/NameWorkshopView';
import { TimelineView } from './components/TimelineView';
import { SchematicMapsView } from './components/SchematicMapsView';
import { CoherenceView } from './components/CoherenceView';
import { DataVaultView } from './components/DataVaultView';
import { WorkshopPanel } from './components/WorkshopPanel';

const NAV_ITEMS: { id: SectionId; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'proyecto', label: 'Proyecto', icon: FolderKanban },
  { id: 'historia', label: 'Historia', icon: BookOpen },
  { id: 'archivo', label: 'Archivo del mundo', icon: Compass },
  { id: 'nombres', label: 'Taller de nombres', icon: Tag },
  { id: 'cronologia', label: 'Cronología', icon: Clock },
  { id: 'mapas', label: 'Mapas', icon: Map },
  { id: 'coherencia', label: 'Coherencia', icon: ShieldAlert },
  { id: 'datos', label: 'Importar y exportar', icon: Archive },
];

export default function App() {
  const [project, setProject] = useState<AtlasProjectState>(() => loadProjectState());
  const [activeSection, setActiveSection] = useState<SectionId>('proyecto');
  const [selectedIds, setSelectedIds] = useState<Partial<Record<SectionId, string>>>({});
  const [rightPanelOpen, setRightPanelOpen] = useState<boolean>(true);
  const [rightPanelExpanded, setRightPanelExpanded] = useState<boolean>(false);
  const [rightPanelTab, setRightPanelTab] = useState<'taller' | 'contexto'>('taller');
  const [mobileNavOpen, setMobileNavOpen] = useState<boolean>(false);
  const [mobileAiOpen, setMobileAiOpen] = useState<boolean>(false);
  const [prefilledPrompt, setPrefilledPrompt] = useState<string>('');

  // Persist every project state update locally
  useEffect(() => {
    saveProjectState(project);
  }, [project]);

  const coherenceAlerts = useMemo(() => computeCoherenceAlerts(project), [project]);
  const openAlertsCount = coherenceAlerts.filter((a) => a.resolution !== 'descartada').length;
  const pendingProposalsCount = project.proposals.filter((p) => p.resolution === 'pendiente').length;

  const handleNavigate = (section: SectionId, targetId?: string) => {
    setActiveSection(section);
    if (targetId) {
      setSelectedIds((prev) => ({ ...prev, [section]: targetId }));
    }
    setMobileNavOpen(false);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleOpenAIWithPrompt = (prompt: string) => {
    setPrefilledPrompt(prompt);
    setRightPanelTab('taller');
    setRightPanelOpen(true);
    if (window.innerWidth < 1280) {
      setMobileAiOpen(true);
    }
  };

  const handleClearChat = () => {
    setProject((prev) => ({
      ...prev,
      chatMessages: [
        {
          id: `msg-reset-${Date.now()}`,
          role: 'assistant',
          mode: 'explorar',
          text:
            '### Conversación reiniciada\n\nConservé todas tus fichas, borradores y propuestas pendientes sin cambios.\n\n**Siguiente decisión:** ¿Sobre qué elemento o escena quieres trabajar ahora?',
          createdAt: new Date().toISOString(),
        },
      ],
    }));
  };

  const handleSetAlertOverride = (
    alertId: string,
    resolution: AlertResolution,
    userNote: string
  ) => {
    setProject((prev) => ({
      ...prev,
      alertOverrides: {
        ...prev.alertOverrides,
        [alertId]: { resolution, userNote },
      },
    }));
  };

  const handleAddManualAlert = (alert: CoherenceAlert) => {
    setProject((prev) => ({
      ...prev,
      manualAlerts: [alert, ...prev.manualAlerts],
    }));
  };

  const handleAppendChatAndProposals = (
    messages: ChatMessage[],
    newProposals: AIProposal[]
  ) => {
    setProject((prev) => ({
      ...prev,
      chatMessages: [...prev.chatMessages, ...messages],
      proposals: [...newProposals, ...prev.proposals],
    }));
  };

  const handleAcceptProposal = (
    proposalId: string,
    edited?: Partial<Pick<AIProposal, 'title' | 'summary' | 'content'>>
  ) => {
    setProject((prev) => applyApprovedProposal(prev, proposalId, edited));
  };

  const handleUpdateProposalResolution = (
    proposalId: string,
    resolution: AIProposal['resolution']
  ) => {
    setProject((prev) => ({
      ...prev,
      proposals: prev.proposals.map((p) => (p.id === proposalId ? { ...p, resolution } : p)),
    }));
  };

  const handleAddReference = (doc: ReferenceDocument) => {
    setProject((prev) =>
      appendHistoryRevision(
        { ...prev, references: [doc, ...prev.references] },
        {
          section: 'datos',
          itemId: doc.id,
          itemTitle: doc.title,
          summary: 'Material de referencia guardado sin modificaciones.',
          previousState: null,
        }
      )
    );
  };

  const handleAddExtractedProposals = (proposals: AIProposal[]) => {
    setProject((prev) => ({
      ...prev,
      proposals: [...proposals, ...prev.proposals],
    }));
    setRightPanelTab('contexto');
    setRightPanelOpen(true);
  };

  const handleRestoreRevision = (revisionId: string) => {
    setProject((prev) => restoreHistoryRevision(prev, revisionId));
  };

  const activeNavLabel = NAV_ITEMS.find((i) => i.id === activeSection)?.label || 'Proyecto';

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[#F6F6F3] text-[#181A1F]">
      {/* Mobile Compact Header (strictly under 15% mobile viewport height) */}
      <header className="lg:hidden sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-[#E2E2DC] bg-white px-4 py-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            aria-label="Abrir navegación"
            onClick={() => setMobileNavOpen(true)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-[#E2E2DC] text-[#181A1F]"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>
          <span className="font-editorial text-lg font-semibold tracking-tight truncate">
            Atlas de Historia
          </span>
        </div>
        <button
          type="button"
          onClick={() => setMobileAiOpen(true)}
          className="inline-flex h-10 items-center gap-1.5 rounded-md bg-[#2548B5] px-3 text-xs font-medium text-white whitespace-nowrap shrink-0"
        >
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          Taller IA
        </button>
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-40 lg:hidden flex">
          <div className="w-72 max-w-[85vw] bg-[#F0F0EC] border-r border-[#E2E2DC] p-4 flex flex-col">
            <div className="flex items-center justify-between pb-4 border-b border-[#E2E2DC]">
              <span className="font-editorial text-lg font-semibold">Atlas de Historia</span>
              <button
                type="button"
                aria-label="Cerrar menú"
                onClick={() => setMobileNavOpen(false)}
                className="inline-flex h-9 w-9 items-center justify-center rounded-md text-[#5A606B]"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            <nav aria-label="Secciones principales móvil" className="mt-4 space-y-1 flex-1">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNavigate(item.id)}
                    className={`w-full flex items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium ${
                      isActive
                        ? 'bg-white text-[#2548B5] shadow-xs'
                        : 'text-[#4B505A] hover:bg-white/60 hover:text-[#181A1F]'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>{item.label}</span>
                    </span>
                    {item.id === 'coherencia' && openAlertsCount > 0 && (
                      <span className="font-mono text-xs text-[#B4232C] tabular-nums">
                        {openAlertsCount}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>
          <button
            type="button"
            aria-label="Cerrar fondo de navegación"
            onClick={() => setMobileNavOpen(false)}
            className="flex-1 bg-black/25"
          />
        </div>
      )}

      {/* Desktop Left Navigation Sidebar */}
      <aside className="hidden lg:flex lg:w-[244px] lg:shrink-0 lg:flex-col lg:sticky lg:top-0 lg:h-screen border-r border-[#E2E2DC] bg-[#F0F0EC]">
        <div className="px-5 py-5 border-b border-[#E2E2DC]">
          <h1 className="font-editorial text-xl font-semibold tracking-tight text-[#181A1F] whitespace-nowrap">
            Atlas de Historia
          </h1>
        </div>

        <nav aria-label="Navegación principal" className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-current={isActive ? 'page' : undefined}
                onClick={() => handleNavigate(item.id)}
                className={`w-full flex items-center justify-between rounded-lg px-3 py-2 text-sm font-medium whitespace-nowrap ${
                  isActive
                    ? 'bg-white text-[#2548B5] shadow-xs'
                    : 'text-[#4B505A] hover:bg-white/60 hover:text-[#181A1F]'
                }`}
              >
                <span className="flex items-center gap-2.5 truncate">
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span className="truncate">{item.label}</span>
                </span>
                {item.id === 'coherencia' && openAlertsCount > 0 && (
                  <span className="font-mono text-xs text-[#B4232C] tabular-nums">
                    {openAlertsCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="border-t border-[#E2E2DC] px-4 py-3 text-[11px] text-[#5A606B] space-y-1">
          <p className="truncate font-medium text-[#181A1F]">{project.meta.title}</p>
          <p>Guardado local automático</p>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Clean Contextual Top Bar (Desktop) */}
        <div className="hidden lg:flex items-center justify-between gap-8 border-b border-[#E2E2DC] bg-[#F6F6F3] px-8 py-3.5 sticky top-0 z-20">
          <div className="text-xs text-[#5A606B] truncate">
            <span>{project.meta.title}</span>
            <span className="mx-2" aria-hidden="true">/</span>
            <span className="font-medium text-[#181A1F]">{activeNavLabel}</span>
          </div>

          <button
            type="button"
            onClick={() => {
              if (window.innerWidth < 1280) {
                setMobileAiOpen((v) => !v);
              } else {
                setRightPanelOpen((v) => !v);
              }
            }}
            className="inline-flex items-center gap-2 rounded-md border border-[#E2E2DC] bg-white px-3 py-1.5 text-xs font-medium text-[#181A1F] hover:bg-[#FAF9F7] whitespace-nowrap shrink-0"
          >
            <PanelRight className="h-3.5 w-3.5 text-[#2548B5]" aria-hidden="true" />
            <span>
              {rightPanelOpen ? 'Ocultar Taller IA' : 'Abrir Taller IA'}
              {pendingProposalsCount > 0 ? ` (${pendingProposalsCount})` : ''}
            </span>
          </button>
        </div>

        <main className="flex-1 px-4 py-6 sm:px-8 sm:py-8 overflow-x-hidden">
          {activeSection === 'proyecto' && (
            <ProjectView
              project={project}
              openAlertsCount={openAlertsCount}
              pendingProposalsCount={pendingProposalsCount}
              onUpdateMeta={(patch) =>
                setProject((prev) => ({
                  ...prev,
                  meta: { ...prev.meta, ...patch, updatedAt: new Date().toISOString() },
                }))
              }
              onUpdateTasks={(tasks) => setProject((prev) => ({ ...prev, tasks }))}
              onNavigate={handleNavigate}
            />
          )}

          {activeSection === 'historia' && (
            <StoryView
              project={project}
              selectedId={selectedIds.historia}
              onSelectId={(id) => setSelectedIds((prev) => ({ ...prev, historia: id }))}
              onUpdateParts={(storyParts, rev) =>
                setProject((prev) => {
                  const next = { ...prev, storyParts };
                  return rev
                    ? appendHistoryRevision(next, {
                        section: 'historia',
                        itemId: rev.itemId,
                        itemTitle: rev.itemTitle,
                        summary: rev.summary,
                        previousState: rev.previous,
                      })
                    : next;
                })
              }
              onNavigate={handleNavigate}
            />
          )}

          {activeSection === 'archivo' && (
            <WorldArchiveView
              project={project}
              selectedId={selectedIds.archivo}
              onSelectId={(id) => setSelectedIds((prev) => ({ ...prev, archivo: id }))}
              onUpdateEntries={(entries, rev) =>
                setProject((prev) => {
                  const next = { ...prev, entries };
                  return rev
                    ? appendHistoryRevision(next, {
                        section: 'archivo',
                        itemId: rev.itemId,
                        itemTitle: rev.itemTitle,
                        summary: rev.summary,
                        previousState: rev.previous,
                      })
                    : next;
                })
              }
              onUpdateCategories={(categories) =>
                setProject((prev) => ({ ...prev, categories }))
              }
            />
          )}

          {activeSection === 'nombres' && (
            <NameWorkshopView
              project={project}
              selectedId={selectedIds.nombres}
              onSelectId={(id) => setSelectedIds((prev) => ({ ...prev, nombres: id }))}
              onUpdateNames={(names, rev) =>
                setProject((prev) => {
                  const next = { ...prev, names };
                  return rev
                    ? appendHistoryRevision(next, {
                        section: 'nombres',
                        itemId: rev.itemId,
                        itemTitle: rev.itemTitle,
                        summary: rev.summary,
                        previousState: rev.previous,
                      })
                    : next;
                })
              }
              onNavigate={handleNavigate}
              onOpenAIWithPrompt={handleOpenAIWithPrompt}
            />
          )}

          {activeSection === 'cronologia' && (
            <TimelineView
              project={project}
              alerts={coherenceAlerts}
              selectedId={selectedIds.cronologia}
              onSelectId={(id) => setSelectedIds((prev) => ({ ...prev, cronologia: id }))}
              onUpdateTimeline={(timeline, rev) =>
                setProject((prev) => {
                  const next = { ...prev, timeline };
                  return rev
                    ? appendHistoryRevision(next, {
                        section: 'cronologia',
                        itemId: rev.itemId,
                        itemTitle: rev.itemTitle,
                        summary: rev.summary,
                        previousState: rev.previous,
                      })
                    : next;
                })
              }
              onNavigate={handleNavigate}
            />
          )}

          {activeSection === 'mapas' && (
            <SchematicMapsView
              project={project}
              selectedId={selectedIds.mapas}
              onSelectId={(id) => setSelectedIds((prev) => ({ ...prev, mapas: id }))}
              onUpdateMaps={(maps, rev) =>
                setProject((prev) => {
                  const next = { ...prev, maps };
                  return rev
                    ? appendHistoryRevision(next, {
                        section: 'mapas',
                        itemId: rev.itemId,
                        itemTitle: rev.itemTitle,
                        summary: rev.summary,
                        previousState: rev.previous,
                      })
                    : next;
                })
              }
              onNavigate={handleNavigate}
            />
          )}

          {activeSection === 'coherencia' && (
            <CoherenceView
              project={project}
              alerts={coherenceAlerts}
              onSetAlertOverride={handleSetAlertOverride}
              onAddManualAlert={handleAddManualAlert}
              onNavigate={handleNavigate}
            />
          )}

          {activeSection === 'datos' && (
            <DataVaultView
              project={project}
              onAddReference={handleAddReference}
              onAddExtractedProposals={handleAddExtractedProposals}
              onImportFullProject={(next) => setProject(next)}
              onRestoreRevision={handleRestoreRevision}
              onResetToSeed={() => setProject(createSeedProject())}
            />
          )}
        </main>
      </div>

      {/* Desktop Right Auxiliary Panel */}
      {rightPanelOpen && (
        <aside
          className={`hidden xl:block xl:shrink-0 xl:sticky xl:top-0 xl:h-screen transition-[width] duration-200 ${
            rightPanelExpanded ? 'xl:w-[560px]' : 'xl:w-[400px]'
          }`}
        >
          <WorkshopPanel
            project={project}
            activeTab={rightPanelTab}
            onTabChange={setRightPanelTab}
            expanded={rightPanelExpanded}
            onToggleExpand={() => setRightPanelExpanded((v) => !v)}
            prefilledPrompt={prefilledPrompt}
            onClearPrefilledPrompt={() => setPrefilledPrompt('')}
            onAppendChatAndProposals={handleAppendChatAndProposals}
            onClearChat={handleClearChat}
            onAcceptProposal={handleAcceptProposal}
            onUpdateProposalResolution={handleUpdateProposalResolution}
            onRestoreRevision={handleRestoreRevision}
            onNavigate={handleNavigate}
          />
        </aside>
      )}

      {/* Mobile / Tablet AI Workshop Drawer */}
      {mobileAiOpen && (
        <div className="fixed inset-0 z-40 xl:hidden flex justify-end">
          <button
            type="button"
            aria-label="Cerrar fondo de panel IA"
            onClick={() => setMobileAiOpen(false)}
            className="flex-1 bg-black/25"
          />
          <div className="w-[420px] max-w-[94vw] h-full bg-white shadow-xl">
            <WorkshopPanel
              project={project}
              activeTab={rightPanelTab}
              onTabChange={setRightPanelTab}
              prefilledPrompt={prefilledPrompt}
              onClearPrefilledPrompt={() => setPrefilledPrompt('')}
              onAppendChatAndProposals={handleAppendChatAndProposals}
              onClearChat={handleClearChat}
              onAcceptProposal={handleAcceptProposal}
              onUpdateProposalResolution={handleUpdateProposalResolution}
              onRestoreRevision={handleRestoreRevision}
              onNavigate={handleNavigate}
              onCloseMobile={() => setMobileAiOpen(false)}
            />
          </div>
        </div>
      )}
    </div>
  );
}
