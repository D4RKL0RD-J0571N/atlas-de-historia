import { AIProposal, WorkshopMode } from '../types/atlas';

export type AIProviderId = 'gemini' | 'lmstudio' | 'ollama';
export type GeminiSpeedPreset = 'ultrarrapido' | 'rapido' | 'profundo';

export interface AIEngineConfig {
  provider: AIProviderId;
  geminiSpeed: GeminiSpeedPreset;
  lmStudioUrl: string;
  lmStudioModel: string;
  ollamaUrl: string;
  ollamaModel: string;
}

export const AI_ENGINE_STORAGE_KEY = 'atlas_historia_ai_engine_v1';

export const DEFAULT_AI_ENGINE_CONFIG: AIEngineConfig = {
  provider: 'gemini',
  geminiSpeed: 'rapido',
  lmStudioUrl: 'http://localhost:1234',
  lmStudioModel: '',
  ollamaUrl: 'http://localhost:11434',
  ollamaModel: 'qwen2.5:7b',
};

export const PROPOSALS_START_MARKER = '<<<PROPUESTAS_JSON>>>';
export const PROPOSALS_END_MARKER = '<<<FIN_PROPUESTAS>>>';

export const GEMINI_SPEED_META: Record<
  GeminiSpeedPreset,
  { label: string; shortLabel: string; description: string }
> = {
  ultrarrapido: {
    label: 'Ultrarrápido (Flash Lite)',
    shortLabel: 'Ultrarrápido',
    description: 'Respuestas casi inmediatas; ideal para lluvia de ideas y nombres.',
  },
  rapido: {
    label: 'Rápido (Equilibrado)',
    shortLabel: 'Rápido',
    description: 'Buena profundidad editorial con baja latencia (recomendado).',
  },
  profundo: {
    label: 'Profundo (Análisis amplio)',
    shortLabel: 'Profundo',
    description: 'Más tiempo de razonamiento para coherencia y trama compleja.',
  },
};

export const LOCAL_MODE_INSTRUCTIONS: Record<WorkshopMode, string> = {
  explorar:
    'Modo: Explorar una idea. Desdobla posibilidades, consecuencias e interdependencias sin cerrar decisiones por la autora.',
  personaje:
    'Modo: Desarrollar un personaje. Trabaja identidad, contradicciones, deseos, miedos, secretos y vínculos poco a poco sin inventar toda la biografía de golpe.',
  lugar_cultura:
    'Modo: Trabajar un lugar o cultura. Explora contexto, tensiones internas, costumbres o geografía evitando clichés planos.',
  cronologia:
    'Modo: Ordenar la cronología. Revisa secuencias, causas, consecuencias, intervalos y posibles desajustes temporales.',
  nombres:
    'Modo: Proponer nombres. Ofrece opciones variadas explicando tono, sonoridad y pronunciación. Nunca asignes ni confirmes un nombre definitivo.',
  coherencia:
    'Modo: Revisar coherencia. Señala posibles contradicciones entre hechos, conocimientos de personajes, fechas, distancias o reglas sin cambiar el canon.',
  fragmento:
    'Modo: Escribir o editar un fragmento. Conserva la voz directa y emocional del texto original y entrega un borrador breve como propuesta.',
  resumir:
    'Modo: Resumir información existente. Sintetiza únicamente el material registrado diferenciando CONFIRMADO, PROVISIONAL, PROPUESTA, INCÓGNITA o EN CONFLICTO.',
};

export const SHARED_WORKSHOP_STREAM_SYSTEM_PROMPT = `Eres la compañera editorial y asistente de worldbuilding dentro de "Atlas de Historia".
Reglas obligatorias:
1. Trabaja en español, con tono claro, cercano, editorial y respetuoso de la dirección creativa de la autora.
2. NUNCA hables de videojuegos, juegos de rol, RPG, mecánicas, niveles, motores, estadísticas de juego ni desarrollo de software.
3. Trabaja por partes pequeñas y acotadas. Haz UNA SOLA pregunta concreta al final de tu respuesta.
4. Diferencia explícitamente los estados del canon usando estas etiquetas exactas en mayúsculas cuando corresponda: CONFIRMADO, PROVISIONAL, PROPUESTA, INCÓGNITA, DESCARTADO y EN CONFLICTO.
5. Nunca conviertas tus sugerencias en canon confirmado ni afirmes que un cambio ya se aplicó.
6. Cuando un dato no exista en el contexto del proyecto, dilo claramente en vez de inventarlo como hecho.
7. Formato de tu respuesta: escribe directamente en Markdown editorial limpio (párrafos breves, un subtítulo ### si ayuda a ordenar, listas con guiones "- ") y cierra SIEMPRE tu texto visible con un último párrafo que empiece por "**Siguiente decisión:** " seguido de tu única pregunta.
8. SOLO si ofreces contenido concreto reutilizable (una ficha nueva, opciones de nombre, un hito cronológico, un borrador breve o una tarea), añade al final de todo (después de tu pregunta) un bloque exactamente así:
${PROPOSALS_START_MARKER}
[{"kind":"entry|name|event|chapter_draft|task|note","title":"Título breve","summary":"Resumen en una frase","content":"Desarrollo revisable","targetCategory":"Categoría opcional","metadata":{"pronunciation":"","originCulture":"","toneNotes":"","dateLabel":"","targetPartTitle":""}}]
${PROPOSALS_END_MARKER}
Si solo estás conversando o preguntando, NO incluyas el bloque ${PROPOSALS_START_MARKER}.`;

export function loadAIEngineConfig(): AIEngineConfig {
  try {
    const raw = localStorage.getItem(AI_ENGINE_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_AI_ENGINE_CONFIG };
    const parsed = JSON.parse(raw) as Partial<AIEngineConfig>;
    const provider: AIProviderId =
      parsed.provider === 'lmstudio' || parsed.provider === 'ollama' || parsed.provider === 'gemini'
        ? parsed.provider
        : 'gemini';
    const geminiSpeed: GeminiSpeedPreset =
      parsed.geminiSpeed === 'ultrarrapido' ||
      parsed.geminiSpeed === 'rapido' ||
      parsed.geminiSpeed === 'profundo'
        ? parsed.geminiSpeed
        : 'rapido';
    return {
      provider,
      geminiSpeed,
      lmStudioUrl:
        typeof parsed.lmStudioUrl === 'string' && parsed.lmStudioUrl.trim()
          ? parsed.lmStudioUrl.trim()
          : DEFAULT_AI_ENGINE_CONFIG.lmStudioUrl,
      lmStudioModel:
        typeof parsed.lmStudioModel === 'string' ? parsed.lmStudioModel.trim() : '',
      ollamaUrl:
        typeof parsed.ollamaUrl === 'string' && parsed.ollamaUrl.trim()
          ? parsed.ollamaUrl.trim()
          : DEFAULT_AI_ENGINE_CONFIG.ollamaUrl,
      ollamaModel:
        typeof parsed.ollamaModel === 'string' && parsed.ollamaModel.trim()
          ? parsed.ollamaModel.trim()
          : DEFAULT_AI_ENGINE_CONFIG.ollamaModel,
    };
  } catch {
    return { ...DEFAULT_AI_ENGINE_CONFIG };
  }
}

export function saveAIEngineConfig(config: AIEngineConfig): void {
  try {
    localStorage.setItem(AI_ENGINE_STORAGE_KEY, JSON.stringify(config));
  } catch {
    // Ignore storage quota issues in restricted browsers
  }
}

/**
 * Validates and normalizes a user-provided local LLM base URL (http/https only).
 */
export function normalizeLocalLlmBaseUrl(rawUrl: string): { ok: true; url: string } | { ok: false; error: string } {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return { ok: false, error: 'Introduce una dirección URL (por ejemplo, http://localhost:1234).' };
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return { ok: false, error: 'Solo se permiten direcciones http:// o https://.' };
    }
    const cleanPath = parsed.pathname.replace(/\/+$/, '').replace(/\/v1$/, '');
    return { ok: true, url: `${parsed.origin}${cleanPath}` };
  } catch {
    return { ok: false, error: 'La dirección URL no tiene un formato válido.' };
  }
}

/**
 * Splits a streaming or completed workshop response into the visible Markdown reply
 * and the optional raw proposals JSON block, hiding partial delimiter prefixes while streaming.
 */
export function splitStreamedWorkshopOutput(raw: string): {
  visibleReply: string;
  proposalsRaw: string | null;
  inProposalsSection: boolean;
} {
  const markerIdx = raw.indexOf(PROPOSALS_START_MARKER);
  if (markerIdx !== -1) {
    const visibleReply = raw.slice(0, markerIdx).trimEnd();
    const afterStart = raw.slice(markerIdx + PROPOSALS_START_MARKER.length);
    const endIdx = afterStart.indexOf(PROPOSALS_END_MARKER);
    const proposalsRaw = (endIdx !== -1 ? afterStart.slice(0, endIdx) : afterStart).trim();
    return { visibleReply, proposalsRaw, inProposalsSection: true };
  }

  // Prevent partial marker flash (e.g. "<<<PROP") at the end of a live stream chunk
  const tailCheckStart = Math.max(0, raw.length - PROPOSALS_START_MARKER.length);
  for (let i = tailCheckStart; i < raw.length; i++) {
    const suffix = raw.slice(i);
    if (PROPOSALS_START_MARKER.startsWith(suffix)) {
      return {
        visibleReply: raw.slice(0, i).trimEnd(),
        proposalsRaw: null,
        inProposalsSection: false,
      };
    }
  }

  return { visibleReply: raw, proposalsRaw: null, inProposalsSection: false };
}

export interface RawProposalPayload {
  kind?: AIProposal['kind'];
  title?: string;
  summary?: string;
  content?: string;
  targetCategory?: string;
  metadata?: AIProposal['metadata'];
}

const ALLOWED_KINDS = new Set<AIProposal['kind']>([
  'entry',
  'name',
  'event',
  'chapter_draft',
  'task',
  'note',
]);

/**
 * Safely parses optional structured proposals from the delimited trailing block.
 * Never throws on malformed local-model JSON; returns an empty array instead.
 */
export function extractProposalsFromOutput(raw: string): {
  reply: string;
  proposals: RawProposalPayload[];
} {
  const { visibleReply, proposalsRaw } = splitStreamedWorkshopOutput(raw);
  if (!proposalsRaw) {
    return { reply: visibleReply.trim(), proposals: [] };
  }

  // Strip optional markdown code fences if a local model wrapped the JSON
  const cleaned = proposalsRaw
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();

  try {
    const parsed = JSON.parse(cleaned);
    const list: unknown[] = Array.isArray(parsed)
      ? parsed
      : parsed && typeof parsed === 'object' && Array.isArray((parsed as { proposals?: unknown[] }).proposals)
      ? ((parsed as { proposals: unknown[] }).proposals)
      : [];

    const valid: RawProposalPayload[] = [];
    for (const item of list) {
      if (!item || typeof item !== 'object') continue;
      const obj = item as Record<string, unknown>;
      const title = typeof obj.title === 'string' ? obj.title.trim() : '';
      const content = typeof obj.content === 'string' ? obj.content.trim() : '';
      if (!title && !content) continue;

      const rawKind = typeof obj.kind === 'string' ? obj.kind : 'note';
      const kind: AIProposal['kind'] = ALLOWED_KINDS.has(rawKind as AIProposal['kind'])
        ? (rawKind as AIProposal['kind'])
        : 'note';

      const metaObj =
        obj.metadata && typeof obj.metadata === 'object'
          ? (obj.metadata as Record<string, unknown>)
          : undefined;

      valid.push({
        kind,
        title: title || 'Propuesta sin título',
        summary: typeof obj.summary === 'string' ? obj.summary.trim() : '',
        content: content || (typeof obj.summary === 'string' ? obj.summary.trim() : ''),
        targetCategory: typeof obj.targetCategory === 'string' ? obj.targetCategory.trim() : undefined,
        metadata: metaObj
          ? {
              pronunciation: typeof metaObj.pronunciation === 'string' && metaObj.pronunciation.trim() ? metaObj.pronunciation.trim() : undefined,
              originCulture: typeof metaObj.originCulture === 'string' && metaObj.originCulture.trim() ? metaObj.originCulture.trim() : undefined,
              toneNotes: typeof metaObj.toneNotes === 'string' && metaObj.toneNotes.trim() ? metaObj.toneNotes.trim() : undefined,
              dateLabel: typeof metaObj.dateLabel === 'string' && metaObj.dateLabel.trim() ? metaObj.dateLabel.trim() : undefined,
              targetPartTitle: typeof metaObj.targetPartTitle === 'string' && metaObj.targetPartTitle.trim() ? metaObj.targetPartTitle.trim() : undefined,
            }
          : undefined,
      });
    }

    return { reply: visibleReply.trim(), proposals: valid };
  } catch {
    return { reply: visibleReply.trim(), proposals: [] };
  }
}

export interface ProbeResult {
  ok: boolean;
  models: string[];
  message: string;
}

/**
 * Probes an LM Studio or Ollama server directly from the browser and returns detected model IDs.
 */
export async function probeLocalLlmServer(
  provider: 'lmstudio' | 'ollama',
  rawBaseUrl: string
): Promise<ProbeResult> {
  const norm = normalizeLocalLlmBaseUrl(rawBaseUrl);
  if (!norm.ok) {
    return { ok: false, models: [], message: norm.error };
  }

  const baseUrl = norm.url;
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 5000);

  try {
    // Try OpenAI-compatible /v1/models first (supported by both LM Studio and modern Ollama)
    const resp = await fetch(`${baseUrl}/v1/models`, {
      method: 'GET',
      signal: controller.signal,
    });
    if (resp.ok) {
      const json = (await resp.json()) as { data?: Array<{ id?: string }> };
      const models = (json.data || [])
        .map((m) => (typeof m.id === 'string' ? m.id : ''))
        .filter(Boolean);
      return {
        ok: true,
        models,
        message:
          models.length > 0
            ? `Conectado · ${models.length} ${models.length === 1 ? 'modelo detectado' : 'modelos detectados'}.`
            : 'Conectado, pero no hay modelos cargados todavía en el servidor local.',
      };
    }

    // Fallback for Ollama native /api/tags
    if (provider === 'ollama') {
      const tagsResp = await fetch(`${baseUrl}/api/tags`, {
        method: 'GET',
        signal: controller.signal,
      });
      if (tagsResp.ok) {
        const json = (await tagsResp.json()) as { models?: Array<{ name?: string }> };
        const models = (json.models || [])
          .map((m) => (typeof m.name === 'string' ? m.name : ''))
          .filter(Boolean);
        return {
          ok: true,
          models,
          message:
            models.length > 0
              ? `Conectado a Ollama · ${models.length} ${models.length === 1 ? 'modelo disponible' : 'modelos disponibles'}.`
              : 'Conectado a Ollama, pero no se encontraron modelos instalados.',
        };
      }
    }

    return {
      ok: false,
      models: [],
      message: `El servidor respondió con estado ${resp.status}. Verifica la URL y que el servidor local esté iniciado.`,
    };
  } catch {
    const hint =
      provider === 'lmstudio'
        ? 'No se pudo conectar con LM Studio. Asegúrate de iniciar el Local Server y activar "Enable CORS" en LM Studio.'
        : 'No se pudo conectar con Ollama. Asegúrate de que Ollama esté abierto y lanzado con OLLAMA_ORIGINS=* (o desde tu navegador local).';
    return { ok: false, models: [], message: hint };
  } finally {
    window.clearTimeout(timeout);
  }
}

export interface StreamWorkshopParams {
  config: AIEngineConfig;
  mode: WorkshopMode;
  message: string;
  history: Array<{ role: 'user' | 'assistant'; text: string }>;
  projectContext: string;
  signal?: AbortSignal;
  onTextUpdate: (visibleReply: string, receivingProposals: boolean) => void;
}

export interface StreamWorkshopResult {
  reply: string;
  proposals: RawProposalPayload[];
}

/**
 * Streams a workshop response from either Gemini (server SSE) or a local OpenAI-compatible server
 * (LM Studio / Ollama directly from the browser).
 */
export async function streamWorkshopReply(
  params: StreamWorkshopParams
): Promise<StreamWorkshopResult> {
  const { config, mode, message, history, projectContext, signal, onTextUpdate } = params;

  if (config.provider === 'gemini') {
    const resp = await fetch('/api/ai/workshop/stream', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        mode,
        message,
        history,
        projectContext,
        speedPreset: config.geminiSpeed,
      }),
      signal,
    });

    if (!resp.ok) {
      let errMsg = 'No se pudo completar la consulta con Gemini.';
      try {
        const errData = (await resp.json()) as { error?: string };
        if (errData.error) errMsg = errData.error;
      } catch {
        // fallback message
      }
      throw new Error(errMsg);
    }

    if (!resp.body) {
      throw new Error('El servidor no abrió el canal de respuesta en vivo.');
    }

    let rawFull = '';
    const reader = resp.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';

    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });

      const events = buffer.split('\n\n');
      buffer = events.pop() ?? '';

      for (const evt of events) {
        const lines = evt.split('\n');
        for (const line of lines) {
          if (!line.startsWith('data:')) continue;
          const payloadStr = line.slice(5).trim();
          if (!payloadStr) continue;
          let payload: { type?: string; text?: string; error?: string };
          try {
            payload = JSON.parse(payloadStr);
          } catch {
            continue;
          }
          if (payload.type === 'error') {
            throw new Error(payload.error || 'Error durante la generación con Gemini.');
          }
          if (payload.type === 'delta' && payload.text) {
            rawFull += payload.text;
            const split = splitStreamedWorkshopOutput(rawFull);
            onTextUpdate(split.visibleReply, split.inProposalsSection);
          }
        }
      }
    }

    const extracted = extractProposalsFromOutput(rawFull);
    if (!extracted.reply) {
      throw new Error('El asistente no devolvió contenido en esta respuesta.');
    }
    return extracted;
  }

  // Local LLM: LM Studio or Ollama (OpenAI-compatible /v1/chat/completions with stream: true)
  const rawBaseUrl = config.provider === 'lmstudio' ? config.lmStudioUrl : config.ollamaUrl;
  const modelName =
    config.provider === 'lmstudio' ? config.lmStudioModel.trim() : config.ollamaModel.trim();

  const norm = normalizeLocalLlmBaseUrl(rawBaseUrl);
  if (!norm.ok) {
    throw new Error(norm.error);
  }
  if (config.provider === 'ollama' && !modelName) {
    throw new Error('Indica el nombre del modelo de Ollama (por ejemplo, qwen2.5:7b o llama3.2).');
  }

  const modeRule = LOCAL_MODE_INSTRUCTIONS[mode] || LOCAL_MODE_INSTRUCTIONS.explorar;
  const systemMessage = `${SHARED_WORKSHOP_STREAM_SYSTEM_PROMPT}\n\n${modeRule}\n\n=== CONTEXTO DEL PROYECTO ===\n${projectContext}`;

  const messages: Array<{ role: 'system' | 'user' | 'assistant'; content: string }> = [
    { role: 'system', content: systemMessage },
    ...history.slice(-6).map((m) => ({
      role: m.role,
      content: m.text,
    })),
    { role: 'user', content: message.trim() },
  ];

  const requestBody: Record<string, unknown> = {
    messages,
    stream: true,
    temperature: 0.7,
  };
  if (modelName) {
    requestBody.model = modelName;
  }

  let resp: Response;
  try {
    resp = await fetch(`${norm.url}/v1/chat/completions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(requestBody),
      signal,
    });
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw err;
    }
    const hint =
      config.provider === 'lmstudio'
        ? 'No se pudo conectar con LM Studio. Comprueba que el Local Server esté activo y con CORS habilitado.'
        : 'No se pudo conectar con Ollama. Comprueba que Ollama esté ejecutándose con OLLAMA_ORIGINS=*.';
    throw new Error(hint);
  }

  if (!resp.ok) {
    const errText = await resp.text().catch(() => '');
    throw new Error(
      `El servidor local devolvió error ${resp.status}${errText ? `: ${errText.slice(0, 180)}` : '.'}`
    );
  }

  if (!resp.body) {
    const fallbackJson = (await resp.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const fullText = fallbackJson.choices?.[0]?.message?.content || '';
    const extracted = extractProposalsFromOutput(fullText);
    onTextUpdate(extracted.reply, false);
    return extracted;
  }

  let rawFull = '';
  const reader = resp.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';

  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });

    const lines = buffer.split('\n');
    buffer = lines.pop() ?? '';

    for (const rawLine of lines) {
      const line = rawLine.trim();
      if (!line.startsWith('data:')) continue;
      const dataStr = line.slice(5).trim();
      if (!dataStr || dataStr === '[DONE]') continue;
      try {
        const chunk = JSON.parse(dataStr) as {
          choices?: Array<{ delta?: { content?: string } }>;
        };
        const piece = chunk.choices?.[0]?.delta?.content;
        if (piece) {
          rawFull += piece;
          const split = splitStreamedWorkshopOutput(rawFull);
          onTextUpdate(split.visibleReply, split.inProposalsSection);
        }
      } catch {
        // Ignore non-JSON keepalive lines
      }
    }
  }

  const extracted = extractProposalsFromOutput(rawFull);
  if (!extracted.reply) {
    throw new Error('El modelo local no devolvió texto. Verifica que el modelo esté cargado.');
  }
  return extracted;
}
