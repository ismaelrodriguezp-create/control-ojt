/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo, useEffect } from "react";
import { DashboardTab } from "./components/DashboardTab";
import { DatabaseTab } from "./components/DatabaseTab";
import { AITab } from "./components/AITab";
import { getCampaignData, campaignHierarchy } from "./data/ojtData";
import { useAuth } from "./context/AuthContext.tsx";
import { CapacityGroup, DatabaseAgent } from "./types";
import { fetchGoogleSheetData, fetchGoogleSheetAgents } from "./lib/googleSheets";
import { 
  LayoutDashboard, 
  Database, 
  Bot, 
  ChevronRight,
  TrendingDown,
  Users,
  AlertTriangle,
  FlameKindling,
  SlidersHorizontal,
  CloudLightning,
  RefreshCw,
  FileSpreadsheet,
  CheckCircle,
  HelpCircle,
  Filter
} from "lucide-react";

export default function App() {
  const { user, login, logout, loading, authError, clearAuthError, getGoogleAccessToken } = useAuth();
  const [activeTab, setActiveTab] = useState<"dashboard" | "database" | "ai">("dashboard");

  // Google Sheets integration state
  const [sheetsUrl, setSheetsUrl] = useState<string>(() => {
    return localStorage.getItem("ojt_sheets_url") || "";
  });
  const [sheetsGroups, setSheetsGroups] = useState<CapacityGroup[]>(() => {
    const saved = localStorage.getItem("ojt_sheets_groups");
    return saved ? JSON.parse(saved) : [];
  });
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [syncSuccess, setSyncSuccess] = useState(false);

  // Google Sheets integration state for Database Agents
  const [agentsSheetsUrl, setAgentsSheetsUrl] = useState<string>(() => {
    return localStorage.getItem("ojt_agents_sheets_url") || "";
  });
  const [sheetsAgents, setSheetsAgents] = useState<DatabaseAgent[]>(() => {
    const saved = localStorage.getItem("ojt_sheets_agents");
    return saved ? JSON.parse(saved) : [];
  });
  const [isAgentsSyncing, setIsAgentsSyncing] = useState(false);
  const [agentsSyncError, setAgentsSyncError] = useState<string | null>(null);
  const [agentsSyncSuccess, setAgentsSyncSuccess] = useState(false);

  // Derive campaign hierarchy dynamically based on Sheets or static data
  const computedCampaignHierarchy = useMemo(() => {
    if (sheetsGroups.length === 0) {
      return campaignHierarchy;
    }
    const hierarchy: Record<string, Record<string, string[]>> = {};
    sheetsGroups.forEach(g => {
      if (!g.segmento || !g.campana) return;
      const seg = g.segmento.trim().toUpperCase();
      const camp = g.campana.trim().toUpperCase();
      if (!hierarchy[seg]) {
        hierarchy[seg] = {};
      }
      if (!hierarchy[seg][camp]) {
        hierarchy[seg][camp] = [];
      }
      if (!hierarchy[seg][camp].includes(g.grupo)) {
        hierarchy[seg][camp].push(g.grupo);
      }
    });
    return hierarchy;
  }, [sheetsGroups]);

  const [selectedSegment, setSelectedSegment] = useState<string>(() => {
    return localStorage.getItem("ojt_selected_segment") || "CLARO PERU";
  });
  const [selectedCampaign, setSelectedCampaign] = useState<string>(() => {
    return localStorage.getItem("ojt_selected_campaign") || "CLARO POSTPAGO";
  });

  const [selectedWeek, setSelectedWeek] = useState<string>(() => {
    return localStorage.getItem("ojt_selected_week") || "TODAS";
  });
  const [selectedModality, setSelectedModality] = useState<string>(() => {
    return localStorage.getItem("ojt_selected_modality") || "TODAS";
  });
  const [selectedStatus, setSelectedStatus] = useState<string>(() => {
    return localStorage.getItem("ojt_selected_status") || "TODAS";
  });

  // Unique options derived from Google Sheets capacity data
  const uniqueWeeks = useMemo(() => {
    if (sheetsGroups.length === 0) {
      return ["SEM23", "SEM24"];
    }
    const set = new Set<string>();
    sheetsGroups.forEach(g => {
      if (g.semana) set.add(g.semana.trim().toUpperCase());
    });
    return Array.from(set).sort();
  }, [sheetsGroups]);

  const uniqueModalities = useMemo(() => {
    if (sheetsGroups.length === 0) {
      return ["PRESENCIAL", "TELETRABAJO", "MIXTO"];
    }
    const set = new Set<string>();
    sheetsGroups.forEach(g => {
      if (g.modalidad) set.add(g.modalidad.trim().toUpperCase());
    });
    return Array.from(set).sort();
  }, [sheetsGroups]);

  const uniqueStatuses = useMemo(() => {
    if (sheetsGroups.length === 0) {
      return ["EN CURSO", "FINALIZADO"];
    }
    const set = new Set<string>();
    sheetsGroups.forEach(g => {
      if (g.estado) set.add(g.estado.trim().toUpperCase());
    });
    return Array.from(set).sort();
  }, [sheetsGroups]);

  // Keep segment/campaign selection updated if hierarchy changes
  useEffect(() => {
    const segments = Object.keys(computedCampaignHierarchy);
    if (segments.length > 0 && !segments.includes(selectedSegment)) {
      setSelectedSegment(segments[0]);
      const campaigns = Object.keys(computedCampaignHierarchy[segments[0]] || {});
      if (campaigns.length > 0) {
        setSelectedCampaign(campaigns[0]);
      }
    }
  }, [computedCampaignHierarchy, selectedSegment]);

  // Persist selections
  useEffect(() => {
    localStorage.setItem("ojt_selected_segment", selectedSegment);
  }, [selectedSegment]);

  useEffect(() => {
    localStorage.setItem("ojt_selected_campaign", selectedCampaign);
  }, [selectedCampaign]);

  useEffect(() => {
    localStorage.setItem("ojt_selected_week", selectedWeek);
  }, [selectedWeek]);

  useEffect(() => {
    localStorage.setItem("ojt_selected_modality", selectedModality);
  }, [selectedModality]);

  useEffect(() => {
    localStorage.setItem("ojt_selected_status", selectedStatus);
  }, [selectedStatus]);

  const filteredGroups = useMemo(() => {
    let filtered = sheetsGroups.filter(
      g => g.segmento.trim().toUpperCase() === selectedSegment.trim().toUpperCase() && 
           g.campana.trim().toUpperCase() === selectedCampaign.trim().toUpperCase()
    );

    if (selectedWeek !== "TODAS") {
      filtered = filtered.filter(g => g.semana.trim().toUpperCase() === selectedWeek.trim().toUpperCase());
    }
    if (selectedModality !== "TODAS") {
      filtered = filtered.filter(g => g.modalidad.trim().toUpperCase() === selectedModality.trim().toUpperCase());
    }
    if (selectedStatus !== "TODAS") {
      filtered = filtered.filter(g => g.estado.trim().toUpperCase() === selectedStatus.trim().toUpperCase());
    }

    if (filtered.length === 0 && sheetsGroups.length === 0) {
      // Return the static mock groups
      return campaignHierarchy[selectedSegment]?.[selectedCampaign] || [];
    }

    return filtered.map(g => g.grupo);
  }, [sheetsGroups, selectedSegment, selectedCampaign, selectedWeek, selectedModality, selectedStatus]);

  // Handle Sheets Sincronización
  const handleSheetsSync = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!sheetsUrl.trim()) {
      setSyncError("Por favor, ingresa una URL o ID de Google Sheets válido.");
      return;
    }

    setIsSyncing(true);
    setSyncError(null);
    setSyncSuccess(false);

    try {
      const token = await getGoogleAccessToken();
      if (!token) {
        throw new Error("No se pudo obtener la autorización de Google. Asegúrate de permitir las ventanas emergentes (popups) e iniciar sesión.");
      }

      const groups = await fetchGoogleSheetData(sheetsUrl, token);
      
      if (groups.length === 0) {
        throw new Error("No se encontraron filas con el formato esperado en el documento. Verifica las columnas de tu hoja de cálculo.");
      }

      setSheetsGroups(groups);
      localStorage.setItem("ojt_sheets_url", sheetsUrl.trim());
      localStorage.setItem("ojt_sheets_groups", JSON.stringify(groups));
      setSyncSuccess(true);

      const firstSeg = groups[0].segmento.trim().toUpperCase();
      const firstCamp = groups[0].campana.trim().toUpperCase();
      setSelectedSegment(firstSeg);
      setSelectedCampaign(firstCamp);

      setTimeout(() => setSyncSuccess(false), 6000);
    } catch (err: any) {
      console.error("Sheets synchronization error:", err);
      setSyncError(err?.message || "Error inesperado al sincronizar con Google Sheets.");
    } finally {
      setIsSyncing(false);
    }
  };

  const handleClearSheets = () => {
    setSheetsGroups([]);
    setSheetsUrl("");
    localStorage.removeItem("ojt_sheets_url");
    localStorage.removeItem("ojt_sheets_groups");
    setSyncSuccess(false);
    setSyncError(null);
    setSelectedSegment("CLARO PERU");
    setSelectedCampaign("CLARO POSTPAGO");
  };

  // Handle Agents Sheets Sincronización
  const handleAgentsSheetsSync = async (url: string) => {
    if (!url.trim()) {
      setAgentsSyncError("Por favor, ingresa una URL o ID de Google Sheets válido.");
      return;
    }

    setIsAgentsSyncing(true);
    setAgentsSyncError(null);
    setAgentsSyncSuccess(false);

    try {
      const token = await getGoogleAccessToken();
      if (!token) {
        throw new Error("No se pudo obtener la autorización de Google. Asegúrate de permitir las ventanas emergentes (popups) e iniciar sesión.");
      }

      const agentsData = await fetchGoogleSheetAgents(url, token);
      
      if (agentsData.length === 0) {
        throw new Error("No se encontraron filas con el formato esperado en el documento. Verifica las columnas de tu hoja de cálculo.");
      }

      setSheetsAgents(agentsData);
      localStorage.setItem("ojt_agents_sheets_url", url.trim());
      localStorage.setItem("ojt_sheets_agents", JSON.stringify(agentsData));
      setAgentsSyncSuccess(true);

      const firstSeg = agentsData[0].segmento.trim().toUpperCase();
      const firstCamp = agentsData[0].campana.trim().toUpperCase();
      setSelectedSegment(firstSeg);
      setSelectedCampaign(firstCamp);

      setTimeout(() => setAgentsSyncSuccess(false), 6000);
    } catch (err: any) {
      console.error("Agents Sheets synchronization error:", err);
      setAgentsSyncError(err?.message || "Error inesperado al sincronizar agentes con Google Sheets.");
    } finally {
      setIsAgentsSyncing(false);
    }
  };

  const handleClearAgentsSheets = () => {
    setSheetsAgents([]);
    setAgentsSheetsUrl("");
    localStorage.removeItem("ojt_agents_sheets_url");
    localStorage.removeItem("ojt_sheets_agents");
    setAgentsSyncSuccess(false);
    setAgentsSyncError(null);
  };

  // Derive active campaign data dynamically (now including Google Sheet groups, agents, and advanced filters)
  const { dashboardAgents, databaseAgents } = useMemo(() => {
    return getCampaignData(selectedSegment, selectedCampaign, sheetsGroups, selectedWeek, selectedModality, selectedStatus, sheetsAgents);
  }, [selectedSegment, selectedCampaign, sheetsGroups, selectedWeek, selectedModality, selectedStatus, sheetsAgents]);

  const handleSegmentChange = (segment: string) => {
    setSelectedSegment(segment);
    const campaigns = Object.keys(computedCampaignHierarchy[segment] || {});
    if (campaigns.length > 0) {
      setSelectedCampaign(campaigns[0]);
    }
  };

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-[#E5E5E5] font-sans antialiased selection:bg-blue-600 selection:text-white" id="app_root_layout">
      {/* Top Banner Header */}
      <header className="bg-[#0F0F0F] border-b border-[#1F1F1F] sticky top-0 z-30" id="app_header_nav">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            
            {/* Logo area */}
            <div className="flex items-center space-x-3">
              <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center text-white font-extrabold shadow-sm" id="header_icon">
                OJT
              </div>
              <div>
                <h1 className="text-sm font-bold text-white tracking-tight flex items-center">
                  <span>Tablero de Control OJT</span>
                  <ChevronRight className="w-3.5 h-3.5 mx-1 text-gray-500" />
                  <span className="text-amber-400 font-semibold font-mono text-xs px-2.5 py-0.5 bg-amber-950/30 border border-amber-900/40 rounded-md select-none tracking-wide uppercase">{selectedCampaign}</span>
                </h1>
                <p className="text-[10px] text-gray-400 font-medium">Capacitación Operacional & Seguimiento de Mermas • Junio 2026</p>
              </div>
            </div>

            {/* Navigation Tabs */}
            <nav className="flex space-x-1 bg-[#0A0A0A] border border-[#1F1F1F] p-1 rounded-xl" id="nav_tabs_list">
              <button
                id="tab_trigger_dashboard"
                onClick={() => setActiveTab("dashboard")}
                className={`flex items-center space-x-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                  activeTab === "dashboard"
                    ? "bg-[#1A1A1A] border border-[#2A2A2A] text-white shadow-xs"
                    : "text-gray-400 hover:text-white hover:bg-[#121212]"
                }`}
              >
                <LayoutDashboard className="w-4 h-4 text-blue-500" />
                <span>Tablero OJT</span>
              </button>
              
              <button
                id="tab_trigger_database"
                onClick={() => setActiveTab("database")}
                className={`flex items-center space-x-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                  activeTab === "database"
                    ? "bg-[#1A1A1A] border border-[#2A2A2A] text-white shadow-xs"
                    : "text-gray-400 hover:text-white hover:bg-[#121212]"
                }`}
              >
                <Database className="w-4 h-4 text-blue-500" />
                <span>Base de Datos</span>
              </button>

              <button
                id="tab_trigger_ai"
                onClick={() => setActiveTab("ai")}
                className={`flex items-center space-x-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                  activeTab === "ai"
                    ? "bg-[#1A1A1A] border border-[#2A2A2A] text-white shadow-xs"
                    : "text-gray-400 hover:text-white hover:bg-[#121212]"
                }`}
              >
                <Bot className="w-4 h-4 text-blue-500" />
                <span className="flex items-center space-x-1">
                  <span>Análisis & IA</span>
                  <span className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-ping"></span>
                </span>
              </button>
            </nav>

            {/* Campaign context metadata badge & user info */}
            <div className="flex items-center space-x-4">
              <div className="hidden md:flex items-center space-x-2.5" id="campaign_badge">
                <div className="text-right">
                  <span className="text-[10px] font-bold text-gray-500 block uppercase">Segmento Activo</span>
                  <span className="text-xs font-bold text-amber-500 font-mono uppercase select-none">{selectedSegment}</span>
                </div>
                <div className="w-2.5 h-2.5 bg-amber-500 rounded-full animate-pulse" title="Sistemas Operacionales en Sintonía"></div>
              </div>

              {loading ? (
                <div className="text-xs text-gray-500">Cargando auth...</div>
              ) : user ? (
                <div className="flex items-center space-x-2 bg-[#121212] border border-[#222] px-3 py-1.5 rounded-lg" id="user_profile_box">
                  <div className="text-right hidden sm:block">
                    <span className="text-[9px] text-gray-500 block">Supervisor</span>
                    <span className="text-[11px] font-semibold text-white block max-w-[120px] truncate" title={user.email || ""}>{user.email?.split("@")[0]}</span>
                  </div>
                  <button 
                    onClick={logout} 
                    className="text-[10px] font-bold text-red-400 hover:text-red-300 px-2.5 py-1 bg-[#1A1111] border border-red-900/30 rounded-md hover:bg-red-950/20 transition-all cursor-pointer"
                    id="btn_sign_out"
                  >
                    Salir
                  </button>
                </div>
              ) : (
                <button 
                  onClick={login} 
                  className="text-[11px] font-bold text-white px-3 py-1.5 bg-blue-600 hover:bg-blue-500 rounded-lg shadow-sm hover:shadow-blue-500/10 transition-all cursor-pointer flex items-center space-x-1"
                  id="btn_sign_in"
                >
                  <span>Iniciar Sesión</span>
                </button>
              )}
            </div>


          </div>
        </div>
      </header>

      {/* Main body content section */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8" id="main_body_section">
        
        {/* Auth Error and Popup Guidance Alert */}
        {authError && (
          <div className="mb-6 p-4 bg-amber-950/45 border border-amber-900/40 rounded-xl flex items-start space-x-3 text-xs text-amber-200 shadow-md animate-fade-in" id="auth_error_alert">
            <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5 animate-pulse" />
            <div className="flex-1 space-y-2">
              <p className="font-semibold text-white">¿Por qué me manda a Firebase o da error al iniciar sesión?</p>
              <p className="leading-relaxed">{authError}</p>
              <div className="flex items-center space-x-3 pt-1">
                <a 
                  href="https://ais-dev-q3t6fbcdqwufgz63n575z7-667111265109.us-east1.run.app" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-md font-bold transition-all cursor-pointer inline-flex items-center"
                >
                  Abrir en pestaña nueva
                </a>
                <button 
                  onClick={clearAuthError}
                  type="button"
                  className="text-gray-400 hover:text-white font-medium transition-colors cursor-pointer"
                >
                  Entendido, cerrar aviso
                </button>
              </div>
            </div>
          </div>
        )}

        {activeTab === "dashboard" && (
          <>
            {/* Google Sheets Live Sync Panel with Embedded Filters */}
            <div className="mb-6 bg-[#0F0F0F] rounded-xl border border-[#1F1F1F] overflow-hidden shadow-xs" id="sheets_sync_widget">
          <div className="bg-[#151515] px-5 py-3.5 border-b border-[#1F1F1F] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div className="flex items-center space-x-2.5">
              <div className="w-8 h-8 rounded-lg bg-emerald-950/40 border border-emerald-900/30 flex items-center justify-center">
                <FileSpreadsheet className="w-4 h-4 text-emerald-500" />
              </div>
              <div>
                <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                  Conexión con Google Sheets
                  {sheetsGroups.length > 0 ? (
                    <span className="inline-flex items-center px-2 py-0.5 rounded text-[9px] font-mono font-bold bg-emerald-950 text-emerald-400 border border-emerald-900/30">
                      LIVE • SINCRO
                    </span>
                  ) : (
                    <span className="inline-flex items-center px-2 py-0.5 rounded text-[9px] font-mono font-bold bg-amber-950 text-amber-400 border border-amber-900/30">
                      DATOS LOCALES
                    </span>
                  )}
                </h3>
                <p className="text-[10px] text-gray-500 font-medium">Carga la base de capacidad de tu Google Sheets para mostrar fechas y grupos reales</p>
              </div>
            </div>
            {sheetsGroups.length > 0 && (
              <button
                onClick={handleClearSheets}
                className="text-[10px] font-semibold text-red-400 hover:text-red-300 px-3 py-1 bg-[#1A1111] border border-red-900/20 rounded-md transition-colors cursor-pointer"
              >
                Desvincular
              </button>
            )}
          </div>

          <div className="p-4 bg-[#0F0F0F] space-y-4">
            <form onSubmit={handleSheetsSync} className="flex flex-col md:flex-row items-stretch gap-3">
              <div className="flex-1 relative">
                <input
                  type="text"
                  placeholder="Pega el enlace o ID de tu Google Sheet de Capacidad (ej. https://docs.google.com/spreadsheets/d/...)"
                  value={sheetsUrl}
                  onChange={(e) => setSheetsUrl(e.target.value)}
                  disabled={isSyncing}
                  className="w-full bg-[#121212] border border-[#222] text-gray-200 text-xs rounded-lg pl-3 pr-10 py-2.5 focus:outline-none focus:border-emerald-500 disabled:opacity-50 font-medium placeholder-gray-600 transition-colors"
                />
                <div className="absolute inset-y-0 right-3 flex items-center text-gray-600" title="La hoja de cálculo debe tener las columnas: SEGMENTO, CAMPAÑA, GRUPO DE CAPACITACION, FECHA DE INICIO, etc.">
                  <HelpCircle className="w-4 h-4 cursor-help" />
                </div>
              </div>

              <button
                type="submit"
                disabled={isSyncing}
                className={`px-5 py-2.5 text-xs font-bold text-white rounded-lg transition-all shadow-sm flex items-center justify-center space-x-2 cursor-pointer ${
                  isSyncing 
                    ? "bg-[#1C1C1C] text-gray-500 border border-[#2A2A2A]"
                    : sheetsGroups.length > 0
                      ? "bg-emerald-600 hover:bg-emerald-500 shadow-emerald-950/20"
                      : "bg-blue-600 hover:bg-blue-500 shadow-blue-950/20"
                }`}
              >
                {isSyncing ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin text-gray-500" />
                    <span>Sincronizando...</span>
                  </>
                ) : sheetsGroups.length > 0 ? (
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

            {/* Advanced Capacity Filters Embedded Inside Google Sheets Panel */}
            <div className="pt-4 border-t border-[#1C1C1C] space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Filter className="w-3.5 h-3.5 text-emerald-500" />
                  <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Filtro de Carga en Tiempo Real</span>
                </div>
                {(selectedWeek !== "TODAS" || selectedModality !== "TODAS" || selectedStatus !== "TODAS") && (
                  <button
                    onClick={() => {
                      setSelectedWeek("TODAS");
                      setSelectedModality("TODAS");
                      setSelectedStatus("TODAS");
                    }}
                    className="text-[9px] font-bold text-red-400 hover:text-red-300 transition-colors bg-red-950/20 border border-red-900/30 px-2 py-0.5 rounded-md cursor-pointer"
                  >
                    Restablecer Filtros
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {/* SEMANA Filter */}
                <div className="space-y-1.5">
                  <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider flex items-center justify-between">
                    <span>Semana de Inicio</span>
                    {selectedWeek !== "TODAS" && (
                      <span className="px-1.5 py-0.5 text-[8px] bg-emerald-950 text-emerald-400 rounded-md border border-emerald-900/30 font-mono font-bold uppercase">Semana {selectedWeek}</span>
                    )}
                  </label>
                  <select
                    value={selectedWeek}
                    onChange={(e) => setSelectedWeek(e.target.value)}
                    className="w-full bg-[#121212] border border-[#222] text-gray-200 text-xs rounded-lg px-3 py-2 focus:outline-none focus:border-emerald-500 transition-colors cursor-pointer font-semibold"
                  >
                    <option value="TODAS">TODAS LAS SEMANAS</option>
                    {uniqueWeeks.map(wk => (
                      <option key={wk} value={wk}>{wk}</option>
                    ))}
                  </select>
                </div>

                {/* MODALIDAD Filter */}
                <div className="space-y-1.5">
                  <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider flex items-center justify-between">
                    <span>Modalidad</span>
                    {selectedModality !== "TODAS" && (
                      <span className="px-1.5 py-0.5 text-[8px] bg-emerald-950 text-emerald-400 rounded-md border border-emerald-900/30 font-mono font-bold uppercase">Activo</span>
                    )}
                  </label>
                  <select
                    value={selectedModality}
                    onChange={(e) => setSelectedModality(e.target.value)}
                    className="w-full bg-[#121212] border border-[#222] text-gray-200 text-xs rounded-lg px-3 py-2 focus:outline-none focus:border-emerald-500 transition-colors cursor-pointer font-semibold"
                  >
                    <option value="TODAS">TODAS LAS MODALIDADES</option>
                    {uniqueModalities.map(mod => (
                      <option key={mod} value={mod}>{mod}</option>
                    ))}
                  </select>
                </div>

                {/* ESTADO Filter */}
                <div className="space-y-1.5">
                  <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider flex items-center justify-between">
                    <span>Estado del Grupo</span>
                    {selectedStatus !== "TODAS" && (
                      <span className="px-1.5 py-0.5 text-[8px] bg-emerald-950 text-emerald-400 rounded-md border border-emerald-900/30 font-mono font-bold uppercase">Activo</span>
                    )}
                  </label>
                  <select
                    value={selectedStatus}
                    onChange={(e) => setSelectedStatus(e.target.value)}
                    className="w-full bg-[#121212] border border-[#222] text-gray-200 text-xs rounded-lg px-3 py-2 focus:outline-none focus:border-emerald-500 transition-colors cursor-pointer font-semibold"
                  >
                    <option value="TODAS">TODOS LOS ESTADOS</option>
                    {uniqueStatuses.map(st => (
                      <option key={st} value={st}>{st}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Success feedback */}
            {syncSuccess && (
              <div className="mt-3.5 p-3 bg-emerald-950/30 border border-emerald-900/35 rounded-lg flex items-center space-x-2.5 text-xs text-emerald-400 animate-fade-in">
                <CheckCircle className="w-4.5 h-4.5 text-emerald-500 shrink-0" />
                <div className="flex-1">
                  <span className="font-bold text-white">Sincronización Exitosa: </span>
                  Se cargaron <strong className="text-emerald-300 font-mono">{sheetsGroups.length} filas</strong> de capacidad en tiempo real directamente desde tu Google Sheet.
                </div>
              </div>
            )}

            {/* Error feedback */}
            {syncError && (
              <div className="mt-3.5 p-3 bg-red-950/30 border border-red-900/35 rounded-lg flex items-start space-x-2.5 text-xs text-red-400 animate-fade-in">
                <AlertTriangle className="w-4.5 h-4.5 text-red-500 shrink-0 mt-0.5" />
                <div className="flex-1">
                  <span className="font-bold text-white">Error de Sincronización: </span>
                  {syncError}
                  <p className="text-[10px] text-gray-400 mt-1">Asegúrate de haber iniciado sesión con Google para otorgar el permiso de lectura de Sheets.</p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Dynamic Campaign & Segment Control Center (Barra de Control de Campaña) */}
        <div className="mb-6 bg-[#0F0F0F] rounded-xl border border-[#1F1F1F] overflow-hidden shadow-xs" id="campaign_selector_bar">
          {/* Banner header with orange accents mimicking the Excel screenshot */}
          <div className="bg-gradient-to-r from-amber-600 to-amber-700 px-5 py-3 flex items-center justify-between border-b border-[#1F1F1F]">
            <div className="flex items-center space-x-2">
              <SlidersHorizontal className="text-white w-4 h-4" />
              <span className="text-xs font-bold text-white uppercase tracking-wider">Selector de Campañas & Segmentos (Alineado con OJT Excel)</span>
            </div>
            <span className="text-[10px] text-amber-100 font-medium font-mono uppercase">VISTA INTEGRAL DE OPERACIONES</span>
          </div>
          
          <div className="p-4 grid grid-cols-1 md:grid-cols-4 gap-4 bg-[#0F0F0F]">
            {/* SEGMENTO Column Selector */}
            <div className="space-y-1.5">
              <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider flex items-center justify-between">
                <span>Segmento</span>
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
              </label>
              <div className="relative">
                <select
                  value={selectedSegment}
                  onChange={(e) => handleSegmentChange(e.target.value)}
                  className="w-full bg-[#121212] border border-[#222] text-gray-200 text-xs rounded-lg px-3 py-2.5 focus:outline-none focus:border-amber-500 transition-colors cursor-pointer font-semibold"
                >
                  {Object.keys(computedCampaignHierarchy).map(seg => (
                    <option key={seg} value={seg}>{seg}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* AREA / TRASLADO Column */}
            <div className="space-y-1.5">
              <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                Área / Traslado
              </label>
              <div className="relative">
                <select
                  disabled
                  className="w-full bg-[#0A0A0A] border border-[#1A1A1A] text-gray-500 text-xs rounded-lg px-3 py-2.5 font-semibold cursor-not-allowed"
                >
                  <option>RECLUTAMIENTO</option>
                  <option>OPERACIONES</option>
                  <option>RECUPERADO</option>
                </select>
              </div>
            </div>

            {/* CAMPAÑA Column Selector */}
            <div className="space-y-1.5">
              <label className="block text-[10px] font-bold text-amber-500 uppercase tracking-wider flex items-center justify-between">
                <span>Campaña</span>
                <span className="px-1.5 py-0.5 text-[8px] bg-amber-950/40 text-amber-400 rounded-md border border-amber-900/30 uppercase font-mono">Filtrado</span>
              </label>
              <div className="relative">
                <select
                  value={selectedCampaign}
                  onChange={(e) => setSelectedCampaign(e.target.value)}
                  className="w-full bg-[#121212] border border-amber-900/30 text-amber-300 text-xs rounded-lg px-3 py-2.5 focus:outline-none focus:border-amber-500 transition-colors cursor-pointer font-semibold bg-amber-950/10"
                >
                  {Object.keys(computedCampaignHierarchy[selectedSegment] || {}).map(camp => (
                    <option key={camp} value={camp}>{camp}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* GRUPO DE CAPACITACION Column */}
            <div className="space-y-1.5">
              <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                Grupos Activos ({filteredGroups.length})
              </label>
              <div className="flex items-center space-x-1 py-1.5 px-3 bg-[#121212] border border-[#222] rounded-lg min-h-[42px] overflow-x-auto">
                {filteredGroups.length === 0 ? (
                  <span className="text-[10px] text-gray-500 font-medium font-mono py-1">Sin grupos con este filtro</span>
                ) : (
                  filteredGroups.map((grp) => (
                    <span key={grp} className="text-[10px] font-bold font-mono px-2 py-0.5 bg-[#1C1C1C] text-amber-400 rounded-md border border-amber-900/20 shrink-0">
                      {grp}
                    </span>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Dynamic Alert Banner based on selection */}
        <div className="mb-6 p-4 bg-[#1A150F] border border-[#3A2A1A] rounded-xl flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3" id="risk_alert_banner">
          <div className="flex items-start space-x-3 text-amber-400">
            <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
            {selectedSegment === "CLARO PERU" && selectedCampaign === "CLARO POSTPAGO" ? (
              <div>
                <span className="font-bold text-xs uppercase tracking-wider block">Alerta de Riesgo Operacional (GPE-2026044-2)</span>
                <p className="text-xs text-gray-300 mt-0.5">El grupo a cargo de Danilo Aldair registra una tasa de deserción acumulada del <strong className="text-amber-300">45.4%</strong> debido a motivos familiares y de salud. Se sugiere capacitación asistida urgente.</p>
              </div>
            ) : (
              <div>
                <span className="font-bold text-xs uppercase tracking-wider block">Alerta de Monitoreo OJT ({computedCampaignHierarchy[selectedSegment]?.[selectedCampaign]?.[0] || "GPE-2026"})</span>
                <p className="text-xs text-gray-300 mt-0.5">La campaña <strong className="text-amber-300">{selectedCampaign}</strong> registra mermas activas por condiciones de teletrabajo y facilidades técnicas. Formador: {databaseAgents[0]?.nombreFormador || "Asignado"}.</p>
              </div>
            )}
          </div>
          <button 
            onClick={() => setActiveTab("ai")}
            className="text-xs font-bold text-blue-400 hover:text-blue-300 shrink-0 bg-[#1A1A1A] border border-[#2A2A2A] px-3 py-1.5 rounded-lg hover:bg-[#252525] transition-colors"
          >
            Ver análisis IA &rarr;
          </button>
        </div>
          </>
        )}

        {/* Tab contents router */}
        <div id="active_tab_container" className="transition-opacity duration-300">
          {activeTab === "dashboard" && (
            <DashboardTab 
              agents={dashboardAgents} 
              campaign={selectedCampaign} 
              segment={selectedSegment} 
            />
          )}
          {activeTab === "database" && (
            <DatabaseTab 
              agents={databaseAgents}
              agentsSheetsUrl={agentsSheetsUrl}
              setAgentsSheetsUrl={setAgentsSheetsUrl}
              isAgentsSyncing={isAgentsSyncing}
              agentsSyncError={agentsSyncError}
              agentsSyncSuccess={agentsSyncSuccess}
              handleAgentsSheetsSync={handleAgentsSheetsSync}
              handleClearAgentsSheets={handleClearAgentsSheets}
              sheetsAgentsCount={sheetsAgents.length}
            />
          )}

          {activeTab === "ai" && (
            <AITab 
              dashboardAgents={dashboardAgents} 
              databaseAgents={databaseAgents} 
              currentSegment={selectedSegment}
              currentCampaign={selectedCampaign}
            />
          )}
        </div>
      </main>

      {/* Footer footer info */}
      <footer className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 mt-12 border-t border-[#1F1F1F] text-center" id="app_footer">
        <p className="text-xs text-gray-500">Desarrollado para la Gerencia de Operaciones & Capacitación de {selectedCampaign} ({selectedSegment}).</p>
        <p className="text-[10px] text-gray-600 mt-1">© 2026 Google AI Studio Build. Todos los derechos reservados.</p>
      </footer>
    </div>
  );
}
