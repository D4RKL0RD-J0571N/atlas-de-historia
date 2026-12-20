export type CanonStatus =
  | 'CONFIRMADO'
  | 'PROVISIONAL'
  | 'PROPUESTA'
  | 'INCOGNITA'
  | 'DESCARTADO'
  | 'EN_CONFLICTO';

export type SectionId =
  | 'proyecto'
  | 'historia'
  | 'archivo'
  | 'nombres'
  | 'cronologia'
  | 'mapas'
  | 'coherencia'
  | 'datos';

export type TaskStatus = 'pendiente' | 'en_curso' | 'completa';

export interface EntityReference {
  section: 'historia' | 'archivo' | 'nombres' | 'cronologia' | 'mapas';
  id: string;
  label: string;
}

export interface ProjectMeta {
  title: string;
  subtitle: string;
  summary: string;
  currentFocus: string;
  narrativeVoiceNotes: string;
  updatedAt: string;
}

export interface WritingTask {
  id: string;
  title: string;
  objective: string;
  status: TaskStatus;
  linkedRefs: EntityReference[];
  createdAt: string;
}

export interface CharacterKnowledgeNote {
  id: string;
  characterId: string;
  characterLabel: string;
  knows: string;
}

export interface ProseDraft {
  id: string;
  title: string;
  content: string;
  updatedAt: string;
  isReferenceOriginal?: boolean;
  notes?: string;
}

export interface StoryPart {
  id: string;
  order: number;
  title: string;
  kindLabel: string;
  purpose: string;
  summary: string;
  keyEvents: string[];
  involvedEntityIds: string[];
  characterKnowledge: CharacterKnowledgeNote[];
  readerKnowledge: string;
  openQuestions: string[];
  drafts: ProseDraft[];
  status: CanonStatus;
  updatedAt: string;
}

export interface WorldCategory {
  id: string;
  name: string;
  description: string;
  defaultFields: string[];
  isCustom?: boolean;
}

export interface CustomFieldItem {
  id: string;
  label: string;
  value: string;
}

export interface WorldEntry {
  id: string;
  categoryId: string;
  name: string;
  isUnnamedPlaceholder?: boolean;
  summary: string;
  notes: string;
  customFields: CustomFieldItem[];
  linkedEntryIds: string[];
  status: CanonStatus;
  sourceAuthor: 'autora' | 'ia_aprobada' | 'referencia';
  updatedAt: string;
}

export type NameTargetType =
  | 'persona'
  | 'lugar'
  | 'cultura'
  | 'criatura'
  | 'grupo'
  | 'titulo'
  | 'objeto'
  | 'acontecimiento';

export interface NameRecord {
  id: string;
  writtenForm: string;
  isUnnamedPlaceholder?: boolean;
  placeholderLabel?: string;
  pronunciation: string;
  originCulture: string;
  meaning: string;
  variants: string[];
  targetType: NameTargetType;
  linkedEntryId?: string;
  status: CanonStatus;
  toneNotes: string;
  updatedAt: string;
}

export type DatePrecision = 'exacta' | 'aproximada' | 'relativa' | 'desconocida';

export interface TimelineEvent {
  id: string;
  order: number;
  title: string;
  datePrecision: DatePrecision;
  dateLabel: string;
  numericYear?: number | null;
  duration: string;
  locationEntryId?: string;
  locationLabel: string;
  participantIds: string[];
  causes: string;
  causeEventIds: string[];
  consequences: string;
  knownBy: string;
  status: CanonStatus;
  notes: string;
  updatedAt: string;
}

export type MapScale = 'mundo' | 'continente' | 'region' | 'asentamiento' | 'edificio';

export interface MapLayer {
  id: string;
  name: string;
  color: string;
  visible: boolean;
}

export interface MapMarker {
  id: string;
  label: string;
  x: number; // 0..1000 SVG coordinate
  y: number; // 0..620 SVG coordinate
  layerId: string;
  linkedEntryId?: string;
  linkedMapId?: string;
  notes: string;
  status: CanonStatus;
}

export interface MapRoute {
  id: string;
  fromMarkerId: string;
  toMarkerId: string;
  label: string;
  distanceKm?: number | null;
  distanceLabel: string;
  travelTimeHours?: number | null;
  travelTimeLabel: string;
  layerId: string;
  notes: string;
}

export interface SchematicMap {
  id: string;
  name: string;
  scale: MapScale;
  orientation: string;
  scaleNote: string;
  notes: string;
  layers: MapLayer[];
  markers: MapMarker[];
  routes: MapRoute[];
  updatedAt: string;
}

export type AlertResolution = 'abierta' | 'confirmada' | 'descartada' | 'pendiente';

export type CoherenceAlertKind =
  | 'pasado_conflictivo'
  | 'viaje_inconsistente'
  | 'conocimiento_anticipado'
  | 'fecha_incompatible'
  | 'regla_contradictoria'
  | 'nombres_multiples'
  | 'revision_manual';

export interface CoherenceAlert {
  id: string;
  kind: CoherenceAlertKind;
  title: string;
  description: string;
  involvedRefs: EntityReference[];
  resolution: AlertResolution;
  userNote: string;
  autoDetected: boolean;
}

export interface ReferenceDocument {
  id: string;
  title: string;
  rawText: string;
  importedAt: string;
  notes: string;
}

export type WorkshopMode =
  | 'explorar'
  | 'personaje'
  | 'lugar_cultura'
  | 'cronologia'
  | 'nombres'
  | 'coherencia'
  | 'fragmento'
  | 'resumir';

export type ProposalKind = 'entry' | 'name' | 'event' | 'chapter_draft' | 'task' | 'note';
export type ProposalResolution = 'pendiente' | 'aceptada' | 'descartada';

export interface AIProposal {
  id: string;
  kind: ProposalKind;
  title: string;
  summary: string;
  content: string;
  targetCategory?: string;
  metadata?: {
    pronunciation?: string;
    originCulture?: string;
    toneNotes?: string;
    dateLabel?: string;
    targetPartTitle?: string;
  };
  resolution: ProposalResolution;
  createdAt: string;
  source: 'ia' | 'extraccion';
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  mode: WorkshopMode;
  text: string;
  proposalIds?: string[];
  createdAt: string;
}

export interface HistoryRevision {
  id: string;
  timestamp: string;
  section: SectionId;
  itemId: string;
  itemTitle: string;
  summary: string;
  previousState: unknown;
}

export interface AtlasProjectState {
  schemaVersion: number;
  meta: ProjectMeta;
  tasks: WritingTask[];
  storyParts: StoryPart[];
  categories: WorldCategory[];
  entries: WorldEntry[];
  names: NameRecord[];
  timeline: TimelineEvent[];
  maps: SchematicMap[];
  manualAlerts: CoherenceAlert[];
  alertOverrides: Record<string, { resolution: AlertResolution; userNote: string }>;
  references: ReferenceDocument[];
  proposals: AIProposal[];
  chatMessages: ChatMessage[];
  history: HistoryRevision[];
}
