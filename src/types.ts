/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface AgentProjection {
  proceso: string;
  grupo: string;
  estado: "ACTIVO" | "CESADO";
  capacitador: string;
  documento: string;
  usuario: string;
  nombres: string;
  diasConex: number;
  proyDia1: "Aprobado" | "Desaprobado" | "Pendiente" | "Sin gestión";
  proyDia2: "Aprobado" | "Desaprobado" | "Pendiente" | "Sin gestión";
  preProy1_2: "Aprobado" | "Desaprobado" | "Pendiente" | "Sin gestión";
  proyDia3: "Aprobado" | "Desaprobado" | "Pendiente" | "Sin gestión";
  proyDia4: "Aprobado" | "Desaprobado" | "Pendiente" | "Sin gestión";
  proyDia5: "Aprobado" | "Desaprobado" | "Pendiente" | "Sin gestión";
  proyOJT3_5: "Aprobado" | "Desaprobado" | "Pendiente" | "Sin gestión" | "Cesado";
  resultadoFinal: "Aprobado" | "Desaprobado" | "Pendiente" | "Sin gestión" | "Cesado";
}

export interface DatabaseAgent {
  periodoInicio: string;
  segmento: string;
  semana: string;
  usuario: string;
  documento: string;
  apPaterno: string;
  apMaterno: string;
  nombres: string;
  campana: string;
  gpe: string;
  documentoFormador: string;
  nombreFormador: string;
  ultEstado: "ACTIVO" | "CESADO";
  fechaInicio: string;
  fechaInicioOjt: string;
  fechaIngresoOp: string;
  estadoGrupo: string;
  fechaBaja?: string;
  motivoBaja?: string;
  diasConex: number;
  demoraFirma?: string;
  estadoOjt: string; // e.g. "En curso OJT", "Cesado en OJT", "Cesado en Teoria", "En curso Teoria"
  modalidad?: string;
  condicion?: string;
}

export interface CapacityGroup {
  segmento: string;
  area: string;
  campana: string;
  grupo: string;
  semana: string;
  modalidad: string;
  condicion: string;
  estado: string;
  fechaInicio: string;
  periodo: string;
  rangoHorario: string;
  fechaInicioOjt: string;
  fechaIngresoOp: string;
  rqSolicitado: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "model";
  text: string;
  timestamp: string;
}

export interface DashboardStats {
  totalAgentes: number;
  activos: number;
  cesados: number;
  tasaCesados: number;
  diaConexionStats: {
    dia1: number;
    dia2: number;
    dia3: number;
    dia4: number;
    dia5: number;
    masDe5: number;
    sinGestion: number;
  };
  preProyDia1: {
    aprobado: number;
    desaprobado: number;
    pendiente: number;
    sinGestion: number;
  };
  preProyDia1_2: {
    aprobado: number;
    desaprobado: number;
    pendiente: number;
    sinGestion: number;
  };
  proyOJT3_5: {
    aprobado: number;
    desaprobado: number;
    pendiente: number;
    cesado: number;
    sinGestion: number;
  };
  ingresosDia1: number;
  ingresosDia1_2: number;
  ingresos3_5: number;
}
