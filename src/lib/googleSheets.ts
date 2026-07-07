/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { CapacityGroup, DatabaseAgent } from "../types";

export function extractSpreadsheetId(urlOrId: string): string {
  const trimmed = urlOrId.trim();
  if (trimmed.includes("docs.google.com/spreadsheets")) {
    const match = trimmed.match(/\/d\/([a-zA-Z0-9-_]+)/);
    if (match) return match[1];
  }
  return trimmed;
}

export function parseExcelDate(val: string | undefined | null): string {
  if (!val) return "";
  const clean = String(val).trim();
  if (!clean) return "";

  // Check if already in YYYY-MM-DD
  if (/^\d{4}-\d{2}-\d{2}$/.test(clean)) {
    return clean;
  }

  // Matches D/M/YYYY, D/M/YY, D-M-YYYY, etc.
  const match = clean.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{2,4})$/);
  if (match) {
    const day = match[1].padStart(2, "0");
    const month = match[2].padStart(2, "0");
    let year = match[3];
    if (year.length === 2) {
      year = "20" + year;
    }
    return `${year}-${month}-${day}`;
  }

  return clean;
}

export function parseGoogleSheetsRows(rows: any[][]): CapacityGroup[] {
  if (!rows || rows.length < 2) return [];

  const headers = rows[0].map((h) => String(h).trim().toUpperCase());

  // Precise column index matching matching user headers exactly
  const colIdx = {
    segmento: headers.findIndex((h) => h === "SEGMENTO" || h.includes("SEGMENTO")),
    area: headers.findIndex((h) => h.includes("AREA") || h.includes("TRASLADO")),
    campana: headers.findIndex((h) => h === "CAMPAÑA" || h === "CAMPANA" || h.includes("CAMPA")),
    grupo: headers.findIndex((h) => h.includes("GRUPO") || h.includes("GPE")),
    semana: headers.findIndex((h) => h === "SEMANA"),
    modalidad: headers.findIndex((h) => h === "MODALIDAD"),
    condicion: headers.findIndex((h) => h.includes("CONDICION") || h.includes("LABORAL")),
    estado: headers.findIndex((h) => h === "ESTADO"),
    fechaInicio: headers.findIndex((h) => h === "FECHA DE INICIO" || (h.includes("INICIO") && !h.includes("OJT") && !h.includes("INGRESO") && !h.includes("OP"))),
    periodo: headers.findIndex((h) => h === "PERIODO" || (h.includes("PERIODO") && !h.includes("INGRESO") && !h.includes("OP"))),
    rangoHorario: headers.findIndex((h) => h.includes("RANGO") || h.includes("HORARIO")),
    fechaInicioOjt: headers.findIndex((h) => h === "FECHA INICIO OJT" || (h.includes("INICIO") && h.includes("OJT"))),
    fechaIngresoOp: headers.findIndex((h) => h === "FECHA INGRESO OP." || h === "FECHA INGRESO OP" || (h.includes("INGRESO") && h.includes("OP") && !h.includes("PERIODO"))),
    rqSolicitado: headers.findIndex((h) => h === "RQ SOLICITADO" || (h.includes("RQ") && h.includes("SOLICITADO") && !h.includes("FTES") && !h.includes("FTE"))),
  };

  const groups: CapacityGroup[] = [];

  for (let i = 1; i < rows.length; i++) {
    const row = rows[i];
    if (!row || row.length === 0) continue;

    const getValue = (idx: number) => {
      if (idx === -1 || idx >= row.length) return "";
      return String(row[idx]).trim();
    };

    const segmento = getValue(colIdx.segmento);
    const grupo = getValue(colIdx.grupo);

    // Skip empty or invalid rows
    if (!segmento && !grupo) continue;

    groups.push({
      segmento: segmento || "CLARO PERU",
      area: getValue(colIdx.area) || "RECLUTAMIENTO",
      campana: getValue(colIdx.campana) || "CLARO POSTPAGO",
      grupo: grupo || "GPE-2026",
      semana: getValue(colIdx.semana) || "SEM 24",
      modalidad: getValue(colIdx.modalidad) || "PRESENCIAL",
      condicion: getValue(colIdx.condicion) || "FULL TIME",
      estado: getValue(colIdx.estado) || "EN CURSO",
      fechaInicio: parseExcelDate(getValue(colIdx.fechaInicio)),
      periodo: getValue(colIdx.periodo) || "202606",
      rangoHorario: getValue(colIdx.rangoHorario) || "08:00-19:00",
      fechaInicioOjt: parseExcelDate(getValue(colIdx.fechaInicioOjt)),
      fechaIngresoOp: parseExcelDate(getValue(colIdx.fechaIngresoOp)),
      rqSolicitado: getValue(colIdx.rqSolicitado) || "0",
    });
  }

  return groups;
}

export async function fetchGoogleSheetData(
  spreadsheetId: string,
  accessToken: string
): Promise<CapacityGroup[]> {
  const cleanId = extractSpreadsheetId(spreadsheetId);
  if (!cleanId) {
    throw new Error("ID o URL de Google Sheets inválido.");
  }

  // Fetch from A1 to AG1000 to cover all columns and up to 1000 rows
  const url = `https://sheets.googleapis.com/v4/spreadsheets/${cleanId}/values/A1:AG1000`;

  const res = await fetch(url, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (!res.ok) {
    const errData = await res.json().catch(() => ({}));
    const errMsg = errData?.error?.message || `Error HTTP ${res.status}`;
    throw new Error(`Error de Google Sheets API: ${errMsg}`);
  }

  const data = await res.json();
  if (!data.values) {
    throw new Error("No se encontraron filas de datos en el documento. Asegúrate de que la hoja de cálculo no esté vacía.");
  }

  return parseGoogleSheetsRows(data.values);
}

export function parseGoogleSheetsAgents(rows: any[][]): DatabaseAgent[] {
  if (!rows || rows.length < 2) return [];

  const headers = rows[0].map((h) => String(h).trim().toUpperCase());

  // Match the database agent columns precisely
  const colIdx = {
    periodoInicio: headers.findIndex((h) => h === "PERIODO_INICIO" || h === "PERIODO" || h.includes("PERIODO_INICIO") || h === "PERIODO_INICIO"),
    segmento: headers.findIndex((h) => h === "SEGMENTO" || h.includes("SEGMENTO")),
    semana: headers.findIndex((h) => h === "SEMANA"),
    usuario: headers.findIndex((h) => h === "USUARIO"),
    documento: headers.findIndex((h) => h === "DOCUMENTO"),
    apPaterno: headers.findIndex((h) => h === "AP_PATERNO" || h === "AP PATERNO" || h.includes("AP_PATER") || h.includes("PATERNO")),
    apMaterno: headers.findIndex((h) => h === "AP_MATERNO" || h === "AP MATERNO" || h.includes("AP_MATER") || h.includes("MATERNO")),
    nombres: headers.findIndex((h) => h === "NOMBRES" || (h.includes("NOMBRE") && !h.includes("FORMADOR"))),
    campana: headers.findIndex((h) => h === "CAMPAÑA" || h === "CAMPANA" || h.includes("CAMPA")),
    gpe: headers.findIndex((h) => h === "GPE" || h === "GRUPO" || h.includes("GPE")),
    documentoFormador: headers.findIndex((h) => h === "DOCUMENTO_FORMADOR" || h === "DOCUMENTO FORMADOR"),
    nombreFormador: headers.findIndex((h) => h === "NOMBRE_FORMADOR" || h === "NOMBRE FORMADOR" || (h.includes("FORMADOR") && h.includes("NOM"))),
    ultEstado: headers.findIndex((h) => h === "ULT_ESTADO" || h === "ULT ESTADO" || h === "ULTIMO ESTADO"),
    fechaInicio: headers.findIndex((h) => h === "FECHA_INICIO" || h === "FECHA INICIO" || h === "FECHA DE INICIO" || (h.includes("INICIO") && !h.includes("OJT") && !h.includes("IOP"))),
    fechaInicioOjt: headers.findIndex((h) => h === "FECHA_INICIO_OJT" || h === "FECHA INICIO OJT" || (h.includes("INI") && h.includes("OJT"))),
    fechaIngresoOp: headers.findIndex((h) => h === "FECHA_INGRESO_OP" || h === "FECHA INGRESO OP." || h === "FECHA INGRESO OP" || (h.includes("INGRESO") && h.includes("OP"))),
    estadoGrupo: headers.findIndex((h) => h === "ESTADO_GRUPO" || h === "ESTADO GRUPO" || h.includes("ESTADO_G") || h.includes("ESTADO G")),
    fechaBaja: headers.findIndex((h) => h === "FECHA_BAJA" || h === "FECHA BAJA" || h.includes("BAJA")),
    motivoBaja: headers.findIndex((h) => h === "MOTIVO_BAJA" || h === "MOTIVO BAJA" || h.includes("MOTIVO")),
    diasConex: headers.findIndex((h) => h === "DIAS_CONEX" || h === "DIAS CONEX" || h === "DIA_CONEX" || h === "DIA CONEX" || h.includes("CONEX") || h === "DIAS_A"),
    demoraFirma: headers.findIndex((h) => h === "DEMORA EN FIRMA" || h === "DEMORA EN LA FIRMA" || h === "DEMORA FIRMA" || h.includes("DEMORA")),
    estadoOjt: headers.findIndex((h) => h === "ESTADO" || h === "ESTADO_OJT" || h.includes("ESTADO_OJT")),
    modalidad: headers.findIndex((h) => h === "MODALIDAD"),
    condicion: headers.findIndex((h) => h === "CONDICION" || h === "CONDICION LABORAL" || h.includes("CONDICION")),
  };

  const agents: DatabaseAgent[] = [];

  for (let i = 1; i < rows.length; i++) {
    const row = rows[i];
    if (!row || row.length === 0) continue;

    const getValue = (idx: number) => {
      if (idx === -1 || idx >= row.length) return "";
      return String(row[idx]).trim();
    };

    const usuario = getValue(colIdx.usuario);
    const documento = getValue(colIdx.documento);
    if (!usuario && !documento) continue; // Skip empty rows

    const rawUltEstado = getValue(colIdx.ultEstado).toUpperCase();
    const ultEstado: "ACTIVO" | "CESADO" = rawUltEstado.includes("CESADO") || rawUltEstado === "CESADO" ? "CESADO" : "ACTIVO";

    const rawDiasConex = getValue(colIdx.diasConex);
    const diasConex = parseInt(rawDiasConex) || 0;

    agents.push({
      periodoInicio: getValue(colIdx.periodoInicio) || "202606",
      segmento: getValue(colIdx.segmento) || "CLARO PERU",
      semana: getValue(colIdx.semana) || "SEM 24",
      usuario: usuario || ("E" + Math.floor(1000000 + Math.random() * 9000000)),
      documento: documento || String(Math.floor(10000000 + Math.random() * 90000000)),
      apPaterno: getValue(colIdx.apPaterno) || "GARCIA",
      apMaterno: getValue(colIdx.apMaterno) || "PEREZ",
      nombres: getValue(colIdx.nombres) || "AGENTE",
      campana: getValue(colIdx.campana) || "CLARO POSTPAGO",
      gpe: getValue(colIdx.gpe) || "GPE-2026",
      documentoFormador: getValue(colIdx.documentoFormador) || "47617817",
      nombreFormador: getValue(colIdx.nombreFormador) || "MARCO ANTONIO ALVARADO AVILA",
      ultEstado,
      fechaInicio: parseExcelDate(getValue(colIdx.fechaInicio)) || "2026-06-06",
      fechaInicioOjt: parseExcelDate(getValue(colIdx.fechaInicioOjt)) || "2026-06-19",
      fechaIngresoOp: parseExcelDate(getValue(colIdx.fechaIngresoOp)) || "2026-06-26",
      estadoGrupo: getValue(colIdx.estadoGrupo) || "EN CURSO",
      fechaBaja: parseExcelDate(getValue(colIdx.fechaBaja)) || undefined,
      motivoBaja: getValue(colIdx.motivoBaja) || undefined,
      diasConex,
      demoraFirma: getValue(colIdx.demoraFirma) || "1 dias",
      estadoOjt: getValue(colIdx.estadoOjt) || (ultEstado === "CESADO" ? "Cesado en Teoria" : "En curso OJT"),
      modalidad: getValue(colIdx.modalidad) || "PRESENCIAL",
      condicion: getValue(colIdx.condicion) || "FULL TIME",
    });
  }

  return agents;
}

export async function fetchGoogleSheetAgents(
  spreadsheetId: string,
  accessToken: string
): Promise<DatabaseAgent[]> {
  const cleanId = extractSpreadsheetId(spreadsheetId);
  if (!cleanId) {
    throw new Error("ID o URL de Google Sheets inválido.");
  }

  // Fetch from A1 to AZ1000 to cover all columns of the agent database
  const url = `https://sheets.googleapis.com/v4/spreadsheets/${cleanId}/values/A1:AZ1000`;

  const res = await fetch(url, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (!res.ok) {
    const errData = await res.json().catch(() => ({}));
    const errMsg = errData?.error?.message || `Error HTTP ${res.status}`;
    throw new Error(`Error de Google Sheets API: ${errMsg}`);
  }

  const data = await res.json();
  if (!data.values) {
    throw new Error("No se encontraron filas de datos en el documento. Asegúrate de que la hoja de cálculo no esté vacía.");
  }

  return parseGoogleSheetsAgents(data.values);
}
