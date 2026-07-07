/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

// DB & Auth Imports
import { requireAuth, AuthRequest } from "./src/middleware/auth.ts";
import { getOrCreateUser } from "./src/db/users.ts";
import { getNotesForCampaign, addAgentNote, deleteAgentNote, getNotesForAgent } from "./src/db/notes.ts";

dotenv.config();

const PORT = 3000;
const app = express();

app.use(express.json());

// API: Authentication registration endpoint
app.post("/api/auth/register", requireAuth, async (req: AuthRequest, res) => {
  try {
    const uid = req.user?.uid;
    const email = req.user?.email || "";
    if (!uid) {
      return res.status(400).json({ error: "Identificador de usuario inválido." });
    }
    const dbUser = await getOrCreateUser(uid, email);
    res.json({ user: dbUser });
  } catch (error: any) {
    console.error("Error al registrar supervisor en BD:", error);
    res.status(500).json({ error: "Error al sincronizar cuenta de supervisor en base de datos." });
  }
});

// API: Get feedback notes and action plans for a specific campaign/segment
app.get("/api/notes", requireAuth, async (req: AuthRequest, res) => {
  try {
    const campaign = req.query.campaign as string;
    const segment = req.query.segment as string;
    if (!campaign || !segment) {
      return res.status(400).json({ error: "Faltan los parámetros 'campaign' o 'segment'." });
    }
    const notes = await getNotesForCampaign(campaign, segment);
    res.json({ notes });
  } catch (error: any) {
    console.error("Error al obtener notas:", error);
    res.status(500).json({ error: "Error al recuperar anotaciones de la campaña." });
  }
});

// API: Get feedback timeline for a specific agent
app.get("/api/notes/agent/:agentUsuario", requireAuth, async (req: AuthRequest, res) => {
  try {
    const { agentUsuario } = req.params;
    if (!agentUsuario) {
      return res.status(400).json({ error: "Falta el código del agente." });
    }
    const notes = await getNotesForAgent(agentUsuario);
    res.json({ notes });
  } catch (error: any) {
    console.error("Error al obtener notas de agente:", error);
    res.status(500).json({ error: "Error al recuperar el historial del agente." });
  }
});

// API: Add/save feedback note and mitigation plan for an agent
app.post("/api/notes/add", requireAuth, async (req: AuthRequest, res) => {
  try {
    const uid = req.user?.uid;
    const email = req.user?.email || "";
    if (!uid) {
      return res.status(401).json({ error: "No autorizado." });
    }
    
    // Register/get database user
    const dbUser = await getOrCreateUser(uid, email);
    if (!dbUser) {
      return res.status(404).json({ error: "Supervisor no registrado." });
    }

    const { agentUsuario, agentName, campaign, segment, note, actionPlan } = req.body;
    if (!agentUsuario || !agentName || !campaign || !segment || !note) {
      return res.status(400).json({ error: "Faltan campos obligatorios para registrar la nota." });
    }

    const newNote = await addAgentNote(
      dbUser.id,
      agentUsuario,
      agentName,
      campaign,
      segment,
      note,
      actionPlan || null
    );
    res.json({ note: newNote });
  } catch (error: any) {
    console.error("Error al agregar nota de agente:", error);
    res.status(500).json({ error: "Error al guardar observación en base de datos." });
  }
});

// API: Delete feedback note
app.delete("/api/notes/delete/:id", requireAuth, async (req: AuthRequest, res) => {
  try {
    const uid = req.user?.uid;
    const email = req.user?.email || "";
    if (!uid) {
      return res.status(401).json({ error: "No autorizado." });
    }

    const dbUser = await getOrCreateUser(uid, email);
    if (!dbUser) {
      return res.status(404).json({ error: "Supervisor no registrado." });
    }

    const noteId = parseInt(req.params.id);
    if (isNaN(noteId)) {
      return res.status(400).json({ error: "ID de nota inválido." });
    }

    await deleteAgentNote(noteId, dbUser.id);
    res.json({ success: true });
  } catch (error: any) {
    console.error("Error al eliminar nota:", error);
    res.status(500).json({ error: "Error al borrar la anotación de la base de datos." });
  }
});

// Initialize Gemini SDK with telemetry header
const getGeminiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.warn("WARNING: GEMINI_API_KEY is not defined. AI Chat functions will return a fallback warning.");
    return null;
  }
  return new GoogleGenAI({
    apiKey: apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
};

const ai = getGeminiClient();


// API: chat with Gemini about the OJT Dashboard & Database
app.post("/api/chat", async (req, res) => {
  try {
    const { messages, contextData } = req.body;
    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: "El cuerpo de la solicitud debe incluir un array de mensajes." });
    }

    if (!ai) {
      return res.json({
        text: "⚠️ **Servicio AI en Modo de Demostración**\n\nNo se detectó una clave de API `GEMINI_API_KEY` en los secretos del entorno. Para habilitar las respuestas de IA en tiempo real, configura la clave en **Settings > Secrets**.\n\n*Nota: El dashboard y sus filtros locales siguen funcionando de manera completamente interactiva.*"
      });
    }

    // Get the user's latest query
    const lastUserMessage = messages[messages.length - 1];
    if (!lastUserMessage || lastUserMessage.role !== "user") {
      return res.status(400).json({ error: "El último mensaje debe ser del usuario." });
    }

    // Prepare system instructions with rich context about the call center campaign OJT data
    const systemInstruction = `
Eres un Consultor Experto en Operaciones de Call Center y Entrenamiento (OJT) para CLARO POSTPAGO.
Tu tarea es analizar el estado de capacitación de los agentes, mermas, deserciones, y proyecciones diarias basándote en los datos que te proveemos.
Habla en español de manera profesional, clara, objetiva y estructurada.

Aquí está el contexto operativo:
- **Campaña**: Claro Postpago Perú (Semana SEM24, Periodo Junio 2026).
- **Grupos en Entrenamiento (GPE/GPR)**: GPE-2026044-1, GPE-2026044-2, GPR-2026002, GPR-2026003.
- **Formadores**: Karol Xiomara Rumino Pelaez y Danilo Aldair Velasquez Tesen.
- **Mermas Críticas (Bajas)**: Varios agentes han sido cesados durante teoría y OJT. Los motivos principales son "Familiar", "Facilidades Técnicas" (problemas con internet, PC o herramientas de teletrabajo), "Viaje", "Oferta Laboral", "Black List Cliente" y "Salud".
- **Conceptos de OJT**:
  - 'Dia Conexion OJT' representa cuántos días el agente se ha conectado a los sistemas para tomar llamadas reales.
  - Las proyecciones ('Proy Dia 1', 'Proy Dia 2', etc.) determinan si el agente es 'Aprobado', 'Desaprobado' o 'Pendiente'.
  - Una merma alta en los primeros días de OJT genera "Fuga de Talento" y aumenta los costos de reclutamiento.

Datos actuales del Dashboard e Histórico seleccionados por el usuario:
${JSON.stringify(contextData || {}, null, 2)}

Por favor, responde la consulta del usuario de forma analítica y proactiva, usando viñetas legibles. Aconseja sobre estrategias para mitigar mermas (por ejemplo, validar facilidades técnicas antes de contratar en teletrabajo o mejorar el soporte de los formadores).
`;

    // Construct history for conversation
    // We filter down to the last few messages to stay within limits
    const chatHistory = messages.slice(0, -1).map(msg => ({
      role: msg.role === "user" ? "user" : "model",
      parts: [{ text: msg.text }]
    }));

    // Start a chat session or perform generateContent
    // Since we want to use the conversation history, we can pass it or use simple content list.
    // In @google/genai, ai.models.generateContent accepts contents array.
    const contentsPayload = [
      ...chatHistory,
      { role: "user", parts: [{ text: lastUserMessage.text }] }
    ];

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: contentsPayload as any,
      config: {
        systemInstruction: systemInstruction,
        temperature: 0.7,
      }
    });

    res.json({ text: response.text });
  } catch (error: any) {
    console.error("Error en endpoint /api/chat:", error);
    res.status(500).json({ error: "Ocurrió un error al procesar el análisis de IA: " + error.message });
  }
});

// Serve Vite build outputs or mount Vite middleware for development
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    console.log("Starting server in DEVELOPMENT mode with Vite middleware...");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    console.log("Starting server in PRODUCTION mode...");
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
