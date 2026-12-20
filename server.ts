import "dotenv/config";
import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === "production";

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    throw new Error(
      "No se encontró una clave válida de Gemini en el servidor. Configura GEMINI_API_KEY en Settings > Secrets."
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { "User-Agent": "aistudio-build" } },
  });
}

const MODE_INSTRUCTIONS: Record<string, string> = {
  explorar:
    "Modo: Explorar una idea. Ayuda a desdoblar posibilidades, consecuencias e interdependencias sin cerrar decisiones por la autora.",
  personaje:
    "Modo: Desarrollar un personaje. Trabaja identidad, contradicciones, deseos, miedos, secretos y vínculos poco a poco sin inventar toda la biografía de golpe.",
  lugar_cultura:
    "Modo: Trabajar un lugar o cultura. Explora contexto, tensiones internas, costumbres o geografía evitando clichés planos.",
  cronologia:
    "Modo: Ordenar la cronología. Revisa secuencias, causas, consecuencias, intervalos y posibles desajustes temporales.",
  nombres:
    "Modo: Proponer nombres. Ofrece opciones variadas explicando el tono, sonoridad y facilidad de pronunciación. Nunca asignes ni confirmes un nombre definitivo; respeta etiquetas descriptivas temporales si la autora prefiere dejarlo sin nombre.",
  coherencia:
    "Modo: Revisar coherencia. Señala posibles contradicciones entre hechos, conocimientos de personajes, fechas, distancias o reglas, indicando los elementos implicados y alternativas sin cambiar el canon.",
  fragmento:
    "Modo: Escribir o editar un fragmento. Conserva la voz directa, personal y emocional del texto original. Entrega un fragmento breve y revisable como propuesta, sin sobrescribir nada.",
  resumir:
    "Modo: Resumir información existente. Sintetiza únicamente el material registrado diferenciando claramente qué es CONFIRMADO, PROVISIONAL, PROPUESTA, INCÓGNITA o EN CONFLICTO.",
};

const WORKSHOP_SYSTEM_PROMPT = `Eres la compañera editorial y asistente de worldbuilding dentro de "Atlas de Historia".
Reglas obligatorias:
1. Trabaja en español, con tono claro, cercano, editorial y respetuoso de la dirección creativa de la autora.
2. NUNCA hables de videojuegos, juegos de rol, RPG, mecánicas, niveles, motores, estadísticas de juego ni desarrollo de software.
3. Trabaja por partes pequeñas y acotadas. Haz UNA SOLA pregunta concreta al final de tu respuesta.
4. Diferencia explícitamente los estados del canon usando estas etiquetas exactas en mayúsculas cuando corresponda: CONFIRMADO, PROVISIONAL, PROPUESTA, INCÓGNITA, DESCARTADO y EN CONFLICTO.
5. Nunca conviertas tus sugerencias en canon confirmado ni afirmes que un cambio ya se aplicó.
6. Cuando un dato no exista en el contexto del proyecto, dilo claramente en vez de inventarlo como hecho.
7. Formato de "reply": usa párrafos breves y limpios, un subtítulo ### si ayuda a ordenar el foco, listas con guiones (- ) para comparar opciones o consecuencias, y cierra SIEMPRE con un último párrafo que empiece por "**Siguiente decisión:** " seguido de tu única pregunta.
8. Si ofreces contenido concreto reutilizable (una ficha nueva o ajuste, una opción de nombre, un acontecimiento cronológico, un borrador breve de fragmento o una tarea concreta), inclúyelo en el arreglo "proposals" para que aparezca como tarjeta de propuesta revisable por la autora. Si solo estás conversando o preguntando, devuelve "proposals": [].`;

const WORKSHOP_SCHEMA = {
  type: "object",
  properties: {
    reply: {
      type: "string",
      description:
        "Respuesta editorial en español respetando el límite de una sola pregunta al final y diferenciando estados del canon.",
    },
    proposals: {
      type: "array",
      description:
        "Tarjetas opcionales de propuestas revisables que la autora puede aceptar, editar, descartar o dejar pendientes.",
      items: {
        type: "object",
        properties: {
          kind: {
            type: "string",
            enum: ["entry", "name", "event", "chapter_draft", "task", "note"],
          },
          title: { type: "string" },
          summary: { type: "string" },
          content: { type: "string" },
          targetCategory: { type: "string" },
          metadata: {
            type: "object",
            properties: {
              pronunciation: { type: "string" },
              originCulture: { type: "string" },
              toneNotes: { type: "string" },
              dateLabel: { type: "string" },
              targetPartTitle: { type: "string" },
            },
          },
        },
        required: ["kind", "title", "summary", "content"],
      },
    },
  },
  required: ["reply", "proposals"],
};

const EXTRACT_SCHEMA = {
  type: "object",
  properties: {
    summary: {
      type: "string",
      description: "Breve resumen de qué elementos se identificaron en el texto fuente.",
    },
    proposals: {
      type: "array",
      items: {
        type: "object",
        properties: {
          kind: {
            type: "string",
            enum: ["entry", "name", "event", "task"],
          },
          title: { type: "string" },
          summary: { type: "string" },
          content: { type: "string" },
          targetCategory: { type: "string" },
          suggestedStatus: {
            type: "string",
            enum: ["PROPUESTA", "PROVISIONAL", "INCOGNITA"],
          },
        },
        required: ["kind", "title", "summary", "content", "suggestedStatus"],
      },
    },
  },
  required: ["summary", "proposals"],
};

const PROPOSALS_START_MARKER = "<<<PROPUESTAS_JSON>>>";
const PROPOSALS_END_MARKER = "<<<FIN_PROPUESTAS>>>";

const SPEED_PRESET_MAP: Record<
  string,
  { model: string; thinkingLevel: "minimal" | "low" | "high" }
> = {
  ultrarrapido: { model: "gemini-3.5-flash-lite", thinkingLevel: "minimal" },
  rapido: { model: "gemini-helium", thinkingLevel: "low" },
  profundo: { model: "gemini-helium", thinkingLevel: "high" },
};

function resolveSpeedPreset(rawPreset: unknown) {
  const key = typeof rawPreset === "string" ? rawPreset : "rapido";
  return SPEED_PRESET_MAP[key] || SPEED_PRESET_MAP.rapido;
}

const WORKSHOP_STREAM_SYSTEM_PROMPT = `Eres la compañera editorial y asistente de worldbuilding dentro de "Atlas de Historia".
Reglas obligatorias:
1. Trabaja en español, con tono claro, cercano, editorial y respetuoso de la dirección creativa de la autora.
2. NUNCA hables de videojuegos, juegos de rol, RPG, mecánicas, niveles, motores, estadísticas de juego ni desarrollo de software.
3. Trabaja por partes pequeñas y acotadas. Haz UNA SOLA pregunta concreta al final de tu respuesta.
4. Diferencia explícitamente los estados del canon usando estas etiquetas exactas en mayúsculas cuando corresponda: CONFIRMADO, PROVISIONAL, PROPUESTA, INCÓGNITA, DESCARTADO y EN CONFLICTO.
5. Nunca conviertas tus sugerencias en canon confirmado ni afirmes que un cambio ya se aplicó.
6. Cuando un dato no exista en el contexto del proyecto, dilo claramente en vez de inventarlo como hecho.
7. Formato de tu respuesta: escribe directamente en Markdown editorial limpio (párrafos breves, un subtítulo ### si ayuda a ordenar el foco, listas con guiones "- ") y cierra SIEMPRE tu texto visible con un último párrafo que empiece por "**Siguiente decisión:** " seguido de tu única pregunta.
8. SOLO si ofreces contenido concreto reutilizable (una ficha nueva o ajuste, una opción de nombre, un acontecimiento cronológico, un borrador breve de fragmento o una tarea concreta), añade al final de todo (después de tu pregunta) un bloque exactamente así:
${PROPOSALS_START_MARKER}
[{"kind":"entry|name|event|chapter_draft|task|note","title":"Título breve","summary":"Resumen en una frase","content":"Desarrollo revisable","targetCategory":"Categoría opcional","metadata":{"pronunciation":"","originCulture":"","toneNotes":"","dateLabel":"","targetPartTitle":""}}]
${PROPOSALS_END_MARKER}
Si solo estás conversando o preguntando, NO incluyas el bloque ${PROPOSALS_START_MARKER}.`;

function buildWorkshopPromptInput(
  message: string,
  history: unknown,
  projectContext: unknown
): string {
  const historyBlock =
    Array.isArray(history) && history.length > 0
      ? history
          .slice(-6)
          .map(
            (m: { role?: string; text?: string }) =>
              `${m.role === "user" ? "Autora" : "Asistente"}: ${String(m.text ?? "").slice(0, 1800)}`
          )
          .join("\n\n")
      : "Sin mensajes previos en esta sesión.";

  const contextStr =
    typeof projectContext === "string"
      ? projectContext.slice(0, 16000)
      : JSON.stringify(projectContext ?? {}).slice(0, 16000);

  return [
    `=== CONTEXTO DEL PROYECTO ===\n${contextStr}`,
    `=== CONVERSACIÓN RECIENTE ===\n${historyBlock}`,
    `=== SOLICITUD ACTUAL DE LA AUTORA ===\n${message.trim()}`,
  ].join("\n\n");
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "2mb" }));

  app.get("/api/health", (_req, res) => {
    res.json({ ok: true });
  });

  app.post("/api/ai/workshop/stream", async (req, res) => {
    const { mode, message, history, projectContext, speedPreset } = req.body ?? {};
    if (!message || typeof message !== "string" || !message.trim()) {
      return res.status(400).json({ error: "Escribe una consulta o instrucción para el taller." });
    }

    let ai: GoogleGenAI;
    try {
      ai = getGeminiClient();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Clave de Gemini no disponible.";
      return res.status(500).json({ error: msg });
    }

    const preset = resolveSpeedPreset(speedPreset);
    const modeRule = MODE_INSTRUCTIONS[String(mode)] || MODE_INSTRUCTIONS.explorar;
    const promptInput = buildWorkshopPromptInput(message, history, projectContext);

    res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
    res.setHeader("Cache-Control", "no-cache, no-transform");
    res.setHeader("Connection", "keep-alive");
    res.setHeader("X-Accel-Buffering", "no");
    res.flushHeaders();

    let closed = false;
    req.on("close", () => {
      closed = true;
    });

    try {
      const stream = await ai.interactions.create({
        model: preset.model,
        input: promptInput,
        system_instruction: `${WORKSHOP_STREAM_SYSTEM_PROMPT}\n\n${modeRule}`,
        generation_config: {
          thinking_level: preset.thinkingLevel,
        },
        stream: true,
        store: false,
      });

      for await (const event of stream) {
        if (closed) break;
        if (event.event_type === "step.delta" && event.delta?.type === "text" && event.delta.text) {
          res.write(`data: ${JSON.stringify({ type: "delta", text: event.delta.text })}\n\n`);
        }
      }

      if (!closed) {
        res.write(`data: ${JSON.stringify({ type: "done" })}\n\n`);
        res.end();
      }
    } catch (err: unknown) {
      if (!closed) {
        const errMsg = err instanceof Error ? err.message : "Error al consultar Gemini.";
        res.write(`data: ${JSON.stringify({ type: "error", error: errMsg })}\n\n`);
        res.end();
      }
    }
  });

  app.post("/api/ai/workshop", async (req, res) => {
    try {
      const { mode, message, history, projectContext, speedPreset } = req.body ?? {};
      if (!message || typeof message !== "string" || !message.trim()) {
        return res.status(400).json({ error: "Escribe una consulta o instrucción para el taller." });
      }

      const ai = getGeminiClient();
      const preset = resolveSpeedPreset(speedPreset);
      const modeRule = MODE_INSTRUCTIONS[String(mode)] || MODE_INSTRUCTIONS.explorar;
      const promptInput = buildWorkshopPromptInput(message, history, projectContext);

      const interaction = await ai.interactions.create({
        model: preset.model,
        input: promptInput,
        system_instruction: `${WORKSHOP_SYSTEM_PROMPT}\n\n${modeRule}`,
        generation_config: {
          thinking_level: preset.thinkingLevel,
        },
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema: WORKSHOP_SCHEMA,
        },
        store: false,
      });

      const raw = interaction.output_text?.trim();
      if (!raw) {
        return res.status(502).json({ error: "El asistente no devolvió contenido en esta respuesta." });
      }

      const parsed = JSON.parse(raw);
      return res.json({
        reply: typeof parsed.reply === "string" ? parsed.reply : raw,
        proposals: Array.isArray(parsed.proposals) ? parsed.proposals : [],
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Error al consultar Gemini.";
      const status =
        message.includes("API_KEY_INVALID") || message.includes("PERMISSION_DENIED")
          ? 403
          : message.includes("RESOURCE_EXHAUSTED")
          ? 429
          : 500;
      return res.status(status).json({ error: message });
    }
  });

  app.post("/api/ai/extract", async (req, res) => {
    try {
      const { rawText, documentTitle } = req.body ?? {};
      if (!rawText || typeof rawText !== "string" || rawText.trim().length < 20) {
        return res.status(400).json({ error: "Proporciona un texto de referencia más amplio para extraer propuestas." });
      }

      const ai = getGeminiClient();
      const interaction = await ai.interactions.create({
        model: "gemini-helium",
        input: `Documento fuente: ${documentTitle || "Sin título"}\n\nTexto:\n${rawText.slice(0, 12000)}`,
        system_instruction:
          "Extrae fichas, nombres o acontecimientos mencionados explícitamente en el texto fuente como PROPUESTAS revisables en español. No inventes datos que no estén en el texto. Usa etiquetas descriptivas entre corchetes si un elemento no tiene nombre propio. Nunca marques nada como CONFIRMADO.",
        generation_config: {
          thinking_level: "low",
        },
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema: EXTRACT_SCHEMA,
        },
        store: false,
      });

      const raw = interaction.output_text?.trim();
      if (!raw) {
        return res.status(502).json({ error: "No se pudieron extraer propuestas del texto." });
      }
      const parsed = JSON.parse(raw);
      return res.json({
        summary: parsed.summary || "Propuestas extraídas del documento de referencia.",
        proposals: Array.isArray(parsed.proposals) ? parsed.proposals : [],
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Error al extraer propuestas con Gemini.";
      return res.status(500).json({ error: message });
    }
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, "dist");
    app.use(express.static(distDir));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distDir, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Atlas de Historia listening on http://localhost:${PORT}`);
  });
}

startServer();
