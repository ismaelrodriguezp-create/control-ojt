/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo, useEffect } from "react";
import { DatabaseAgent } from "../types";
import { 
  Search, 
  Filter, 
  Users, 
  UserX, 
  AlertTriangle, 
  ShieldAlert,
  Download,
  Calendar,
  Briefcase,
  FileSpreadsheet,
  CloudLightning,
  RefreshCw,
  HelpCircle,
  CheckCircle
} from "lucide-react";

export function DatabaseTab({ 
  agents,
  agentsSheetsUrl = "",
  setAgentsSheetsUrl = () => {},
  isAgentsSyncing = false,
  agentsSyncError = null,
  agentsSyncSuccess = false,
  handleAgentsSheetsSync = async () => {},
  handleClearAgentsSheets = () => {},
  sheetsAgentsCount = 0
}: { 
  agents: DatabaseAgent[];
  agentsSheetsUrl?: string;
  setAgentsSheetsUrl?: (url: string) => void;
  isAgentsSyncing?: boolean;
  agentsSyncError?: string | null;
  agentsSyncSuccess?: boolean;
  handleAgentsSheetsSync?: (url: string) => Promise<void>;
  handleClearAgentsSheets?: () => void;
  sheetsAgentsCount?: number;
}) {
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [selectedGpe, setSelectedGpe] = useState<string>("Todos");
  const [selectedStatus, setSelectedStatus] = useState<string>("Todos");
  const [selectedFormador, setSelectedFormador] = useState<string>("Todos");

  // Reset filters when campaign/agents change
  useEffect(() => {
    setSelectedGpe("Todos");
    setSelectedStatus("Todos");
    setSelectedFormador("Todos");
  }, [agents]);

  // Filter lists
  const gpeList = useMemo(() => {
    return ["Todos", ...Array.from(new Set(agents.map(a => a.gpe)))];
  }, [agents]);

  const formadores = useMemo(() => {
    return ["Todos", ...Array.from(new Set(agents.map(a => a.nombreFormador)))];
  }, [agents]);

  // Filtered agents
  const filteredAgents = useMemo(() => {
    return agents.filter(agent => {
      const matchesSearch = 
        (agent.nombres + " " + agent.apPaterno + " " + agent.apMaterno).toLowerCase().includes(searchTerm.toLowerCase()) ||
        agent.usuario.toLowerCase().includes(searchTerm.toLowerCase()) ||
        agent.documento.includes(searchTerm);
      const matchesGpe = selectedGpe === "Todos" || agent.gpe === selectedGpe;
      const matchesStatus = selectedStatus === "Todos" || agent.ultEstado === selectedStatus;
      const matchesFormador = selectedFormador === "Todos" || agent.nombreFormador === selectedFormador;

      return matchesSearch && matchesGpe && matchesStatus && matchesFormador;
    });
  }, [searchTerm, selectedGpe, selectedStatus, selectedFormador, agents]);

  // Compute database-wide or filtered analytics
  const analytics = useMemo(() => {
    const total = filteredAgents.length;
    const activos = filteredAgents.filter(a => a.ultEstado === "ACTIVO").length;
    const cesados = filteredAgents.filter(a => a.ultEstado === "CESADO").length;
    const tasaDesercion = total > 0 ? (cesados / total) * 100 : 0;

    // Reason frequency mapping
    const reasonCounts: Record<string, number> = {};
    filteredAgents.forEach(agent => {
      if (agent.ultEstado === "CESADO" && agent.motivoBaja) {
        reasonCounts[agent.motivoBaja] = (reasonCounts[agent.motivoBaja] || 0) + 1;
      }
    });

    // Formador attrition performance (using full database to ensure fair baseline comparison)
    const formadorPerformance = Array.from(new Set(agents.map(a => a.nombreFormador))).map(name => {
      const formadorAgents = agents.filter(a => a.nombreFormador === name);
      const totalFormador = formadorAgents.length;
      const cesadosFormador = formadorAgents.filter(a => a.ultEstado === "CESADO").length;
      const rate = totalFormador > 0 ? (cesadosFormador / totalFormador) * 100 : 0;
      return {
        name,
        total: totalFormador,
        cesados: cesadosFormador,
        rate
      };
    });

    return {
      total,
      activos,
      cesados,
      tasaDesercion,
      reasons: Object.entries(reasonCounts).map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count),
      formadores: formadorPerformance
    };
  }, [filteredAgents, agents]);

  return (
    <div className="space-y-6" id="database_container">
      {/* Google Sheets Sync Panel for Agent Database */}
      <div className="bg-[#0F0F0F] rounded-xl border border-[#1F1F1F] overflow-hidden shadow-xs" id="agents_sheets_sync_widget">
        <div className="bg-[#151515] px-5 py-3.5 border-b border-[#1F1F1F] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-950/40 border border-emerald-900/30 flex items-center justify-center">
              <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
            </div>
            <div>
              <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                Sincronización de Base de Datos (Agentes)
                {sheetsAgentsCount > 0 ? (
                  <span className="inline-flex items-center px-2 py-0.5 rounded text-[9px] font-mono font-bold bg-emerald-950 text-emerald-400 border border-emerald-900/30">
                    LIVE • SHEETS ({sheetsAgentsCount})
                  </span>
                ) : (
                  <span className="inline-flex items-center px-2 py-0.5 rounded text-[9px] font-mono font-bold bg-blue-950 text-blue-400 border border-blue-900/30">
                    BASE LOCAL ({agents.length})
                  </span>
                )}
              </h3>
              <p className="text-[10px] text-gray-500 font-medium">Sincroniza el listado detallado de agentes directamente desde Google Sheets (GPE, Nombres, Formador, etc.)</p>
            </div>
          </div>
          {sheetsAgentsCount > 0 && (
            <button
              onClick={handleClearAgentsSheets}
              className="text-[10px] font-semibold text-red-400 hover:text-red-300 px-3 py-1 bg-[#1A1111] border border-red-900/20 rounded-md transition-colors cursor-pointer"
            >
              Desvincular Base de Datos
            </button>
          )}
        </div>

        <div className="p-4 bg-[#0F0F0F] space-y-3">
          <form 
            onSubmit={(e) => {
              e.preventDefault();
              handleAgentsSheetsSync(agentsSheetsUrl);
            }} 
            className="flex flex-col md:flex-row items-stretch gap-3"
          >
            <div className="flex-1 relative">
              <input
                type="text"
                placeholder="Pega el enlace o ID del Google Sheet de Agentes/Base de Datos (ej. https://docs.google.com/spreadsheets/d/...)"
                value={agentsSheetsUrl}
                onChange={(e) => setAgentsSheetsUrl(e.target.value)}
                disabled={isAgentsSyncing}
                className="w-full bg-[#121212] border border-[#222] text-gray-200 text-xs rounded-lg pl-3 pr-10 py-2.5 focus:outline-none focus:border-emerald-500 disabled:opacity-50 font-medium placeholder-gray-600 transition-colors"
              />
              <div className="absolute inset-y-0 right-3 flex items-center text-gray-600" title="La hoja debe incluir las columnas: Periodo_Inicio, SEGMENTO, SEMANA, USUARIO, DOCUMENTO, AP_PATERNO, AP_MATERNO, NOMBRES, CAMPAÑA, GPE, DOCUMENTO_FORMADOR, NOMBRE_FORMADOR, ULT_ESTADO, FECHA_INICIO, etc.">
                <HelpCircle className="w-4 h-4 cursor-help" />
              </div>
            </div>

            <button
              type="submit"
              disabled={isAgentsSyncing}
              className={`px-5 py-2.5 text-xs font-bold text-white rounded-lg transition-all shadow-sm flex items-center justify-center space-x-2 cursor-pointer ${
                isAgentsSyncing 
                  ? "bg-[#1C1C1C] text-gray-500 border border-[#2A2A2A]"
                  : sheetsAgentsCount > 0
                    ? "bg-emerald-600 hover:bg-emerald-500 shadow-emerald-950/20"
                    : "bg-blue-600 hover:bg-blue-500 shadow-blue-950/20"
              }`}
            >
              {isAgentsSyncing ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin text-gray-500" />
                  <span>Cargando Datos...</span>
                </>
              ) : sheetsAgentsCount > 0 ? (
                <>
                  <RefreshCw className="w-4 h-4" />
                  <span>Sincronizar Cambios</span>
                </>
              ) : (
                <>
                  <CloudLightning className="w-4 h-4" />
                  <span>Vincular Sheets</span>
                </>
              )}
            </button>
          </form>

          {/* Success feedback */}
          {agentsSyncSuccess && (
            <div className="p-3 bg-emerald-950/30 border border-emerald-900/35 rounded-lg flex items-center space-x-2.5 text-xs text-emerald-400 animate-fade-in">
              <CheckCircle className="w-4.5 h-4.5 text-emerald-500 shrink-0" />
              <div className="flex-1">
                <span className="font-bold text-white">Sincronización de Base de Datos Exitosa: </span>
                Se cargaron <strong className="text-emerald-300 font-mono">{sheetsAgentsCount} registros de agentes</strong> directamente desde tu Google Sheet en tiempo real.
              </div>
            </div>
          )}

          {/* Error feedback */}
          {agentsSyncError && (
            <div className="p-3 bg-red-950/30 border border-red-900/35 rounded-lg flex items-start space-x-2.5 text-xs text-red-400 animate-fade-in">
              <AlertTriangle className="w-4.5 h-4.5 text-red-500 shrink-0 mt-0.5" />
              <div className="flex-1">
                <span className="font-bold text-white">Error de Carga: </span>
                {agentsSyncError}
                <p className="text-[10px] text-gray-400 mt-1">Asegúrate de que el documento tenga los encabezados indicados y que hayas iniciado sesión de Google en el panel principal.</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Search and Advanced Filter Panel */}
      <div className="bg-[#0F0F0F] p-5 rounded-xl border border-[#1F1F1F] shadow-xs space-y-4" id="db_filter_panel">
        <div className="flex items-center justify-between border-b border-[#1F1F1F] pb-3">
          <div className="flex items-center space-x-2">
            <Filter className="text-blue-500 w-4 h-4" />
            <h4 className="text-sm font-bold text-white">Filtros y Búsqueda de Base de Datos</h4>
          </div>
          <span className="text-[11px] text-gray-500">Total registros filtrados: <strong className="text-white font-mono">{filteredAgents.length}</strong></span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4" id="filters_grid">
          {/* Text Search */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-gray-400">Buscar Agente</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="h-4 w-4 text-gray-500" />
              </span>
              <input
                type="text"
                id="db_search_input"
                placeholder="Nombre, usuario o documento..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9 pr-4 py-1.5 w-full text-xs rounded-lg border border-[#2A2A2A] focus:outline-none focus:ring-1 focus:ring-blue-500 bg-[#151515] text-white transition-all placeholder:text-gray-600"
              />
            </div>
          </div>

          {/* GPE group selector */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-gray-400">Grupo (GPE)</label>
            <select
              id="gpe_filter_select"
              value={selectedGpe}
              onChange={(e) => setSelectedGpe(e.target.value)}
              className="py-1.5 px-3 w-full text-xs rounded-lg border border-[#2A2A2A] focus:outline-none focus:ring-1 focus:ring-blue-500 bg-[#151515] text-white transition-all"
            >
              {gpeList.map(g => (
                <option key={g} value={g} className="bg-[#151515] text-white">{g}</option>
              ))}
            </select>
          </div>

          {/* Status selector */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-gray-400">Estado Final</label>
            <select
              id="status_filter_select"
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="py-1.5 px-3 w-full text-xs rounded-lg border border-[#2A2A2A] focus:outline-none focus:ring-1 focus:ring-blue-500 bg-[#151515] text-white transition-all"
            >
              <option value="Todos" className="bg-[#151515] text-white">Todos</option>
              <option value="ACTIVO" className="bg-[#151515] text-white">ACTIVO</option>
              <option value="CESADO" className="bg-[#151515] text-white">CESADO</option>
            </select>
          </div>

          {/* Formador selector */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-gray-400">Formador asignado</label>
            <select
              id="formador_filter_select"
              value={selectedFormador}
              onChange={(e) => setSelectedFormador(e.target.value)}
              className="py-1.5 px-3 w-full text-xs rounded-lg border border-[#2A2A2A] focus:outline-none focus:ring-1 focus:ring-blue-500 bg-[#151515] text-white transition-all"
            >
              {formadores.map(f => (
                <option key={f} value={f} className="bg-[#151515] text-white">{f}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Analytics Bento Grid for the Database */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" id="db_analytics_grid">
        {/* KPI: Attrition (Merma) Rate */}
        <div className="bg-[#121212] p-5 rounded-xl border border-[#1F1F1F] shadow-xs flex flex-col justify-between" id="db_kpi_attrition">
          <div>
            <h4 className="text-sm font-bold text-gray-300 mb-3">Tasa de Deserción (Mermas OJT)</h4>
            <div className="flex items-baseline space-x-2">
              <span className="text-4xl font-extrabold text-blue-500 font-mono">{analytics.tasaDesercion.toFixed(1)}%</span>
              <span className="text-xs text-gray-500">del total de {analytics.total} agentes</span>
            </div>
            
            <div className="mt-4 space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-gray-400">Agentes Activos:</span>
                <span className="font-bold text-emerald-400 font-mono">{analytics.activos}</span>
              </div>
              <div className="w-full bg-[#1A1A1A] h-1.5 rounded-full overflow-hidden">
                <div className="bg-emerald-500 h-full" style={{ width: `${analytics.total > 0 ? (analytics.activos / analytics.total) * 100 : 0}%` }}></div>
              </div>

              <div className="flex justify-between text-xs">
                <span className="text-gray-400">Agentes Cesados:</span>
                <span className="font-bold text-rose-400 font-mono">{analytics.cesados}</span>
              </div>
              <div className="w-full bg-[#1A1A1A] h-1.5 rounded-full overflow-hidden">
                <div className="bg-rose-500 h-full" style={{ width: `${analytics.total > 0 ? (analytics.cesados / analytics.total) * 100 : 0}%` }}></div>
              </div>
            </div>
          </div>

          <div className="mt-5 p-3 bg-[#1A1A1A] border border-[#2A2A2A]/50 rounded-lg flex items-start space-x-2.5 text-xs text-blue-400">
            <AlertTriangle className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" />
            <span>Una merma superior al 15% en fase de inducción u OJT genera un impacto operacional crítico en el dimensionamiento.</span>
          </div>
        </div>

        {/* Attrition reasons chart */}
        <div className="bg-[#121212] p-5 rounded-xl border border-[#1F1F1F] shadow-xs" id="db_attrition_reasons_chart">
          <h4 className="text-sm font-bold text-gray-300 mb-4">Principales Motivos de Baja</h4>
          {analytics.reasons.length > 0 ? (
            <div className="space-y-3">
              {analytics.reasons.map((reason, i) => (
                <div key={reason.name}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="font-medium text-gray-300">{reason.name}</span>
                    <span className="font-bold text-white font-mono">{reason.count} {reason.count === 1 ? "baja" : "bajas"}</span>
                  </div>
                  <div className="w-full bg-[#1A1A1A] h-2.5 rounded-full overflow-hidden">
                    <div 
                      className={`h-full rounded-full ${
                        i === 0 ? "bg-rose-500" : i === 1 ? "bg-amber-500" : "bg-gray-700"
                      }`}
                      style={{ width: `${(reason.count / analytics.cesados) * 100}%` }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="h-full flex items-center justify-center text-xs text-gray-500 py-8">
              No hay agentes cesados registrados en los filtros actuales.
            </div>
          )}
        </div>

        {/* Coach Attrition ranking */}
        <div className="bg-[#121212] p-5 rounded-xl border border-[#1F1F1F] shadow-xs flex flex-col justify-between" id="db_coach_ranking">
          <div>
            <h4 className="text-sm font-bold text-gray-300 mb-3">Tasa de Merma por Formador (Total Histórico)</h4>
            <div className="space-y-4 pt-1">
              {analytics.formadores.map(formador => (
                <div key={formador.name} className="p-3 rounded-lg bg-[#151515] border border-[#2A2A2A] space-y-2">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-bold text-white truncate max-w-[170px]">{formador.name}</span>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      formador.rate > 30 
                        ? "bg-rose-950/40 text-rose-400 border border-rose-900/30" 
                        : "bg-emerald-950/40 text-emerald-400 border border-emerald-900/30"
                    }`}>
                      {formador.rate.toFixed(1)}% Merma
                    </span>
                  </div>
                  <div className="flex justify-between text-[11px] text-gray-500 font-mono">
                    <span>Agentes: {formador.total}</span>
                    <span>Bajas: {formador.cesados}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
          
          <div className="mt-4 text-[10px] text-gray-500 flex items-center space-x-1">
            <ShieldAlert className="w-3.5 h-3.5 text-gray-500 shrink-0" />
            <span>Útil para evaluar y entrenar formadores con alta merma operativa.</span>
          </div>
        </div>
      </div>

      {/* Main Database Table View */}
      <div className="bg-[#0F0F0F] rounded-xl border border-[#1F1F1F] shadow-xs overflow-hidden" id="db_main_table_panel">
        <div className="p-5 border-b border-[#1F1F1F] flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-white">BASE DE DATOS COMPLETA DE ENTRENAMIENTO</h3>
            <p className="text-xs text-gray-400 mt-0.5">Visor de registros estructurados para auditorías de capacitación y retención de talento</p>
          </div>
          <button 
            onClick={() => alert("Simulación: Base de datos exportada en formato Excel (CSV) exitosamente.")}
            className="flex items-center space-x-1 px-3 py-1.5 border border-[#2A2A2A] text-gray-300 rounded-lg hover:bg-[#1A1A1A] bg-[#121212] transition-colors text-xs font-semibold"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Exportar CSV</span>
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse" id="db_agents_table">
            <thead>
              <tr className="bg-[#121212] border-b border-[#1F1F1F] text-[11px] font-bold text-gray-400 uppercase tracking-wider">
                <th className="px-4 py-3.5">Periodo</th>
                <th className="px-4 py-3.5">Segmento</th>
                <th className="px-4 py-3.5">Semana</th>
                <th className="px-4 py-3.5">GPE</th>
                <th className="px-4 py-3.5">Formador asignado</th>
                <th className="px-4 py-3.5">Usuario</th>
                <th className="px-4 py-3.5">Documento</th>
                <th className="px-4 py-3.5">Nombres del Agente</th>
                <th className="px-4 py-3.5">Estado Final</th>
                <th className="px-4 py-3.5">Fecha Inicio</th>
                <th className="px-4 py-3.5">Inicio OJT</th>
                <th className="px-4 py-3.5">Fecha Baja</th>
                <th className="px-4 py-3.5">Motivo Baja</th>
                <th className="px-4 py-3.5 text-center">Días Conex</th>
                <th className="px-4 py-3.5">Estado OJT</th>
                <th className="px-4 py-3.5">Demora Firma</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1F1F1F]/60 text-xs text-gray-300">
              {filteredAgents.length > 0 ? (
                filteredAgents.map((agent, index) => (
                  <tr key={`${agent.usuario}-${index}`} className="hover:bg-[#121212]/50 transition-colors">
                    <td className="px-4 py-3.5 font-mono text-gray-500">{agent.periodoInicio}</td>
                    <td className="px-4 py-3.5 font-semibold text-white">{agent.segmento}</td>
                    <td className="px-4 py-3.5 font-mono text-gray-500">{agent.semana}</td>
                    <td className="px-4 py-3.5 font-semibold font-mono text-blue-400">{agent.gpe}</td>
                    <td className="px-4 py-3.5 text-gray-300 font-medium whitespace-nowrap">{agent.nombreFormador}</td>
                    <td className="px-4 py-3.5 font-bold font-mono text-white">{agent.usuario}</td>
                    <td className="px-4 py-3.5 font-mono text-gray-500">{agent.documento}</td>
                    <td className="px-4 py-3.5 font-bold text-white whitespace-nowrap">{agent.apPaterno} {agent.apMaterno}, {agent.nombres}</td>
                    <td className="px-4 py-3.5">
                      <span className={`inline-flex px-2 py-0.5 rounded text-[10px] font-bold ${
                        agent.ultEstado === "ACTIVO" 
                          ? "bg-emerald-950/30 text-emerald-400 border border-emerald-900/30" 
                          : "bg-rose-950/30 text-rose-400 border border-rose-900/30"
                      }`}>
                        {agent.ultEstado}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 font-mono text-gray-400 whitespace-nowrap"><Calendar className="w-3 h-3 inline-block text-gray-600 mr-1" />{agent.fechaInicio}</td>
                    <td className="px-4 py-3.5 font-mono text-gray-400 whitespace-nowrap"><Calendar className="w-3 h-3 inline-block text-gray-600 mr-1" />{agent.fechaInicioOjt}</td>
                    <td className="px-4 py-3.5 font-mono text-rose-400 whitespace-nowrap font-semibold">
                      {agent.fechaBaja ? <><Calendar className="w-3 h-3 inline-block text-rose-950 mr-1" />{agent.fechaBaja}</> : "-"}
                    </td>
                    <td className="px-4 py-3.5">
                      {agent.motivoBaja ? (
                        <span className="inline-flex px-2 py-0.5 rounded text-[10px] font-semibold bg-rose-950/40 text-rose-300 border border-rose-900/30">
                          {agent.motivoBaja}
                        </span>
                      ) : "-"}
                    </td>
                    <td className="px-4 py-3.5 text-center font-bold font-mono text-white">{agent.diasConex}</td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-0.5 rounded text-[10px] font-semibold ${
                        agent.estadoOjt.includes("Cesado") 
                          ? "bg-gray-900 text-gray-400 border border-gray-800" 
                          : "bg-blue-950/30 text-blue-400 border border-blue-900/30"
                      }`}>
                        <Briefcase className="w-3 h-3 inline-block mr-1 text-gray-500" />
                        {agent.estadoOjt}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 font-mono text-gray-400">{agent.demoraFirma || "-"}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={16} className="text-center py-10 text-gray-500">
                    Ningún registro coincide con los filtros especificados.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="bg-[#121212] px-5 py-3.5 border-t border-[#1F1F1F] flex items-center justify-between text-xs text-gray-500">
          <div>
            Mostrando <span className="font-semibold text-white">{filteredAgents.length}</span> de <span className="font-semibold text-white">{agents.length}</span> registros totales
          </div>
          <div>
            * Los datos históricos de mermas se cruzan semanalmente con la base de datos de Capital Humano.
          </div>
        </div>
      </div>
    </div>
  );
}
