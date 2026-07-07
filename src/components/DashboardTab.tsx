/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo, useEffect } from "react";
import { AgentProjection, DashboardStats } from "../types";
import { useAuth } from "../context/AuthContext.tsx";
import { 
  Users, 
  UserCheck, 
  UserX, 
  Clock, 
  TrendingUp, 
  Search, 
  SlidersHorizontal,
  ChevronUp,
  ChevronDown,
  FileText,
  MessageSquare,
  Plus,
  Trash2,
  X,
  AlertCircle,
  Calendar
} from "lucide-react";

export function DashboardTab({ 
  agents, 
  campaign, 
  segment 
}: { 
  agents: AgentProjection[]; 
  campaign: string; 
  segment: string; 
}) {
  const { user, getAuthHeader } = useAuth();
  
  // DB Notes state
  const [selectedAgent, setSelectedAgent] = useState<AgentProjection | null>(null);
  const [agentNotes, setAgentNotes] = useState<any[]>([]);
  const [loadingNotes, setLoadingNotes] = useState<boolean>(false);
  const [newNote, setNewNote] = useState<string>("");
  const [newActionPlan, setNewActionPlan] = useState<string>("");
  const [savingNote, setSavingNote] = useState<boolean>(false);
  const [allCampaignNotes, setAllCampaignNotes] = useState<Record<string, any[]>>({});

  const [selectedGroup, setSelectedGroup] = useState<string>("Todos");
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [sortField, setSortField] = useState<keyof AgentProjection>("nombres");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");

  // Fetch all notes for the current campaign to show indicator tags
  const fetchCampaignNotes = async () => {
    if (!user) {
      setAllCampaignNotes({});
      return;
    }
    try {
      const headers = await getAuthHeader();
      const res = await fetch(`/api/notes?campaign=${encodeURIComponent(campaign)}&segment=${encodeURIComponent(segment)}`, {
        headers,
      });
      if (res.ok) {
        const data = await res.json();
        const grouped: Record<string, any[]> = {};
        data.notes.forEach((note: any) => {
          if (!grouped[note.agentUsuario]) {
            grouped[note.agentUsuario] = [];
          }
          grouped[note.agentUsuario].push(note);
        });
        setAllCampaignNotes(grouped);
      }
    } catch (err) {
      console.error("Error loading campaign notes:", err);
    }
  };

  useEffect(() => {
    fetchCampaignNotes();
  }, [campaign, segment, user]);

  const selectAgentWithNotes = async (agent: AgentProjection) => {
    setSelectedAgent(agent);
    setNewNote("");
    setNewActionPlan("");
    setAgentNotes([]);
    if (!user) return;
    setLoadingNotes(true);
    try {
      const headers = await getAuthHeader();
      const res = await fetch(`/api/notes/agent/${agent.usuario}`, { headers });
      if (res.ok) {
        const data = await res.json();
        setAgentNotes(data.notes);
      }
    } catch (err) {
      console.error("Error fetching agent notes:", err);
    } finally {
      setLoadingNotes(false);
    }
  };

  const handleAddNoteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAgent || !newNote.trim() || !user) return;
    setSavingNote(true);
    try {
      const headers = await getAuthHeader();
      const res = await fetch("/api/notes/add", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...headers,
        },
        body: JSON.stringify({
          agentUsuario: selectedAgent.usuario,
          agentName: selectedAgent.nombres,
          campaign,
          segment,
          note: newNote,
          actionPlan: newActionPlan || null,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setAgentNotes(prev => [data.note, ...prev]);
        setNewNote("");
        setNewActionPlan("");
        fetchCampaignNotes();
      } else {
        alert("Error al guardar la observación en la base de datos.");
      }
    } catch (err) {
      console.error("Error saving note:", err);
    } finally {
      setSavingNote(false);
    }
  };

  const handleDeleteNote = async (id: number) => {
    if (!confirm("¿Está seguro de que desea eliminar esta observación?")) return;
    try {
      const headers = await getAuthHeader();
      const res = await fetch(`/api/notes/delete/${id}`, {
        method: "DELETE",
        headers,
      });
      if (res.ok) {
        setAgentNotes(prev => prev.filter(n => n.id !== id));
        fetchCampaignNotes();
      }
    } catch (err) {
      console.error("Error deleting note:", err);
    }
  };


  // Reset selectedGroup when campaign/agents change
  useEffect(() => {
    setSelectedGroup("Todos");
  }, [agents]);

  // Get list of unique groups
  const groups = useMemo(() => {
    const list = new Set(agents.map(a => a.grupo));
    return ["Todos", ...Array.from(list)];
  }, [agents]);

  // Filter agents based on group and search term
  const filteredAgents = useMemo(() => {
    return agents.filter(agent => {
      const matchesGroup = selectedGroup === "Todos" || agent.grupo === selectedGroup;
      const matchesSearch = 
        agent.nombres.toLowerCase().includes(searchTerm.toLowerCase()) ||
        agent.usuario.toLowerCase().includes(searchTerm.toLowerCase()) ||
        agent.documento.includes(searchTerm) ||
        agent.capacitador.toLowerCase().includes(searchTerm.toLowerCase());
      return matchesGroup && matchesSearch;
    });
  }, [selectedGroup, searchTerm, agents]);

  // Sort agents
  const sortedAgents = useMemo(() => {
    const sorted = [...filteredAgents];
    sorted.sort((a, b) => {
      const valA = a[sortField];
      const valB = b[sortField];

      if (typeof valA === "number" && typeof valB === "number") {
        return sortDirection === "asc" ? valA - valB : valB - valA;
      }
      return sortDirection === "asc" 
        ? String(valA).localeCompare(String(valB))
        : String(valB).localeCompare(String(valA));
    });
    return sorted;
  }, [filteredAgents, sortField, sortDirection]);

  // Calculate stats dynamically for the selected group (or search state)
  const stats: DashboardStats = useMemo(() => {
    const groupAgents = selectedGroup === "Todos" 
      ? agents 
      : agents.filter(a => a.grupo === selectedGroup);

    const total = groupAgents.length;
    const activos = groupAgents.filter(a => a.estado === "ACTIVO").length;
    const cesados = groupAgents.filter(a => a.estado === "CESADO").length;
    const tasaCesados = total > 0 ? (cesados / total) * 100 : 0;

    // Connected Days stats
    const dia1 = groupAgents.filter(a => a.diasConex === 1).length;
    const dia2 = groupAgents.filter(a => a.diasConex === 2).length;
    const dia3 = groupAgents.filter(a => a.diasConex === 3).length;
    const dia4 = groupAgents.filter(a => a.diasConex === 4).length;
    const dia5 = groupAgents.filter(a => a.diasConex === 5).length;
    const masDe5 = groupAgents.filter(a => a.diasConex > 5).length;
    const sinGestionConex = groupAgents.filter(a => a.diasConex === 0).length;

    // Proy Dia 1
    const pD1_ap = groupAgents.filter(a => a.proyDia1 === "Aprobado").length;
    const pD1_des = groupAgents.filter(a => a.proyDia1 === "Desaprobado").length;
    const pD1_pen = groupAgents.filter(a => a.proyDia1 === "Pendiente").length;
    const pD1_sg = groupAgents.filter(a => a.proyDia1 === "Sin gestión").length;

    // Pre-Proy D1-2
    const pD12_ap = groupAgents.filter(a => a.preProy1_2 === "Aprobado").length;
    const pD12_des = groupAgents.filter(a => a.preProy1_2 === "Desaprobado").length;
    const pD12_pen = groupAgents.filter(a => a.preProy1_2 === "Pendiente").length;
    const pD12_sg = groupAgents.filter(a => a.preProy1_2 === "Sin gestión").length;

    // Proy OJT 3-5
    const pD35_ap = groupAgents.filter(a => a.proyOJT3_5 === "Aprobado").length;
    const pD35_des = groupAgents.filter(a => a.proyOJT3_5 === "Desaprobado").length;
    const pD35_pen = groupAgents.filter(a => a.proyOJT3_5 === "Pendiente").length;
    const pD35_ces = groupAgents.filter(a => a.proyOJT3_5 === "Cesado").length;
    const pD35_sg = groupAgents.filter(a => a.proyOJT3_5 === "Sin gestión").length;

    // KPI count for "Ingresos"
    const ingresosDia1 = groupAgents.filter(a => a.proyDia1 === "Aprobado").length;
    const ingresosDia1_2 = groupAgents.filter(a => a.preProy1_2 === "Aprobado").length;
    const ingresos3_5 = groupAgents.filter(a => a.proyOJT3_5 === "Aprobado").length;

    return {
      totalAgentes: total,
      activos,
      cesados,
      tasaCesados,
      diaConexionStats: {
        dia1,
        dia2,
        dia3,
        dia4,
        dia5,
        masDe5,
        sinGestion: sinGestionConex
      },
      preProyDia1: {
        aprobado: pD1_ap,
        desaprobado: pD1_des,
        pendiente: pD1_pen,
        sinGestion: pD1_sg
      },
      preProyDia1_2: {
        aprobado: pD12_ap,
        desaprobado: pD12_des,
        pendiente: pD12_pen,
        sinGestion: pD12_sg
      },
      proyOJT3_5: {
        aprobado: pD35_ap,
        desaprobado: pD35_des,
        pendiente: pD35_pen,
        cesado: pD35_ces,
        sinGestion: pD35_sg
      },
      ingresosDia1,
      ingresosDia1_2,
      ingresos3_5
    };
  }, [selectedGroup, agents]);

  // Handle column sorting
  const handleSort = (field: keyof AgentProjection) => {
    if (sortField === field) {
      setSortDirection(prev => prev === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDirection("asc");
    }
  };

  // Helper component to render sort indicators
  const SortIndicator = ({ field }: { field: keyof AgentProjection }) => {
    if (sortField !== field) return null;
    return sortDirection === "asc" 
      ? <ChevronUp className="w-3.5 h-3.5 ml-0.5 inline-block text-white" />
      : <ChevronDown className="w-3.5 h-3.5 ml-0.5 inline-block text-white" />;
  };

  // Render colorful cell badges in Dark Theme
  const renderBadge = (val: string) => {
    const text = String(val);
    if (text === "Aprobado") {
      return <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-emerald-950/40 text-emerald-400 border border-emerald-900/30">Aprobado</span>;
    }
    if (text === "Desaprobado") {
      return <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-rose-950/40 text-rose-400 border border-rose-900/30">Desaprobado</span>;
    }
    if (text === "Pendiente") {
      return <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-amber-950/40 text-amber-400 border border-amber-900/30">Pendiente</span>;
    }
    if (text === "Cesado") {
      return <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-gray-900 text-gray-400 border border-gray-800">Cesado</span>;
    }
    return <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-gray-950/40 text-gray-500 border border-gray-900">Sin gestión</span>;
  };

  // Helper for rendering percentages with fallbacks
  const getPct = (part: number, total: number) => {
    if (total === 0) return "0.0%";
    return `${((part / total) * 100).toFixed(1)}%`;
  };

  return (
    <div className="space-y-6" id="dashboard_container">
      {/* Filters pill selector */}
      <div className="bg-[#121212] p-4 rounded-xl border border-[#1F1F1F] shadow-xs flex flex-wrap gap-2 items-center justify-between" id="group_selector">
        <div className="flex items-center space-x-2">
          <SlidersHorizontal className="text-gray-500 w-4 h-4" />
          <span className="text-sm font-semibold text-gray-300 mr-2">Grupo de Capacitación (GPE/GPR):</span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {groups.map(group => (
            <button
              key={group}
              id={`group_btn_${group}`}
              onClick={() => setSelectedGroup(group)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-all ${
                selectedGroup === group
                  ? "bg-blue-600 text-white shadow-sm font-semibold"
                  : "bg-[#1A1A1A] text-gray-400 hover:bg-[#252525] border border-[#2A2A2A]/50"
              }`}
            >
              {group}
            </button>
          ))}
        </div>
      </div>

      {/* KPI Cards section */}
      <div className="grid grid-cols-1 md:grid-cols-3 xl:grid-cols-6 gap-4" id="kpi_cards_grid">
        <div className="bg-[#121212] p-5 rounded-xl border border-[#222] shadow-xs flex items-center space-x-4" id="kpi_total">
          <div className="p-3 bg-blue-950/40 text-blue-400 border border-blue-900/40 rounded-lg">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-gray-500 font-medium uppercase tracking-wider">Agentes Totales</p>
            <h3 className="text-2xl font-bold text-white font-mono mt-0.5">{stats.totalAgentes}</h3>
          </div>
        </div>

        <div className="bg-[#121212] p-5 rounded-xl border border-[#222] shadow-xs flex items-center space-x-4" id="kpi_activos">
          <div className="p-3 bg-emerald-950/40 text-emerald-400 border border-emerald-900/40 rounded-lg">
            <UserCheck className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-gray-500 font-medium uppercase tracking-wider">Agentes Activos</p>
            <h3 className="text-2xl font-bold text-emerald-500 font-mono mt-0.5">{stats.activos}</h3>
          </div>
        </div>

        <div className="bg-[#121212] p-5 rounded-xl border border-[#222] shadow-xs flex items-center space-x-4" id="kpi_cesados">
          <div className="p-3 bg-rose-950/40 text-rose-400 border border-rose-900/40 rounded-lg">
            <UserX className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-gray-500 font-medium uppercase tracking-wider">Agentes Cesados</p>
            <h3 className="text-2xl font-bold text-rose-500 font-mono mt-0.5">{stats.cesados}</h3>
          </div>
        </div>

        <div className="bg-[#121212] p-5 rounded-xl border border-[#222] shadow-xs flex items-center space-x-4" id="kpi_dia1">
          <div className="p-3 bg-blue-950/40 text-blue-400 border border-blue-900/40 rounded-lg">
            <TrendingUp className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-gray-500 font-medium uppercase tracking-wider">Pre-Proy. Ingresos D1</p>
            <h3 className="text-2xl font-bold text-white font-mono mt-0.5">{stats.ingresosDia1}</h3>
          </div>
        </div>

        <div className="bg-[#121212] p-5 rounded-xl border border-[#222] shadow-xs flex items-center space-x-4" id="kpi_dia12">
          <div className="p-3 bg-[#1A1A1A] text-gray-300 border border-[#2A2A2A] rounded-lg">
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-gray-500 font-medium uppercase tracking-wider">Pre-Proy. Ingresos D1-2</p>
            <h3 className="text-2xl font-bold text-white font-mono mt-0.5">{stats.ingresosDia1_2}</h3>
          </div>
        </div>

        <div className="bg-[#121212] p-5 rounded-xl border border-[#222] shadow-xs flex items-center space-x-4" id="kpi_ojt35">
          <div className="p-3 bg-[#1A1A1A] text-blue-400 border border-[#2A2A2A] rounded-lg">
            <TrendingUp className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-gray-500 font-medium uppercase tracking-wider">Proy. Ingresos (3-5)</p>
            <h3 className="text-2xl font-bold text-white font-mono mt-0.5">{stats.ingresos3_5}</h3>
          </div>
        </div>
      </div>

      {/* Grid containing charts */}
      <div className="grid grid-cols-1 xl:grid-cols-4 gap-6" id="dashboard_charts_grid">
        {/* Dia Conexion OJT (Horizontal Bar Chart) */}
        <div className="bg-[#0F0F0F] border border-[#1F1F1F] p-5 rounded-xl shadow-xs xl:col-span-1 flex flex-col justify-between" id="chart_dia_conexion">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h4 className="text-sm font-bold text-gray-300">Día Conexión OJT</h4>
              <span className="text-xs bg-[#1A1A1A] border border-[#2A2A2A] text-gray-400 font-semibold px-2 py-0.5 rounded-full font-mono">Total: {stats.totalAgentes}</span>
            </div>
            
            <div className="space-y-3.5">
              {/* Dia 1 */}
              <div>
                <div className="flex justify-between text-xs text-gray-400 mb-1">
                  <span>Día 1 <span className="font-mono text-gray-500">[Q={stats.diaConexionStats.dia1}]</span></span>
                  <span className="font-semibold text-white">{getPct(stats.diaConexionStats.dia1, stats.totalAgentes)}</span>
                </div>
                <div className="w-full h-3 bg-[#1A1A1A] border border-[#2A2A2A]/20 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-blue-500 rounded-full transition-all duration-500" 
                    style={{ width: getPct(stats.diaConexionStats.dia1, stats.totalAgentes) }}
                  ></div>
                </div>
              </div>

              {/* Dia 2 */}
              <div>
                <div className="flex justify-between text-xs text-gray-400 mb-1">
                  <span>Día 2 <span className="font-mono text-gray-500">[Q={stats.diaConexionStats.dia2}]</span></span>
                  <span className="font-semibold text-white">{getPct(stats.diaConexionStats.dia2, stats.totalAgentes)}</span>
                </div>
                <div className="w-full h-3 bg-[#1A1A1A] border border-[#2A2A2A]/20 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-blue-600 rounded-full transition-all duration-500" 
                    style={{ width: getPct(stats.diaConexionStats.dia2, stats.totalAgentes) }}
                  ></div>
                </div>
              </div>

              {/* Dia 3 */}
              <div>
                <div className="flex justify-between text-xs text-gray-400 mb-1">
                  <span>Día 3 <span className="font-mono text-gray-500">[Q={stats.diaConexionStats.dia3}]</span></span>
                  <span className="font-semibold text-white">{getPct(stats.diaConexionStats.dia3, stats.totalAgentes)}</span>
                </div>
                <div className="w-full h-3 bg-[#1A1A1A] border border-[#2A2A2A]/20 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-blue-700 rounded-full transition-all duration-500" 
                    style={{ width: getPct(stats.diaConexionStats.dia3, stats.totalAgentes) }}
                  ></div>
                </div>
              </div>

              {/* Dia 4 */}
              <div>
                <div className="flex justify-between text-xs text-gray-400 mb-1">
                  <span>Día 4 <span className="font-mono text-gray-500">[Q={stats.diaConexionStats.dia4}]</span></span>
                  <span className="font-semibold text-white">{getPct(stats.diaConexionStats.dia4, stats.totalAgentes)}</span>
                </div>
                <div className="w-full h-3 bg-[#1A1A1A] border border-[#2A2A2A]/20 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-blue-800 rounded-full transition-all duration-500" 
                    style={{ width: getPct(stats.diaConexionStats.dia4, stats.totalAgentes) }}
                  ></div>
                </div>
              </div>

              {/* Dia 5 */}
              <div>
                <div className="flex justify-between text-xs text-gray-400 mb-1">
                  <span>Día 5 <span className="font-mono text-gray-500">[Q={stats.diaConexionStats.dia5}]</span></span>
                  <span className="font-semibold text-white">{getPct(stats.diaConexionStats.dia5, stats.totalAgentes)}</span>
                </div>
                <div className="w-full h-3 bg-[#1A1A1A] border border-[#2A2A2A]/20 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-blue-900 rounded-full transition-all duration-500" 
                    style={{ width: getPct(stats.diaConexionStats.dia5, stats.totalAgentes) }}
                  ></div>
                </div>
              </div>

              {/* > Dia 5 */}
              <div>
                <div className="flex justify-between text-xs text-gray-400 mb-1">
                  <span>&gt; Día 5 <span className="font-mono text-gray-500">[Q={stats.diaConexionStats.masDe5}]</span></span>
                  <span className="font-semibold text-white">{getPct(stats.diaConexionStats.masDe5, stats.totalAgentes)}</span>
                </div>
                <div className="w-full h-3 bg-[#1A1A1A] border border-[#2A2A2A]/20 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-violet-600 rounded-full transition-all duration-500" 
                    style={{ width: getPct(stats.diaConexionStats.masDe5, stats.totalAgentes) }}
                  ></div>
                </div>
              </div>

              {/* Sin gestion */}
              <div>
                <div className="flex justify-between text-xs text-gray-400 mb-1">
                  <span>Sin gestión <span className="font-mono text-gray-500">[Q={stats.diaConexionStats.sinGestion}]</span></span>
                  <span className="font-semibold text-rose-400">{getPct(stats.diaConexionStats.sinGestion, stats.totalAgentes)}</span>
                </div>
                <div className="w-full h-3 bg-[#1A1A1A] border border-[#2A2A2A]/20 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-rose-500 rounded-full transition-all duration-500" 
                    style={{ width: getPct(stats.diaConexionStats.sinGestion, stats.totalAgentes) }}
                  ></div>
                </div>
              </div>
            </div>
          </div>
          
          <div className="mt-4 pt-3 border-t border-[#1F1F1F] text-[11px] text-gray-500">
            Representa la cantidad de días que cada agente operó activamente en la fase de OJT.
          </div>
        </div>

        {/* Pre-Proyección Día 1 OJT (Vertical Column Chart) */}
        <div className="bg-[#0F0F0F] border border-[#1F1F1F] p-5 rounded-xl shadow-xs xl:col-span-1 flex flex-col justify-between" id="chart_proy_d1">
          <div>
            <h4 className="text-sm font-bold text-gray-300 mb-4">Pre-Proyección Día 1 OJT</h4>
            <div className="grid grid-cols-4 gap-2 items-end h-48 pt-4 pb-2 border-b border-[#1F1F1F]">
              {/* Aprobado */}
              <div className="flex flex-col items-center space-y-2 h-full justify-end">
                <span className="text-[10px] font-bold text-emerald-400 font-mono">{getPct(stats.preProyDia1.aprobado, stats.totalAgentes)}</span>
                <div 
                  className="w-full bg-emerald-500/80 rounded-t-md hover:bg-emerald-500 transition-all duration-500" 
                  style={{ height: `${stats.totalAgentes > 0 ? (stats.preProyDia1.aprobado / stats.totalAgentes) * 100 : 0}%`, minHeight: "4px" }}
                ></div>
                <span className="text-[10px] text-gray-400 text-center truncate w-full" title="Aprobado">Aprob.</span>
                <span className="text-[9px] text-gray-500 font-mono">Q={stats.preProyDia1.aprobado}</span>
              </div>

              {/* Desaprobado */}
              <div className="flex flex-col items-center space-y-2 h-full justify-end">
                <span className="text-[10px] font-bold text-rose-400 font-mono">{getPct(stats.preProyDia1.desaprobado, stats.totalAgentes)}</span>
                <div 
                  className="w-full bg-rose-500/80 rounded-t-md hover:bg-rose-500 transition-all duration-500" 
                  style={{ height: `${stats.totalAgentes > 0 ? (stats.preProyDia1.desaprobado / stats.totalAgentes) * 100 : 0}%`, minHeight: "4px" }}
                ></div>
                <span className="text-[10px] text-gray-400 text-center truncate w-full" title="Desaprobado">Desap.</span>
                <span className="text-[9px] text-gray-500 font-mono">Q={stats.preProyDia1.desaprobado}</span>
              </div>

              {/* Pendiente */}
              <div className="flex flex-col items-center space-y-2 h-full justify-end">
                <span className="text-[10px] font-bold text-amber-400 font-mono">{getPct(stats.preProyDia1.pendiente, stats.totalAgentes)}</span>
                <div 
                  className="w-full bg-amber-500/80 rounded-t-md hover:bg-amber-500 transition-all duration-500" 
                  style={{ height: `${stats.totalAgentes > 0 ? (stats.preProyDia1.pendiente / stats.totalAgentes) * 100 : 0}%`, minHeight: "4px" }}
                ></div>
                <span className="text-[10px] text-gray-400 text-center truncate w-full" title="Pendiente">Pend.</span>
                <span className="text-[9px] text-gray-500 font-mono">Q={stats.preProyDia1.pendiente}</span>
              </div>

              {/* Sin gestion */}
              <div className="flex flex-col items-center space-y-2 h-full justify-end">
                <span className="text-[10px] font-bold text-gray-400 font-mono">{getPct(stats.preProyDia1.sinGestion, stats.totalAgentes)}</span>
                <div 
                  className="w-full bg-gray-700 rounded-t-md hover:bg-gray-600 transition-all duration-500" 
                  style={{ height: `${stats.totalAgentes > 0 ? (stats.preProyDia1.sinGestion / stats.totalAgentes) * 100 : 0}%`, minHeight: "4px" }}
                ></div>
                <span className="text-[10px] text-gray-400 text-center truncate w-full" title="Sin gestión">Sin gest.</span>
                <span className="text-[9px] text-gray-500 font-mono">Q={stats.preProyDia1.sinGestion}</span>
              </div>
            </div>
          </div>
          <div className="mt-4 text-[11px] text-gray-500">
            Estatus proyectado al final del primer día de toma de llamadas en OJT.
          </div>
        </div>

        {/* Pre-Proyección Día 1-2 OJT (Vertical Column Chart) */}
        <div className="bg-[#0F0F0F] border border-[#1F1F1F] p-5 rounded-xl shadow-xs xl:col-span-1 flex flex-col justify-between" id="chart_proy_d12">
          <div>
            <h4 className="text-sm font-bold text-gray-300 mb-4">Pre-Proyección Día 1-2 OJT</h4>
            <div className="grid grid-cols-4 gap-2 items-end h-48 pt-4 pb-2 border-b border-[#1F1F1F]">
              {/* Aprobado */}
              <div className="flex flex-col items-center space-y-2 h-full justify-end">
                <span className="text-[10px] font-bold text-emerald-400 font-mono">{getPct(stats.preProyDia1_2.aprobado, stats.totalAgentes)}</span>
                <div 
                  className="w-full bg-emerald-500/80 rounded-t-md hover:bg-emerald-500 transition-all duration-500" 
                  style={{ height: `${stats.totalAgentes > 0 ? (stats.preProyDia1_2.aprobado / stats.totalAgentes) * 100 : 0}%`, minHeight: "4px" }}
                ></div>
                <span className="text-[10px] text-gray-400 text-center truncate w-full" title="Aprobado">Aprob.</span>
                <span className="text-[9px] text-gray-500 font-mono">Q={stats.preProyDia1_2.aprobado}</span>
              </div>

              {/* Desaprobado */}
              <div className="flex flex-col items-center space-y-2 h-full justify-end">
                <span className="text-[10px] font-bold text-rose-400 font-mono">{getPct(stats.preProyDia1_2.desaprobado, stats.totalAgentes)}</span>
                <div 
                  className="w-full bg-rose-500/80 rounded-t-md hover:bg-rose-500 transition-all duration-500" 
                  style={{ height: `${stats.totalAgentes > 0 ? (stats.preProyDia1_2.desaprobado / stats.totalAgentes) * 100 : 0}%`, minHeight: "4px" }}
                ></div>
                <span className="text-[10px] text-gray-400 text-center truncate w-full" title="Desaprobado">Desap.</span>
                <span className="text-[9px] text-gray-500 font-mono">Q={stats.preProyDia1_2.desaprobado}</span>
              </div>

              {/* Pendiente */}
              <div className="flex flex-col items-center space-y-2 h-full justify-end">
                <span className="text-[10px] font-bold text-amber-400 font-mono">{getPct(stats.preProyDia1_2.pendiente, stats.totalAgentes)}</span>
                <div 
                  className="w-full bg-amber-500/80 rounded-t-md hover:bg-amber-500 transition-all duration-500" 
                  style={{ height: `${stats.totalAgentes > 0 ? (stats.preProyDia1_2.pendiente / stats.totalAgentes) * 100 : 0}%`, minHeight: "4px" }}
                ></div>
                <span className="text-[10px] text-gray-400 text-center truncate w-full" title="Pendiente">Pend.</span>
                <span className="text-[9px] text-gray-500 font-mono">Q={stats.preProyDia1_2.pendiente}</span>
              </div>

              {/* Sin gestion */}
              <div className="flex flex-col items-center space-y-2 h-full justify-end">
                <span className="text-[10px] font-bold text-gray-400 font-mono">{getPct(stats.preProyDia1_2.sinGestion, stats.totalAgentes)}</span>
                <div 
                  className="w-full bg-gray-700 rounded-t-md hover:bg-gray-600 transition-all duration-500" 
                  style={{ height: `${stats.totalAgentes > 0 ? (stats.preProyDia1_2.sinGestion / stats.totalAgentes) * 100 : 0}%`, minHeight: "4px" }}
                ></div>
                <span className="text-[10px] text-gray-400 text-center truncate w-full" title="Sin gestión">Sin gest.</span>
                <span className="text-[9px] text-gray-500 font-mono">Q={stats.preProyDia1_2.sinGestion}</span>
              </div>
            </div>
          </div>
          <div className="mt-4 text-[11px] text-gray-500">
            Muestra el acumulado de aprobación o riesgo tras el segundo día de entrenamiento.
          </div>
        </div>

        {/* Proyección OJT (3-5) (Vertical Column Chart with Cesados) */}
        <div className="bg-[#0F0F0F] border border-[#1F1F1F] p-5 rounded-xl shadow-xs xl:col-span-1 flex flex-col justify-between" id="chart_proy_35">
          <div>
            <h4 className="text-sm font-bold text-gray-300 mb-4">Proyección OJT (3-5)</h4>
            <div className="grid grid-cols-5 gap-1 items-end h-48 pt-4 pb-2 border-b border-[#1F1F1F]">
              {/* Aprobado */}
              <div className="flex flex-col items-center space-y-2 h-full justify-end">
                <span className="text-[9px] font-bold text-emerald-400 font-mono">{getPct(stats.proyOJT3_5.aprobado, stats.totalAgentes)}</span>
                <div 
                  className="w-full bg-emerald-500/80 rounded-t-md hover:bg-emerald-500 transition-all duration-500" 
                  style={{ height: `${stats.totalAgentes > 0 ? (stats.proyOJT3_5.aprobado / stats.totalAgentes) * 100 : 0}%`, minHeight: "4px" }}
                ></div>
                <span className="text-[9px] text-gray-400 text-center truncate w-full" title="Aprobado">Aprob.</span>
                <span className="text-[9px] text-gray-500 font-mono">Q={stats.proyOJT3_5.aprobado}</span>
              </div>

              {/* Desaprobado */}
              <div className="flex flex-col items-center space-y-2 h-full justify-end">
                <span className="text-[9px] font-bold text-rose-400 font-mono">{getPct(stats.proyOJT3_5.desaprobado, stats.totalAgentes)}</span>
                <div 
                  className="w-full bg-rose-500/80 rounded-t-md hover:bg-rose-500 transition-all duration-500" 
                  style={{ height: `${stats.totalAgentes > 0 ? (stats.proyOJT3_5.desaprobado / stats.totalAgentes) * 100 : 0}%`, minHeight: "4px" }}
                ></div>
                <span className="text-[9px] text-gray-400 text-center truncate w-full" title="Desaprobado">Desap.</span>
                <span className="text-[9px] text-gray-500 font-mono">Q={stats.proyOJT3_5.desaprobado}</span>
              </div>

              {/* Pendiente */}
              <div className="flex flex-col items-center space-y-2 h-full justify-end">
                <span className="text-[9px] font-bold text-amber-400 font-mono">{getPct(stats.proyOJT3_5.pendiente, stats.totalAgentes)}</span>
                <div 
                  className="w-full bg-amber-500/80 rounded-t-md hover:bg-amber-500 transition-all duration-500" 
                  style={{ height: `${stats.totalAgentes > 0 ? (stats.proyOJT3_5.pendiente / stats.totalAgentes) * 100 : 0}%`, minHeight: "4px" }}
                ></div>
                <span className="text-[9px] text-gray-400 text-center truncate w-full" title="Pendiente">Pend.</span>
                <span className="text-[9px] text-gray-500 font-mono">Q={stats.proyOJT3_5.pendiente}</span>
              </div>

              {/* Cesado */}
              <div className="flex flex-col items-center space-y-2 h-full justify-end">
                <span className="text-[9px] font-bold text-gray-400 font-mono">{getPct(stats.proyOJT3_5.cesado, stats.totalAgentes)}</span>
                <div 
                  className="w-full bg-gray-600 rounded-t-md hover:bg-gray-500 transition-all duration-500" 
                  style={{ height: `${stats.totalAgentes > 0 ? (stats.proyOJT3_5.cesado / stats.totalAgentes) * 100 : 0}%`, minHeight: "4px" }}
                ></div>
                <span className="text-[9px] text-gray-400 text-center truncate w-full" title="Cesado">Cesado</span>
                <span className="text-[9px] text-gray-500 font-mono">Q={stats.proyOJT3_5.cesado}</span>
              </div>

              {/* Sin gestion */}
              <div className="flex flex-col items-center space-y-2 h-full justify-end">
                <span className="text-[9px] font-bold text-gray-500 font-mono">{getPct(stats.proyOJT3_5.sinGestion, stats.totalAgentes)}</span>
                <div 
                  className="w-full bg-gray-800 rounded-t-md hover:bg-gray-700 transition-all duration-500" 
                  style={{ height: `${stats.totalAgentes > 0 ? (stats.proyOJT3_5.sinGestion / stats.totalAgentes) * 100 : 0}%`, minHeight: "4px" }}
                ></div>
                <span className="text-[9px] text-gray-400 text-center truncate w-full" title="Sin gestión">Sin gest.</span>
                <span className="text-[9px] text-gray-500 font-mono">Q={stats.proyOJT3_5.sinGestion}</span>
              </div>
            </div>
          </div>
          <div className="mt-4 text-[11px] text-gray-500">
            Proyección final al culminar el ciclo de capacitación OJT (3-5 días).
          </div>
        </div>
      </div>

      {/* DETALLE Table */}
      <div className="bg-[#0F0F0F] rounded-xl border border-[#1F1F1F] shadow-xs overflow-hidden" id="detalle_table_panel">
        <div className="p-5 border-b border-[#1F1F1F] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h3 className="text-base font-bold text-white">DETALLE DE AGENTES</h3>
            <p className="text-xs text-gray-400 mt-0.5">Listado pormenorizado y seguimiento diario de proyecciones para {selectedGroup === "Todos" ? "todos los grupos" : `el grupo ${selectedGroup}`}</p>
          </div>
          
          <div className="relative max-w-xs w-full">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-4 w-4 text-gray-500" />
            </span>
            <input
              type="text"
              id="agent_search_input"
              placeholder="Buscar por nombre, usuario, DNI..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value.toLowerCase())}
              className="pl-9 pr-4 py-1.5 w-full text-xs rounded-lg border border-[#2A2A2A] focus:outline-none focus:ring-1 focus:ring-blue-500 bg-[#151515] text-white transition-all placeholder:text-gray-600"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse" id="detail_agents_table">
            <thead>
              <tr className="bg-[#121212] border-b border-[#1F1F1F] text-[11px] font-bold text-gray-400 uppercase tracking-wider">
                <th className="px-4 py-3.5 cursor-pointer hover:bg-[#1A1A1A] transition-colors" onClick={() => handleSort("proceso")}>Proceso <SortIndicator field="proceso" /></th>
                <th className="px-4 py-3.5 cursor-pointer hover:bg-[#1A1A1A] transition-colors" onClick={() => handleSort("grupo")}>Grupo <SortIndicator field="grupo" /></th>
                <th className="px-4 py-3.5 cursor-pointer hover:bg-[#1A1A1A] transition-colors" onClick={() => handleSort("estado")}>Estado <SortIndicator field="estado" /></th>
                <th className="px-4 py-3.5 cursor-pointer hover:bg-[#1A1A1A] transition-colors" onClick={() => handleSort("capacitador")}>Capacitador <SortIndicator field="capacitador" /></th>
                <th className="px-4 py-3.5 cursor-pointer hover:bg-[#1A1A1A] transition-colors" onClick={() => handleSort("documento")}>Documento <SortIndicator field="documento" /></th>
                <th className="px-4 py-3.5 cursor-pointer hover:bg-[#1A1A1A] transition-colors" onClick={() => handleSort("usuario")}>Usuario <SortIndicator field="usuario" /></th>
                <th className="px-4 py-3.5 cursor-pointer hover:bg-[#1A1A1A] transition-colors" onClick={() => handleSort("nombres")}>Nombres <SortIndicator field="nombres" /></th>
                <th className="px-4 py-3.5 text-center cursor-pointer hover:bg-[#1A1A1A] transition-colors" onClick={() => handleSort("diasConex")}>Días <SortIndicator field="diasConex" /></th>
                <th className="px-4 py-3.5 text-center">Proy D1</th>
                <th className="px-4 py-3.5 text-center">Proy D2</th>
                <th className="px-4 py-3.5 text-center">Pre-Proy (D1-2)</th>
                <th className="px-4 py-3.5 text-center">Proy D3</th>
                <th className="px-4 py-3.5 text-center">Proy D4</th>
                <th className="px-4 py-3.5 text-center">Proy D5</th>
                <th className="px-4 py-3.5 text-center">Proy OJT (D3-5)</th>
                <th className="px-4 py-3.5 text-center">Resultado Final</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1F1F1F]/60 text-xs text-gray-300">
              {sortedAgents.length > 0 ? (
                sortedAgents.map((agent, idx) => {
                  const hasNotes = allCampaignNotes[agent.usuario]?.length > 0;
                  const notesCount = allCampaignNotes[agent.usuario]?.length || 0;
                  return (
                    <tr 
                      key={`${agent.usuario}-${idx}`} 
                      id={`agent_row_${agent.usuario}`}
                      onClick={() => selectAgentWithNotes(agent)}
                      className={`hover:bg-blue-950/15 cursor-pointer transition-colors ${
                        selectedAgent?.usuario === agent.usuario ? "bg-blue-950/25 border-y border-blue-900/30" : ""
                      }`}
                    >
                      <td className="px-4 py-3.5 font-semibold text-blue-400">{agent.proceso}</td>
                      <td className="px-4 py-3.5 font-mono text-gray-400">{agent.grupo}</td>
                      <td className="px-4 py-3.5">
                        <span className={`inline-flex px-2 py-0.5 rounded text-[10px] font-bold ${
                          agent.estado === "ACTIVO" 
                            ? "bg-emerald-950/30 text-emerald-400 border border-emerald-900/30" 
                            : "bg-rose-950/30 text-rose-400 border border-rose-900/30"
                        }`}>
                          {agent.estado}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 truncate max-w-[140px] text-gray-300" title={agent.capacitador}>{agent.capacitador}</td>
                      <td className="px-4 py-3.5 font-mono text-gray-500">{agent.documento}</td>
                      <td className="px-4 py-3.5 font-semibold font-mono text-white">{agent.usuario}</td>
                      <td className="px-4 py-3.5 font-medium text-white whitespace-nowrap">
                        <div className="flex items-center space-x-2">
                          <span>{agent.nombres}</span>
                          {hasNotes && (
                            <span className="inline-flex items-center px-1.5 py-0.5 rounded bg-blue-950/60 text-blue-400 border border-blue-900/40 text-[9px] font-mono font-bold" title={`${notesCount} observaciones guardadas`}>
                              <MessageSquare className="w-2.5 h-2.5 mr-0.5" />
                              {notesCount}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-center font-bold font-mono text-white">{agent.diasConex}</td>
                      <td className="px-4 py-3.5 text-center">{renderBadge(agent.proyDia1)}</td>
                      <td className="px-4 py-3.5 text-center">{renderBadge(agent.proyDia2)}</td>
                      <td className="px-4 py-3.5 text-center">{renderBadge(agent.preProy1_2)}</td>
                      <td className="px-4 py-3.5 text-center">{renderBadge(agent.proyDia3)}</td>
                      <td className="px-4 py-3.5 text-center">{renderBadge(agent.proyDia4)}</td>
                      <td className="px-4 py-3.5 text-center">{renderBadge(agent.proyDia5)}</td>
                      <td className="px-4 py-3.5 text-center">{renderBadge(agent.proyOJT3_5)}</td>
                      <td className="px-4 py-3.5 text-center font-bold">{renderBadge(agent.resultadoFinal)}</td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={16} className="text-center py-8 text-gray-500">
                    No se encontraron agentes que coincidan con la búsqueda.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        
        <div className="bg-[#121212] px-5 py-3 border-t border-[#1F1F1F] flex items-center justify-between text-xs text-gray-500">
          <div>
            Mostrando <span className="font-semibold text-white">{sortedAgents.length}</span> de <span className="font-semibold text-white">{filteredAgents.length}</span> agentes
          </div>
          <div>
            * Seleccione una fila para ver el historial y registrar observaciones de riesgo en base de datos.
          </div>
        </div>
      </div>

      {/* Observaciones & Feedback Side Drawer Panel */}
      {selectedAgent && (
        <div className="fixed inset-0 z-50 overflow-hidden" id="agent_drawer_wrapper">
          {/* Backdrop blur overlay */}
          <div 
            className="absolute inset-0 bg-black/60 backdrop-blur-xs transition-opacity" 
            onClick={() => setSelectedAgent(null)}
            id="drawer_backdrop"
          />

          <div className="absolute inset-y-0 right-0 max-w-lg w-full flex pl-10" id="drawer_inner_box">
            <div className="w-full bg-[#0F0F0F] border-l border-[#222] shadow-2xl flex flex-col h-full">
              
              {/* Drawer Header */}
              <div className="p-5 border-b border-[#1F1F1F] bg-[#121212] flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-bold text-amber-500 uppercase tracking-widest font-mono">Panel de Seguimiento OJT</span>
                  <h3 className="text-sm font-bold text-white mt-0.5" id="drawer_agent_name">{selectedAgent.nombres}</h3>
                  <div className="flex items-center space-x-2 mt-1 text-[11px] text-gray-400 font-mono">
                    <span>Usuario: <strong className="text-white">{selectedAgent.usuario}</strong></span>
                    <span>•</span>
                    <span>DNI: <strong>{selectedAgent.documento}</strong></span>
                  </div>
                </div>
                <button 
                  onClick={() => setSelectedAgent(null)}
                  className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-[#1A1A1A] transition-colors"
                  id="drawer_close_btn"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Drawer Body Scrollable */}
              <div className="flex-1 overflow-y-auto p-5 space-y-6">
                
                {/* Agent Performance Mini Summary Card */}
                <div className="bg-[#151515] border border-[#222] rounded-xl p-4 space-y-3">
                  <span className="text-[9px] font-bold text-gray-400 uppercase tracking-wider block">Estado Actual del Agente</span>
                  <div className="grid grid-cols-3 gap-2 text-center">
                    <div className="bg-[#0D0D0D] p-2 rounded-lg border border-[#1F1F1F]">
                      <span className="text-[9px] text-gray-500 block uppercase">Conectividad</span>
                      <span className="text-xs font-bold text-white font-mono">{selectedAgent.diasConex} / 5 Días</span>
                    </div>
                    <div className="bg-[#0D0D0D] p-2 rounded-lg border border-[#1F1F1F]">
                      <span className="text-[9px] text-gray-500 block uppercase">Pre-Proyección</span>
                      <div className="mt-0.5">{renderBadge(selectedAgent.preProy1_2)}</div>
                    </div>
                    <div className="bg-[#0D0D0D] p-2 rounded-lg border border-[#1F1F1F]">
                      <span className="text-[9px] text-gray-500 block uppercase">Proy Final OJT</span>
                      <div className="mt-0.5">{renderBadge(selectedAgent.resultadoFinal)}</div>
                    </div>
                  </div>
                  <div className="pt-2 border-t border-[#222]/50 text-[11px] text-gray-400 flex justify-between">
                    <span>Capacitador: <strong className="text-gray-200">{selectedAgent.capacitador}</strong></span>
                    <span>Grupo: <strong className="text-amber-500 font-mono">{selectedAgent.grupo}</strong></span>
                  </div>
                </div>

                {/* Timeline Section / PostgreSQL Stored Observations */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-bold text-gray-300 uppercase tracking-wider flex items-center">
                      <FileText className="w-3.5 h-3.5 text-blue-500 mr-1.5" />
                      <span>Historial de Observaciones (PostgreSQL)</span>
                    </h4>
                    <span className="text-[10px] bg-blue-950/30 text-blue-400 border border-blue-900/30 px-2 py-0.5 rounded-md font-mono font-bold">
                      {agentNotes.length} Registros
                    </span>
                  </div>

                  {!user ? (
                    <div className="bg-amber-950/20 border border-amber-900/30 p-4 rounded-xl text-center space-y-2">
                      <AlertCircle className="w-5 h-5 text-amber-500 mx-auto" />
                      <p className="text-xs text-amber-300">Modo Consulta</p>
                      <p className="text-[11px] text-gray-400">Inicie sesión como supervisor con Google para ver el historial y registrar notas de riesgo de este agente en tiempo real.</p>
                    </div>
                  ) : loadingNotes ? (
                    <div className="py-8 text-center text-xs text-gray-500">Cargando observaciones de la base de datos...</div>
                  ) : agentNotes.length === 0 ? (
                    <div className="bg-[#121212] border border-[#1F1F1F] p-5 rounded-xl text-center text-xs text-gray-500">
                      No hay observaciones registradas para este agente aún. Ingrese la primera nota abajo.
                    </div>
                  ) : (
                    <div className="space-y-3" id="observations_timeline">
                      {agentNotes.map((note) => (
                        <div key={note.id} className="bg-[#121212] border border-[#222] rounded-xl p-4 space-y-2 relative group hover:border-blue-900/30 transition-all">
                          {/* Note Metadata Header */}
                          <div className="flex items-start justify-between text-[10px]">
                            <div className="flex items-center space-x-1.5 text-gray-400">
                              <span className="w-1.5 h-1.5 rounded-full bg-blue-500"></span>
                              <span className="font-semibold text-gray-300">{note.supervisorEmail}</span>
                            </div>
                            <span className="text-gray-500 font-mono flex items-center">
                              <Calendar className="w-2.5 h-2.5 mr-1" />
                              {new Date(note.createdAt).toLocaleDateString("es-PE", {
                                day: "2-digit",
                                month: "2-digit",
                                year: "numeric",
                                hour: "2-digit",
                                minute: "2-digit"
                              })}
                            </span>
                          </div>

                          {/* Note Body */}
                          <p className="text-xs text-gray-200 whitespace-pre-wrap leading-relaxed bg-[#171717] p-2.5 rounded-lg border border-[#222] font-medium">
                            {note.note}
                          </p>

                          {/* Action Plan */}
                          {note.actionPlan && (
                            <div className="bg-blue-950/20 border border-blue-900/20 rounded-lg p-2.5 space-y-1">
                              <span className="text-[9px] font-bold text-blue-400 uppercase tracking-wider block">Plan de Acción / Mitigación</span>
                              <p className="text-xs text-blue-200 font-medium whitespace-pre-wrap">{note.actionPlan}</p>
                            </div>
                          )}

                          {/* Delete Action Button */}
                          {user && user.email === note.supervisorEmail && (
                            <button
                              onClick={() => handleDeleteNote(note.id)}
                              className="absolute top-2 right-2 text-gray-500 hover:text-red-400 p-1 rounded-md hover:bg-red-950/20 transition-colors opacity-0 group-hover:opacity-100"
                              title="Eliminar observación"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Form to submit a new observation */}
                {user && (
                  <form onSubmit={handleAddNoteSubmit} className="bg-[#121212] border border-blue-900/20 rounded-xl p-4 space-y-4" id="add_note_form">
                    <div className="flex items-center space-x-1.5 text-xs font-bold text-blue-400 uppercase tracking-wider">
                      <Plus className="w-4 h-4" />
                      <span>Registrar Nueva Observación (Cloud SQL)</span>
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-[10px] font-bold text-gray-400 uppercase">
                        Detalle de Observación / Desempeño
                      </label>
                      <textarea
                        required
                        rows={3}
                        placeholder="Ej. El agente muestra inconsistencia en la argumentación de la oferta Claro Max..."
                        value={newNote}
                        onChange={(e) => setNewNote(e.target.value)}
                        className="w-full bg-[#1A1A1A] border border-[#2A2A2A] text-white text-xs rounded-lg p-2.5 focus:outline-none focus:border-blue-500 transition-colors placeholder:text-gray-600 resize-none font-medium"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-[10px] font-bold text-gray-400 uppercase flex items-center justify-between">
                        <span>Plan de Mitigación / Acción Correctiva</span>
                        <span className="text-[9px] text-gray-500 lowercase">(Opcional)</span>
                      </label>
                      <textarea
                        rows={2}
                        placeholder="Ej. Asignar coach complementario durante 2 horas para simulación de llamadas..."
                        value={newActionPlan}
                        onChange={(e) => setNewActionPlan(e.target.value)}
                        className="w-full bg-[#1A1A1A] border border-[#2A2A2A] text-white text-xs rounded-lg p-2.5 focus:outline-none focus:border-blue-500 transition-colors placeholder:text-gray-600 resize-none font-medium"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={savingNote || !newNote.trim()}
                      className="w-full py-2 px-4 rounded-lg bg-blue-600 text-xs font-bold text-white hover:bg-blue-500 disabled:bg-[#222] disabled:text-gray-500 transition-all flex items-center justify-center space-x-1 cursor-pointer"
                    >
                      {savingNote ? (
                        <span>Guardando en Cloud SQL...</span>
                      ) : (
                        <>
                          <Plus className="w-3.5 h-3.5" />
                          <span>Guardar Observación en Base de Datos</span>
                        </>
                      )}
                    </button>
                  </form>
                )}

              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

