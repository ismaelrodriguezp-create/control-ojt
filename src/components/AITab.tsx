/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from "react";
import { ChatMessage, AgentProjection, DatabaseAgent } from "../types";
import { 
  Bot, 
  Send, 
  Sparkles, 
  ArrowRight, 
  HelpCircle,
  TrendingDown,
  Users,
  Target,
  FileText
} from "lucide-react";

export function AITab({ 
  dashboardAgents, 
  databaseAgents,
  currentSegment,
  currentCampaign
}: { 
  dashboardAgents: AgentProjection[]; 
  databaseAgents: DatabaseAgent[];
  currentSegment: string;
  currentCampaign: string;
}) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputMessage, setInputMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Update welcome message when campaign changes
  useEffect(() => {
    setMessages([
      {
        id: "welcome-message",
        role: "model",
        text: `¡Hola! Soy tu **Asistente AI de Operaciones OJT**. He analizado la estructura de tu dashboard y tu base de datos de agentes para la campaña de **${currentCampaign}** (${currentSegment}).\n\nPuedes hacerme cualquier pregunta técnica u operativa sobre mermas, desempeño de formadores, causas de deserción, o pedirme que elabore planes de acción específicos para reducir bajas en esta campaña.\n\n*Prueba haciendo clic en alguna de las preguntas sugeridas abajo o escribe tu propia consulta.*`,
        timestamp: new Date().toLocaleTimeString(),
      }
    ]);
  }, [currentCampaign, currentSegment]);

  // Auto scroll to bottom on new messages
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  // Handle message sending
  const sendMessage = async (text: string) => {
    if (!text.trim() || isLoading) return;

    const userMsg: ChatMessage = {
      id: `user-msg-${Date.now()}`,
      role: "user",
      text,
      timestamp: new Date().toLocaleTimeString()
    };

    setMessages(prev => [...prev, userMsg]);
    setInputMessage("");
    setIsLoading(true);

    try {
      // Send message to the backend API along with rich call center data context
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          messages: [...messages, userMsg],
          contextData: {
            dashboardSummary: {
              activeAgents: dashboardAgents.filter(a => a.estado === "ACTIVO").length,
              cesadoAgents: dashboardAgents.filter(a => a.estado === "CESADO").length,
              groups: Array.from(new Set(dashboardAgents.map(a => a.grupo))),
            },
            databaseSummary: {
              totalAgentsCount: databaseAgents.length,
              activeCount: databaseAgents.filter(a => a.ultEstado === "ACTIVO").length,
              cesadoCount: databaseAgents.filter(a => a.ultEstado === "CESADO").length,
              formadores: Array.from(new Set(databaseAgents.map(a => a.nombreFormador))),
              reasons: databaseAgents
                .filter(a => a.ultEstado === "CESADO" && a.motivoBaja)
                .map(a => a.motivoBaja)
            }
          }
        })
      });

      if (!response.ok) {
        throw new Error("La solicitud al servidor falló.");
      }

      const data = await response.json();
      
      const modelMsg: ChatMessage = {
        id: `model-msg-${Date.now()}`,
        role: "model",
        text: data.text,
        timestamp: new Date().toLocaleTimeString()
      };

      setMessages(prev => [...prev, modelMsg]);
    } catch (error: any) {
      console.error(error);
      const errorMsg: ChatMessage = {
        id: `err-msg-${Date.now()}`,
        role: "model",
        text: "❌ **Error Operativo**\n\nNo se pudo conectar con el motor de IA. Por favor, asegúrate de haber configurado tu `GEMINI_API_KEY` en los secretos de la aplicación (Menú **Settings > Secrets**).",
        timestamp: new Date().toLocaleTimeString()
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      sendMessage(inputMessage);
    }
  };

  const suggestedQuestions = [
    "¿Cuáles son las principales causas de baja en OJT?",
    "¿Qué formador tiene mayor tasa de deserción y por qué?",
    "Dame un plan para mitigar bajas por Facilidades Técnicas",
    "Analiza el grupo GPR-2026003"
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="ai_analysis_tab_container">
      {/* Left Column: Expert Written Diagnostic Analysis */}
      <div className="lg:col-span-7 bg-[#0F0F0F] p-6 rounded-xl border border-[#1F1F1F] shadow-xs space-y-6 overflow-y-auto max-h-[750px]" id="written_diagnostic_panel">
        <div className="border-b border-[#1F1F1F] pb-4 flex items-center space-x-2.5">
          <FileText className="text-blue-500 w-5 h-5" />
          <div>
            <h3 className="text-base font-bold text-white">ANÁLISIS DIAGNÓSTICO PROFESIONAL</h3>
            <p className="text-xs text-gray-400 mt-0.5">Informe exhaustivo de la operación de Claro Postpago (Junio 2026)</p>
          </div>
        </div>

        {/* Section 1 */}
        <div className="space-y-2.5">
          <h4 className="text-sm font-bold text-white flex items-center space-x-1.5">
            <span className="w-5 h-5 bg-blue-950/40 text-blue-400 border border-blue-900/30 rounded-full flex items-center justify-center font-mono text-xs font-bold">1</span>
            <span>Resumen Ejecutivo de la Operación</span>
          </h4>
          <p className="text-xs text-gray-300 leading-relaxed text-justify">
            Los datos analizados corresponden a la fase de **On-the-Job Training (OJT)** o entrenamiento en el puesto de trabajo para la campaña **Claro Postpago** de Claro Perú (Semana **SEM24**, Periodo **202606**). El OJT es el periodo de inducción crítica donde los nuevos agentes toman llamadas de clientes reales bajo supervisión estrecha de un formador o monitor de calidad. 
          </p>
          <p className="text-xs text-gray-300 leading-relaxed text-justify">
            La base de datos revela un **dimensionamiento inicial relevante**, pero con una fuga de talento (mermas) acentuada durante los primeros días de conexión, lo que impacta severamente en los costos de reclutamiento y en la meta de "Agentes Conectados" proyectada por Operaciones.
          </p>
        </div>

        {/* Section 2 */}
        <div className="space-y-2.5">
          <h4 className="text-sm font-bold text-white flex items-center space-x-1.5">
            <span className="w-5 h-5 bg-blue-950/40 text-blue-400 border border-blue-900/30 rounded-full flex items-center justify-center font-mono text-xs font-bold">2</span>
            <span>Análisis Crítico de Mermas y Fuga de Talento (Deserción)</span>
          </h4>
          <p className="text-xs text-gray-300 leading-relaxed text-justify">
            Al evaluar detenidamente la base de datos completa de los agentes (Segunda captura), identificamos que la tasa de deserción es sumamente desigual entre los formadores a cargo:
          </p>
          <ul className="list-disc pl-5 text-xs text-gray-300 space-y-1.5">
            <li>
              <strong className="text-white">Karol Xiomara Rumino Pelaez (Grupo GPE-2026044-1)</strong>: De 22 agentes iniciales bajo su tutela, 17 se mantienen <strong className="text-emerald-400">ACTIVOS</strong> y 5 están <strong className="text-rose-400">CESADOS</strong> (**22.7% de merma**).
            </li>
            <li>
              <strong className="text-white">Danilo Aldair Velasquez Tesen (Grupo GPE-2026044-2)</strong>: De 11 agentes iniciales, únicamente 6 permanecen <strong className="text-emerald-400">ACTIVOS</strong> y 5 están <strong className="text-rose-400">CESADOS</strong> (**45.4% de merma**). Esta tasa es alarmante y requiere intervención inmediata de la jefatura de capacitación.
            </li>
          </ul>
          <p className="text-xs text-gray-300 leading-relaxed text-justify">
            Los **Motivos de Baja** predominantes en los registros históricos se concentran en:
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
            <div className="p-3 bg-rose-950/20 rounded-lg border border-rose-900/30">
              <span className="text-xs font-bold text-rose-400 block">Familiar (4 bajas)</span>
              <span className="text-[11px] text-rose-300/80">Representa el principal detonante personal. Suele vincularse a desajustes en el horario laboral del call center o problemas domésticos.</span>
            </div>
            <div className="p-3 bg-amber-950/20 rounded-lg border border-amber-900/30">
              <span className="text-xs font-bold text-amber-400 block">Facilidades Técnicas (3 bajas)</span>
              <span className="text-[11px] text-amber-300/80">Asociado directamente al teletrabajo (WFH). Caídas de internet de banda ancha, deficiencias en el computador asignado o fallas en el software CRM de Claro.</span>
            </div>
          </div>
        </div>

        {/* Section 3 */}
        <div className="space-y-2.5">
          <h4 className="text-sm font-bold text-white flex items-center space-x-1.5">
            <span className="w-5 h-5 bg-blue-950/40 text-blue-400 border border-blue-900/30 rounded-full flex items-center justify-center font-mono text-xs font-bold">3</span>
            <span>Evaluación de Proyecciones y Calidad de OJT</span>
          </h4>
          <p className="text-xs text-gray-300 leading-relaxed text-justify">
            El dashboard interactivo (Primera captura) para el grupo seleccionado **GPR-2026003** revela una alarmante falta de gestión:
          </p>
          <ul className="list-disc pl-5 text-xs text-gray-300 space-y-1.5">
            <li>
              <strong className="text-white">Total Agente: 2</strong>. De los cuales uno está <strong className="text-emerald-400">ACTIVO</strong> (50.0%) y el otro <strong className="text-rose-400">CESADO</strong> (50.0%).
            </li>
            <li>
              <strong className="text-white">Conexión OJT</strong>: El agente activo tiene 2 días de conexión, pero el agente cesado figura en la categoría <strong className="text-white">"Sin gestión [Q=1] (50%)"</strong> en conexión. Es decir, se retiró antes de registrar llamadas.
            </li>
            <li>
              <strong className="text-white">Pre-Proyección Día 1 y Día 1-2</strong>: El agente activo figura como <strong className="text-white">Aprobado (50%)</strong>, lo que denota buen desempeño temprano. Sin embargo, el otro 50% es "Sin gestión".
            </li>
            <li>
              <strong className="text-white">Proyección OJT (3-5)</strong>: Muestra <strong className="text-rose-400">Cesado (50%)</strong> y <strong className="text-white">Sin Gestión (50%)</strong>, lo que significa que el agente activo requiere ser calificado en los próximos días para concretar su paso a Operaciones.
            </li>
          </ul>
        </div>

        {/* Section 4 */}
        <div className="space-y-2.5">
          <h4 className="text-sm font-bold text-white flex items-center space-x-1.5">
            <span className="w-5 h-5 bg-blue-950/40 text-blue-400 border border-blue-900/30 rounded-full flex items-center justify-center font-mono text-xs font-bold">4</span>
            <span>Plan de Acción Sugerido para Claro Postpago</span>
          </h4>
          <div className="p-4 bg-emerald-950/20 rounded-xl border border-emerald-900/30 space-y-3" id="suggested_action_plan">
            <div className="flex items-center space-x-2 text-emerald-400">
              <Target className="w-4.5 h-4.5" />
              <span className="font-bold text-xs uppercase tracking-wider">Estrategias de Mitigación Inmediata</span>
            </div>
            <ol className="list-decimal pl-4 text-xs text-emerald-300/90 space-y-2">
              <li>
                <strong>Auditoría Técnica Previa (Pre-hire Technical Audit)</strong>: Para evitar mermas por <em>"Facilidades Técnicas"</em>, obligar a una prueba de velocidad y latencia de internet de banda ancha (mínimo 30 Mbps y ping &lt; 20ms) y verificación física de la PC del candidato antes del día 1 de capacitación.
              </li>
              <li>
                <strong>Intervención de Jefatura en GPE-2026044-2</strong>: Auditar las dinámicas de clase del formador Danilo Aldair. Un 45% de merma sugiere un problema en el método de enseñanza, trato al personal, o falta de acompañamiento en las primeras llamadas.
              </li>
              <li>
                <strong>Módulo de Apoyo Familiar (Family Support)</strong>: Dado que "Familiar" es el motivo de mayor merma, afinar el filtrado de reclutamiento para asegurar que los postulantes comprendan el horario rotativo del call center y tengan una red de soporte en el hogar.
              </li>
            </ol>
          </div>
        </div>
      </div>

      {/* Right Column: Interactive Gemini Chatbot */}
      <div className="lg:col-span-5 bg-[#0F0F0F] rounded-xl border border-[#1F1F1F] shadow-xs flex flex-col h-[750px] justify-between overflow-hidden" id="interactive_ai_chat_panel">
        {/* Header */}
        <div className="p-5 border-b border-[#1F1F1F] bg-[#121212] flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <div className="p-1.5 bg-blue-600 text-white rounded-lg animate-pulse">
              <Bot className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-white">Asistente AI de OJT</h4>
              <p className="text-[10px] text-gray-500 font-mono">Gemini Flash • Contexto Operativo Activo</p>
            </div>
          </div>
          <Sparkles className="w-4 h-4 text-blue-500" />
        </div>

        {/* Message Area */}
        <div className="p-5 flex-1 overflow-y-auto space-y-4" id="chat_messages_area">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
              id={`message_wrapper_${msg.id}`}
            >
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-3 text-xs leading-relaxed ${
                  msg.role === "user"
                    ? "bg-blue-600 text-white rounded-tr-none"
                    : "bg-[#181818] border border-[#2A2A2A]/40 text-gray-200 rounded-tl-none whitespace-pre-line"
                }`}
              >
                {msg.text}
                <div
                  className={`text-[9px] mt-1.5 block ${
                    msg.role === "user" ? "text-blue-200" : "text-gray-500"
                  }`}
                >
                  {msg.timestamp}
                </div>
              </div>
            </div>
          ))}
          
          {isLoading && (
            <div className="flex justify-start" id="typing_indicator">
              <div className="bg-[#181818] border border-[#2A2A2A]/40 text-gray-500 rounded-2xl rounded-tl-none px-4 py-3 text-xs flex items-center space-x-1.5">
                <span className="w-1.5 h-1.5 bg-gray-500 rounded-full animate-bounce"></span>
                <span className="w-1.5 h-1.5 bg-gray-500 rounded-full animate-bounce [animation-delay:0.2s]"></span>
                <span className="w-1.5 h-1.5 bg-gray-500 rounded-full animate-bounce [animation-delay:0.4s]"></span>
              </div>
            </div>
          )}
          <div ref={chatEndRef} />
        </div>

        {/* Footer Area with Suggestions and Input */}
        <div className="p-4 bg-[#121212] border-t border-[#1F1F1F] space-y-3">
          {/* Quick Questions suggestion pills */}
          <div className="space-y-1.5">
            <span className="text-[10px] font-bold text-gray-500 flex items-center space-x-1">
              <HelpCircle className="w-3.5 h-3.5" />
              <span>Preguntas Sugeridas:</span>
            </span>
            <div className="flex flex-wrap gap-1.5 max-h-[110px] overflow-y-auto" id="suggestion_pills_list">
              {suggestedQuestions.map((q, idx) => (
                <button
                  key={idx}
                  id={`suggest_pill_${idx}`}
                  disabled={isLoading}
                  onClick={() => sendMessage(q)}
                  className="px-2.5 py-1 text-[10px] bg-[#181818] hover:bg-blue-950/30 border border-[#2A2A2A] text-gray-300 hover:text-blue-400 hover:border-blue-900/50 rounded-full text-left transition-all disabled:opacity-50"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>

          {/* Text Input area */}
          <div className="flex items-center space-x-2">
            <input
              type="text"
              id="chat_input_text"
              disabled={isLoading}
              placeholder="Hazme una pregunta sobre las mermas u OJT..."
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              onKeyDown={handleKeyPress}
              className="flex-1 bg-[#151515] border border-[#2A2A2A] text-white text-xs px-3 py-2 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 transition-all placeholder:text-gray-600 disabled:bg-[#1A1A1A]"
            />
            <button
              id="send_message_button"
              disabled={!inputMessage.trim() || isLoading}
              onClick={() => sendMessage(inputMessage)}
              className="p-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg transition-all disabled:bg-[#252525] disabled:text-gray-600 disabled:cursor-not-allowed"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
