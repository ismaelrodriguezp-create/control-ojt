/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { AgentProjection, DatabaseAgent, CapacityGroup } from "../types";

// Agentes de la primera pestaña (DETALLE Dashboard) - Mapeados directamente de la base de datos para evitar duplicados.
// Declarado dinámicamente más abajo.

// Agentes de la base de datos completa (Segunda pestaña, extraído de la captura)
export const originalDatabaseAgents: DatabaseAgent[] = [
  {
    periodoInicio: "202606",
    segmento: "CLARO PERU",
    semana: "SEM24",
    usuario: "E8725485",
    documento: "46054147",
    apPaterno: "ADRIANZEN",
    apMaterno: "MELENDRES",
    nombres: "YESICA MARIBEL",
    campana: "CLARO POSTPAGO",
    gpe: "GPE-2026044-1",
    documentoFormador: "74738145",
    nombreFormador: "KAROL XIOMARA RUMINO PELAEZ",
    ultEstado: "ACTIVO",
    fechaInicio: "2026-06-12",
    fechaInicioOjt: "2026-06-25",
    fechaIngresoOp: "2026-07-03",
    estadoGrupo: "EN CURSO",
    diasConex: 12,
    estadoOjt: "En curso OJT",
    demoraFirma: "1 dias",
  },
  {
    periodoInicio: "202606",
    segmento: "CLARO PERU",
    semana: "SEM24",
    usuario: "E8725486",
    documento: "60450744",
    apPaterno: "ALCANTARA",
    apMaterno: "PERALTA",
    nombres: "CINTHIA MARISOL",
    campana: "CLARO POSTPAGO",
    gpe: "GPE-2026044-1",
    documentoFormador: "74738145",
    nombreFormador: "KAROL XIOMARA RUMINO PELAEZ",
    ultEstado: "ACTIVO",
    fechaInicio: "2026-06-12",
    fechaInicioOjt: "2026-06-25",
    fechaIngresoOp: "2026-07-03",
    estadoGrupo: "EN CURSO",
    diasConex: 12,
    estadoOjt: "En curso OJT",
    demoraFirma: "1 dias",
  },
  {
    periodoInicio: "202606",
    segmento: "CLARO PERU",
    semana: "SEM24",
    usuario: "E8725487",
    documento: "60038239",
    apPaterno: "ALIAGA",
    apMaterno: "RONCAL",
    nombres: "ALFONSO OBED",
    campana: "CLARO POSTPAGO",
    gpe: "GPE-2026044-1",
    documentoFormador: "74738145",
    nombreFormador: "KAROL XIOMARA RUMINO PELAEZ",
    ultEstado: "ACTIVO",
    fechaInicio: "2026-06-12",
    fechaInicioOjt: "2026-06-25",
    fechaIngresoOp: "2026-07-03",
    estadoGrupo: "EN CURSO",
    diasConex: 12,
    estadoOjt: "En curso OJT",
    demoraFirma: "1 dias",
  },
  {
    periodoInicio: "202606",
    segmento: "CLARO PERU",
    semana: "SEM24",
    usuario: "E8725488",
    documento: "70446580",
    apPaterno: "APOLAYA",
    apMaterno: "GOMEZ",
    nombres: "CARMEN CECILIA",
    campana: "CLARO POSTPAGO",
    gpe: "GPE-2026044-1",
    documentoFormador: "74738145",
    nombreFormador: "KAROL XIOMARA RUMINO PELAEZ",
    ultEstado: "ACTIVO",
    fechaInicio: "2026-06-12",
    fechaInicioOjt: "2026-06-25",
    fechaIngresoOp: "2026-07-03",
    estadoGrupo: "EN CURSO",
    diasConex: 12,
    estadoOjt: "En curso OJT",
    demoraFirma: "1 dias",
  },
  {
    periodoInicio: "202606",
    segmento: "CLARO PERU",
    semana: "SEM24",
    usuario: "E8725489",
    documento: "60450043",
    apPaterno: "BARRANTES",
    apMaterno: "RAMIREZ",
    nombres: "STEFFANNY ALEXANDRA",
    campana: "CLARO POSTPAGO",
    gpe: "GPE-2026044-1",
    documentoFormador: "74738145",
    nombreFormador: "KAROL XIOMARA RUMINO PELAEZ",
    ultEstado: "ACTIVO",
    fechaInicio: "2026-06-12",
    fechaInicioOjt: "2026-06-25",
    fechaIngresoOp: "2026-07-03",
    estadoGrupo: "EN CURSO",
    diasConex: 12,
    estadoOjt: "En curso OJT",
    demoraFirma: "1 dias",
  },
  {
    periodoInicio: "202606",
    segmento: "CLARO PERU",
    semana: "SEM24",
    usuario: "E8725490",
    documento: "72198888",
    apPaterno: "CASTILLO",
    apMaterno: "FLORES",
    nombres: "ROXIE VALENTINA",
    campana: "CLARO POSTPAGO",
    gpe: "GPE-2026044-1",
    documentoFormador: "74738145",
    nombreFormador: "KAROL XIOMARA RUMINO PELAEZ",
    ultEstado: "ACTIVO",
    fechaInicio: "2026-06-12",
    fechaInicioOjt: "2026-06-25",
    fechaIngresoOp: "2026-07-03",
    estadoGrupo: "EN CURSO",
    diasConex: 11,
    estadoOjt: "En curso OJT",
    demoraFirma: "1 dias",
  },
  {
    periodoInicio: "202606",
    segmento: "CLARO PERU",
    semana: "SEM24",
    usuario: "E8725491",
    documento: "77504787",
    apPaterno: "FERNANDEZ",
    apMaterno: "MENDOZA",
    nombres: "LISBETH",
    campana: "CLARO POSTPAGO",
    gpe: "GPE-2026044-1",
    documentoFormador: "74738145",
    nombreFormador: "KAROL XIOMARA RUMINO PELAEZ",
    ultEstado: "CESADO",
    fechaInicio: "2026-06-12",
    fechaInicioOjt: "2026-06-25",
    fechaIngresoOp: "2026-07-03",
    estadoGrupo: "EN CURSO",
    fechaBaja: "2026-06-17",
    motivoBaja: "VIAJE",
    diasConex: 3,
    estadoOjt: "Cesado en Teoria",
  },
  {
    periodoInicio: "202606",
    segmento: "CLARO PERU",
    semana: "SEM24",
    usuario: "E8725492",
    documento: "73262440",
    apPaterno: "GARCIA",
    apMaterno: "QUISPE",
    nombres: "WENDOLY ISABEL",
    campana: "CLARO POSTPAGO",
    gpe: "GPE-2026044-1",
    documentoFormador: "74738145",
    nombreFormador: "KAROL XIOMARA RUMINO PELAEZ",
    ultEstado: "ACTIVO",
    fechaInicio: "2026-06-12",
    fechaInicioOjt: "2026-06-25",
    fechaIngresoOp: "2026-07-03",
    estadoGrupo: "EN CURSO",
    diasConex: 12,
    estadoOjt: "En curso OJT",
    demoraFirma: "1 dias",
  },
  {
    periodoInicio: "202606",
    segmento: "CLARO PERU",
    semana: "SEM24",
    usuario: "E8725493",
    documento: "73966616",
    apPaterno: "GONZALES",
    apMaterno: "ROSAS",
    nombres: "GERALDINE NICOLE",
    campana: "CLARO POSTPAGO",
    gpe: "GPE-2026044-1",
    documentoFormador: "74738145",
    nombreFormador: "KAROL XIOMARA RUMINO PELAEZ",
    ultEstado: "ACTIVO",
    fechaInicio: "2026-06-12",
    fechaInicioOjt: "2026-06-25",
    fechaIngresoOp: "2026-07-03",
    estadoGrupo: "EN CURSO",
    diasConex: 12,
    estadoOjt: "En curso OJT",
    demoraFirma: "1 dias",
  },
  {
    periodoInicio: "202606",
    segmento: "CLARO PERU",
    semana: "SEM24",
    usuario: "E8725494",
    documento: "46594404",
    apPaterno: "HERNANDEZ",
    apMaterno: "GUTIERREZ",
    nombres: "VICENTE PABLO ANTONIO",
    campana: "CLARO POSTPAGO",
    gpe: "GPE-2026044-1",
    documentoFormador: "74738145",
    nombreFormador: "KAROL XIOMARA RUMINO PELAEZ",
    ultEstado: "ACTIVO",
    fechaInicio: "2026-06-12",
    fechaInicioOjt: "2026-06-25",
    fechaIngresoOp: "2026-07-03",
    estadoGrupo: "EN CURSO",
    diasConex: 12,
    estadoOjt: "En curso OJT",
    demoraFirma: "1 dias",
  },
  {
    periodoInicio: "202606",
    segmento: "CLARO PERU",
    semana: "SEM24",
    usuario: "E8725495",
    documento: "73149382",
    apPaterno: "HUAMAN",
    apMaterno: "COTOS",
    nombres: "ZAIDA MILUZKA ISABEL",
    campana: "CLARO POSTPAGO",
    gpe: "GPE-2026044-1",
    documentoFormador: "74738145",
    nombreFormador: "KAROL XIOMARA RUMINO PELAEZ",
    ultEstado: "CESADO",
    fechaInicio: "2026-06-12",
    fechaInicioOjt: "2026-06-25",
    fechaIngresoOp: "2026-07-03",
    estadoGrupo: "EN CURSO",
    fechaBaja: "2026-06-22",
    motivoBaja: "FAMILIAR",
    diasConex: 9,
    estadoOjt: "Cesado en Teoria",
  },
  {
    periodoInicio: "202606",
    segmento: "CLARO PERU",
    semana: "SEM24",
    usuario: "E8725496",
    documento: "75268013",
    apPaterno: "HUANCA",
    apMaterno: "CAMARGO",
    nombres: "EDWARD SANTIAGO",
    campana: "CLARO POSTPAGO",
    gpe: "GPE-2026044-1",
    documentoFormador: "74738145",
    nombreFormador: "KAROL XIOMARA RUMINO PELAEZ",
    ultEstado: "CESADO",
    fechaInicio: "2026-06-12",
    fechaInicioOjt: "2026-06-25",
    fechaIngresoOp: "2026-07-03",
    estadoGrupo: "EN CURSO",
    fechaBaja: "2026-06-22",
    motivoBaja: "OFERTA LABORAL",
    diasConex: 10,
    estadoOjt: "Cesado en Teoria",
  },
  {
    periodoInicio: "202606",
    segmento: "CLARO PERU",
    semana: "SEM24",
    usuario: "E8725497",
    documento: "75647312",
    apPaterno: "MAMANI",
    apMaterno: "FLORES",
    nombres: "MILAGROS DE LOS ANGELES",
    campana: "CLARO POSTPAGO",
    gpe: "GPE-2026044-1",
    documentoFormador: "74738145",
    nombreFormador: "KAROL XIOMARA RUMINO PELAEZ",
    ultEstado: "ACTIVO",
    fechaInicio: "2026-06-12",
    fechaInicioOjt: "2026-06-25",
    fechaIngresoOp: "2026-07-03",
    estadoGrupo: "EN CURSO",
    diasConex: 12,
    estadoOjt: "En curso OJT",
    demoraFirma: "1 dias",
  },
  {
    periodoInicio: "202606",
    segmento: "CLARO PERU",
    semana: "SEM24",
    usuario: "E8725498",
    documento: "44240616",
    apPaterno: "MARIÑOS",
    apMaterno: "ZEGARRA",
    nombres: "MONICA GUISELLA",
    campana: "CLARO POSTPAGO",
    gpe: "GPE-2026044-1",
    documentoFormador: "74738145",
    nombreFormador: "KAROL XIOMARA RUMINO PELAEZ",
    ultEstado: "ACTIVO",
    fechaInicio: "2026-06-12",
    fechaInicioOjt: "2026-06-25",
    fechaIngresoOp: "2026-07-03",
    estadoGrupo: "EN CURSO",
    diasConex: 12,
    estadoOjt: "En curso OJT",
    demoraFirma: "1 dias",
  },
  {
    periodoInicio: "202606",
    segmento: "CLARO PERU",
    semana: "SEM24",
    usuario: "E8725499",
    documento: "61010001",
    apPaterno: "MARQUEZ",
    apMaterno: "CRISPIN",
    nombres: "NAYELY",
    campana: "CLARO POSTPAGO",
    gpe: "GPE-2026044-1",
    documentoFormador: "74738145",
    nombreFormador: "KAROL XIOMARA RUMINO PELAEZ",
    ultEstado: "ACTIVO",
    fechaInicio: "2026-06-12",
    fechaInicioOjt: "2026-06-25",
    fechaIngresoOp: "2026-07-03",
    estadoGrupo: "EN CURSO",
    diasConex: 10,
    estadoOjt: "En curso OJT",
    demoraFirma: "1 dias",
  },
  {
    periodoInicio: "202606",
    segmento: "CLARO PERU",
    semana: "SEM24",
    usuario: "E8725509",
    documento: "76186480",
    apPaterno: "MORANTE",
    apMaterno: "VALDERRAMA",
    nombres: "SILVIO GEANFRANCO DAVID",
    campana: "CLARO POSTPAGO",
    gpe: "GPE-2026044-1",
    documentoFormador: "74738145",
    nombreFormador: "KAROL XIOMARA RUMINO PELAEZ",
    ultEstado: "ACTIVO",
    fechaInicio: "2026-06-12",
    fechaInicioOjt: "2026-06-25",
    fechaIngresoOp: "2026-07-03",
    estadoGrupo: "EN CURSO",
    diasConex: 12,
    estadoOjt: "En curso OJT",
    demoraFirma: "1 dias",
  },
  {
    periodoInicio: "202606",
    segmento: "CLARO PERU",
    semana: "SEM24",
    usuario: "E8725510",
    documento: "47403655",
    apPaterno: "MUÑOZ",
    apMaterno: "GONZALES",
    nombres: "GABRIELA ANGELICA",
    campana: "CLARO POSTPAGO",
    gpe: "GPE-2026044-1",
    documentoFormador: "74738145",
    nombreFormador: "KAROL XIOMARA RUMINO PELAEZ",
    ultEstado: "ACTIVO",
    fechaInicio: "2026-06-12",
    fechaInicioOjt: "2026-06-25",
    fechaIngresoOp: "2026-07-03",
    estadoGrupo: "EN CURSO",
    diasConex: 12,
    estadoOjt: "En curso OJT",
    demoraFirma: "1 dias",
  },
  {
    periodoInicio: "202606",
    segmento: "CLARO PERU",
    semana: "SEM24",
    usuario: "E8725511",
    documento: "72399754",
    apPaterno: "HURTADO",
    apMaterno: "ORE",
    nombres: "FLOR DE MARIA",
    campana: "CLARO POSTPAGO",
    gpe: "GPE-2026044-1",
    documentoFormador: "74738145",
    nombreFormador: "KAROL XIOMARA RUMINO PELAEZ",
    ultEstado: "ACTIVO",
    fechaInicio: "2026-06-12",
    fechaInicioOjt: "2026-06-25",
    fechaIngresoOp: "2026-07-03",
    estadoGrupo: "EN CURSO",
    diasConex: 12,
    estadoOjt: "En curso OJT",
    demoraFirma: "1 dias",
  },
  {
    periodoInicio: "202606",
    segmento: "CLARO PERU",
    semana: "SEM24",
    usuario: "E8725513",
    documento: "46417333",
    apPaterno: "NEYRA",
    apMaterno: "SENM",
    nombres: "ANAMILLE JHOSELINE",
    campana: "CLARO POSTPAGO",
    gpe: "GPE-2026044-1",
    documentoFormador: "74738145",
    nombreFormador: "KAROL XIOMARA RUMINO PELAEZ",
    ultEstado: "ACTIVO",
    fechaInicio: "2026-06-12",
    fechaInicioOjt: "2026-06-25",
    fechaIngresoOp: "2026-07-03",
    estadoGrupo: "EN CURSO",
    diasConex: 12,
    estadoOjt: "En curso OJT",
    demoraFirma: "1 dias",
  },
  {
    periodoInicio: "202606",
    segmento: "CLARO PERU",
    semana: "SEM24",
    usuario: "E8725514",
    documento: "72523175",
    apPaterno: "PAREDES",
    apMaterno: "MONTALVAN",
    nombres: "DIANA ONELIA DE GALES",
    campana: "CLARO POSTPAGO",
    gpe: "GPE-2026044-1",
    documentoFormador: "74738145",
    nombreFormador: "KAROL XIOMARA RUMINO PELAEZ",
    ultEstado: "ACTIVO",
    fechaInicio: "2026-06-12",
    fechaInicioOjt: "2026-06-25",
    fechaIngresoOp: "2026-07-03",
    estadoGrupo: "EN CURSO",
    diasConex: 12,
    estadoOjt: "En curso OJT",
    demoraFirma: "1 dias",
  },
  {
    periodoInicio: "202606",
    segmento: "CLARO PERU",
    semana: "SEM24",
    usuario: "E8725515",
    documento: "46435655",
    apPaterno: "PAREDES",
    apMaterno: "ALBINES",
    nombres: "KARINA",
    campana: "CLARO POSTPAGO",
    gpe: "GPE-2026044-1",
    documentoFormador: "74738145",
    nombreFormador: "KAROL XIOMARA RUMINO PELAEZ",
    ultEstado: "CESADO",
    fechaInicio: "2026-06-12",
    fechaInicioOjt: "2026-06-25",
    fechaIngresoOp: "2026-07-03",
    estadoGrupo: "EN CURSO",
    fechaBaja: "2026-06-22",
    motivoBaja: "FACILIDADES TÉCNICAS",
    diasConex: 6,
    estadoOjt: "Cesado en Teoria",
  },
  {
    periodoInicio: "202606",
    segmento: "CLARO PERU",
    semana: "SEM24",
    usuario: "E8725516",
    documento: "77908272",
    apPaterno: "VILCHEZ",
    apMaterno: "VALENCIA",
    nombres: "ANA ELIZABETH",
    campana: "CLARO POSTPAGO",
    gpe: "GPE-2026044-1",
    documentoFormador: "74738145",
    nombreFormador: "KAROL XIOMARA RUMINO PELAEZ",
    ultEstado: "CESADO",
    fechaInicio: "2026-06-12",
    fechaInicioOjt: "2026-06-25",
    fechaIngresoOp: "2026-07-03",
    estadoGrupo: "EN CURSO",
    fechaBaja: "2026-06-24",
    motivoBaja: "FACILIDADES TÉCNICAS",
    diasConex: 9,
    estadoOjt: "Cesado en Teoria",
  },
  // Formador: DANILO ALDAIR VELASQUEZ TESEN (Grupo GPE-2026044-2)
  {
    periodoInicio: "202606",
    segmento: "CLARO PERU",
    semana: "SEM24",
    usuario: "E8725467",
    documento: "72759713",
    apPaterno: "AZABACHE",
    apMaterno: "CCORAHUA",
    nombres: "ALEXANDRA JIMENA",
    campana: "CLARO POSTPAGO",
    gpe: "GPE-2026044-2",
    documentoFormador: "75948069",
    nombreFormador: "DANILO ALDAIR VELASQUEZ TESEN",
    ultEstado: "CESADO",
    fechaInicio: "2026-06-12",
    fechaInicioOjt: "2026-06-25",
    fechaIngresoOp: "2026-07-03",
    estadoGrupo: "EN CURSO",
    fechaBaja: "2026-06-26",
    motivoBaja: "FAMILIAR",
    diasConex: 11,
    estadoOjt: "Cesado en Teoria",
  },
  {
    periodoInicio: "202606",
    segmento: "CLARO PERU",
    semana: "SEM24",
    usuario: "E8725468",
    documento: "47469040",
    apPaterno: "BARAZORDA",
    apMaterno: "CLAROS",
    nombres: "CLARA INÉS",
    campana: "CLARO POSTPAGO",
    gpe: "GPE-2026044-2",
    documentoFormador: "75948069",
    nombreFormador: "DANILO ALDAIR VELASQUEZ TESEN",
    ultEstado: "ACTIVO",
    fechaInicio: "2026-06-12",
    fechaInicioOjt: "2026-06-25",
    fechaIngresoOp: "2026-07-03",
    estadoGrupo: "EN CURSO",
    diasConex: 12,
    estadoOjt: "En curso OJT",
    demoraFirma: "1 dias",
  },
  {
    periodoInicio: "202606",
    segmento: "CLARO PERU",
    semana: "SEM24",
    usuario: "E8725469",
    documento: "70312779",
    apPaterno: "CASTILLO",
    apMaterno: "CHERÒ",
    nombres: "CINTHIA PAOLA",
    campana: "CLARO POSTPAGO",
    gpe: "GPE-2026044-2",
    documentoFormador: "75948069",
    nombreFormador: "DANILO ALDAIR VELASQUEZ TESEN",
    ultEstado: "ACTIVO",
    fechaInicio: "2026-06-12",
    fechaInicioOjt: "2026-06-25",
    fechaIngresoOp: "2026-07-03",
    estadoGrupo: "EN CURSO",
    diasConex: 12,
    estadoOjt: "En curso OJT",
    demoraFirma: "1 dias",
  },
  {
    periodoInicio: "202606",
    segmento: "CLARO PERU",
    semana: "SEM24",
    usuario: "E8725470",
    documento: "44809671",
    apPaterno: "CORDOVA",
    apMaterno: "SANCHEZ",
    nombres: "LUIS ANDRÉ",
    campana: "CLARO POSTPAGO",
    gpe: "GPE-2026044-2",
    documentoFormador: "75948069",
    nombreFormador: "DANILO ALDAIR VELASQUEZ TESEN",
    ultEstado: "CESADO",
    fechaInicio: "2026-06-12",
    fechaInicioOjt: "2026-06-25",
    fechaIngresoOp: "2026-07-03",
    estadoGrupo: "EN CURSO",
    fechaBaja: "2026-06-23",
    motivoBaja: "FAMILIAR",
    diasConex: 8,
    estadoOjt: "Cesado en Teoria",
  },
  {
    periodoInicio: "202606",
    segmento: "CLARO PERU",
    semana: "SEM24",
    usuario: "E8725471",
    documento: "76289924",
    apPaterno: "FLORES",
    apMaterno: "FLORES",
    nombres: "ESCARLETH SHANTAL",
    campana: "CLARO POSTPAGO",
    gpe: "GPE-2026044-2",
    documentoFormador: "75948069",
    nombreFormador: "DANILO ALDAIR VELASQUEZ TESEN",
    ultEstado: "ACTIVO",
    fechaInicio: "2026-06-12",
    fechaInicioOjt: "2026-06-25",
    fechaIngresoOp: "2026-07-03",
    estadoGrupo: "EN CURSO",
    diasConex: 12,
    estadoOjt: "En curso OJT",
    demoraFirma: "1 dias",
  },
  {
    periodoInicio: "202606",
    segmento: "CLARO PERU",
    semana: "SEM24",
    usuario: "E8725472",
    documento: "75792967",
    apPaterno: "GAMARRA",
    apMaterno: "LOPEZ",
    nombres: "ANGEL ARON",
    campana: "CLARO POSTPAGO",
    gpe: "GPE-2026044-2",
    documentoFormador: "75948069",
    nombreFormador: "DANILO ALDAIR VELASQUEZ TESEN",
    ultEstado: "ACTIVO",
    fechaInicio: "2026-06-12",
    fechaInicioOjt: "2026-06-25",
    fechaIngresoOp: "2026-07-03",
    estadoGrupo: "EN CURSO",
    diasConex: 12,
    estadoOjt: "En curso OJT",
    demoraFirma: "1 dias",
  },
  {
    periodoInicio: "202606",
    segmento: "CLARO PERU",
    semana: "SEM24",
    usuario: "E8725473",
    documento: "43993176",
    apPaterno: "LEON",
    apMaterno: "FERNANDEZ",
    nombres: "KRISSEL MARJORIE",
    campana: "CLARO POSTPAGO",
    gpe: "GPE-2026044-2",
    documentoFormador: "75948069",
    nombreFormador: "DANILO ALDAIR VELASQUEZ TESEN",
    ultEstado: "CESADO",
    fechaInicio: "2026-06-12",
    fechaInicioOjt: "2026-06-25",
    fechaIngresoOp: "2026-07-03",
    estadoGrupo: "EN CURSO",
    fechaBaja: "2026-06-18",
    motivoBaja: "FAMILIAR",
    diasConex: 2,
    estadoOjt: "Cesado en Teoria",
  },
  {
    periodoInicio: "202606",
    segmento: "CLARO PERU",
    semana: "SEM24",
    usuario: "E8725474",
    documento: "42986433",
    apPaterno: "LOPEZ",
    apMaterno: "JAUREGUI",
    nombres: "JUANA DEL PILAR",
    campana: "CLARO POSTPAGO",
    gpe: "GPE-2026044-2",
    documentoFormador: "75948069",
    nombreFormador: "DANILO ALDAIR VELASQUEZ TESEN",
    ultEstado: "ACTIVO",
    fechaInicio: "2026-06-12",
    fechaInicioOjt: "2026-06-25",
    fechaIngresoOp: "2026-07-03",
    estadoGrupo: "EN CURSO",
    diasConex: 12,
    estadoOjt: "En curso OJT",
    demoraFirma: "1 dias",
  },
  {
    periodoInicio: "202606",
    segmento: "CLARO PERU",
    semana: "SEM24",
    usuario: "E8725475",
    documento: "73596112",
    apPaterno: "MEZA",
    apMaterno: "VILLENA",
    nombres: "JENNIFER ANDREA",
    campana: "CLARO POSTPAGO",
    gpe: "GPE-2026044-2",
    documentoFormador: "75948069",
    nombreFormador: "DANILO ALDAIR VELASQUEZ TESEN",
    ultEstado: "ACTIVO",
    fechaInicio: "2026-06-12",
    fechaInicioOjt: "2026-06-25",
    fechaIngresoOp: "2026-07-03",
    estadoGrupo: "EN CURSO",
    diasConex: 12,
    estadoOjt: "En curso OJT",
    demoraFirma: "1 dias",
  },
  {
    periodoInicio: "202606",
    segmento: "CLARO PERU",
    semana: "SEM24",
    usuario: "E8725476",
    documento: "44264575",
    apPaterno: "MONTEZA",
    apMaterno: "TORRES",
    nombres: "MARIA ELIZABETH",
    campana: "CLARO POSTPAGO",
    gpe: "GPE-2026044-2",
    documentoFormador: "75948069",
    nombreFormador: "DANILO ALDAIR VELASQUEZ TESEN",
    ultEstado: "CESADO",
    fechaInicio: "2026-06-12",
    fechaInicioOjt: "2026-06-25",
    fechaIngresoOp: "2026-07-03",
    estadoGrupo: "EN CURSO",
    fechaBaja: "2026-06-20",
    motivoBaja: "SALUD",
    diasConex: 5,
    estadoOjt: "Cesado en Teoria",
  },
  {
    periodoInicio: "202606",
    segmento: "CLARO PERU",
    semana: "SEM24",
    usuario: "E8725477",
    documento: "75404361",
    apPaterno: "ZUNIGA",
    apMaterno: "DIAZ",
    nombres: "ARMANDO GRIMALDO",
    campana: "CLARO POSTPAGO",
    gpe: "GPE-2026044-2",
    documentoFormador: "75948069",
    nombreFormador: "DANILO ALDAIR VELASQUEZ TESEN",
    ultEstado: "ACTIVO",
    fechaInicio: "2026-06-12",
    fechaInicioOjt: "2026-06-25",
    fechaIngresoOp: "2026-07-03",
    estadoGrupo: "EN CURSO",
    diasConex: 12,
    estadoOjt: "En curso OJT",
    demoraFirma: "1 dias",
  },
  {
    periodoInicio: "202606",
    segmento: "CLARO PERU",
    semana: "SEM24",
    usuario: "E8725478",
    documento: "45616444",
    apPaterno: "QUISPE",
    apMaterno: "CHAVEZ",
    nombres: "CIRILA",
    campana: "CLARO POSTPAGO",
    gpe: "GPE-2026044-2",
    documentoFormador: "75948069",
    nombreFormador: "DANILO ALDAIR VELASQUEZ TESEN",
    ultEstado: "CESADO",
    fechaInicio: "2026-06-12",
    fechaInicioOjt: "2026-06-25",
    fechaIngresoOp: "2026-07-03",
    estadoGrupo: "EN CURSO",
    fechaBaja: "2026-06-18",
    motivoBaja: "BLACK LIST CLIENTE",
    diasConex: 4,
    estadoOjt: "Cesado en Teoria",
  }
];

// --------------------------------------------------
// Dynamic Campaign Data Generator for Multi-Campaign Support
// --------------------------------------------------

export const campaignHierarchy: Record<string, Record<string, string[]>> = {
  "CLARO CHILE": {
    "TUVES": ["GPE-2025-973", "GPE-2025-974"],
    "POSTPAGO": ["GPE-2025-972", "GPE-2025-975"],
    "TUVES FRONT": ["GPE-2026001", "GPE-2026002"]
  },
  "CLARO PERU": {
    "CLARO POSTPAGO": ["GPE-2026044-1", "GPE-2026044-2", "GPE-2026051", "GPE-2026052", "GPE-2026053"],
    "RETENCIONES FIJA INBOUND": ["GPE-2026007", "GPE-2026008"]
  },
  "CLARO PERU OUT": {
    "ACCIONES ESPECIALES - OUT": ["GPE-2025-009(EXP)"],
    "RENOVACIONES ESPECIALES - WSP": ["GPE-2025-018", "GPE-2025-019"],
    "MIGRACIONES ESPECIALES - OUT": ["GPE-2025-014", "GPE-2025-015"],
    "LA FIJA + PORTABILIDAD MOVIL": ["GPE-2026007", "GPE-2026010"]
  },
  "CLARO PERU RETENCIONES": {
    "CONTACTADOS": ["GPOP-2025-001", "GPE-2025-029", "GPE-2026044", "GPE-2026045", "GPE-2026003"],
    "RETENCIONES INBOUND": ["GPE-2025-021", "GPE-2026033", "GPOP-2026004"],
    "CONSULTA PREVIA": ["GPE-2026003", "GPE-2026005"]
  }
};

const firstNames = [
  "Urfa Raquel", "Alfonso Junior", "Vannia Patsy", "Anny Angeely", "Wendoly Isabel", "Lisbeth",
  "Yesica Maribel", "Cinthia Marisol", "Luis Andrés", "Alfonso Obed", "Carmen Cecilia", "Steffanny Alexandra",
  "Roxie Valentina", "Geraldine Nicole", "Vicente Pablo", "Zaida Miluzka", "Edward Santiago", "Milagros de los Angeles",
  "Monica Guisella", "Nayely", "Silvio Geanfranco", "Gabriela Angelica", "Flor de Maria", "Anamille Jhoseline",
  "Diana Onelia", "Karina", "Ana Elizabeth", "Alexandra Jimena", "Clara Inés", "Cinthia Paola", "Escarleth Shantal",
  "Angel Aron", "Krissel Marjorie", "Juana del Pilar", "Jennifer Andrea", "Maria Elizabeth", "Armando Grimaldo", "Cirila"
];

const lastNames = [
  "Fernández", "Cruz", "Ramírez", "Lozano", "Lavalle", "Palacios", "Macazana", "Ballarta", "García", "Quispe",
  "Adrianzen", "Melendres", "Alcantara", "Peralta", "Córdova", "Sánchez", "Aliaga", "Roncal", "Apolaya", "Gómez",
  "Barrantes", "Castillo", "Flores", "Mendoza", "Gonzales", "Rosas", "Hernández", "Gutiérrez", "Huamán", "Cotos",
  "Huanca", "Camargo", "Mamani", "Mariños", "Zegarra", "Márquez", "Crispín", "Morante", "Valderrama", "Muñoz",
  "Hurtado", "Oré", "Neyra", "Senm", "Paredes", "Montalván", "Albines", "Vílchez", "Valencia", "Azabache", "Ccorahua",
  "Barazorda", "Claros", "Cherò", "Gamarra", "López", "León", "Jauregui", "Meza", "Villena", "Monteza", "Torres", "Zúñiga", "Díaz", "Chávez"
];

const formadoresList = [
  "MILAGROS DEL PILAR", "ASTRID SOPHIA EYZAGUIRRE", "KAROL XIOMARA RUMINO PELAEZ", "DANILO ALDAIR VELASQUEZ TESEN",
  "CARLOS ANDRES FLORES", "ELENA MARIA ROSAS", "JUAN JOSE PEREZ", "SOFIA BELEN MACIAS"
];

const motivosBajaList = [
  "FAMILIAR", "FACILIDADES TÉCNICAS", "SALUD", "VIAJE", "OFERTA LABORAL", "BLACK LIST CLIENTE"
];

// Seeded deterministic pseudo-random generator
function createSeededRandom(seed: string) {
  let h = 0;
  for (let i = 0; i < seed.length; i++) {
    h = Math.imul(31, h) + seed.charCodeAt(i) | 0;
  }
  return function() {
    h = Math.imul(h ^ h >>> 15, h | 1);
    h ^= h + Math.imul(h ^ h >>> 7, h | 61) | 0;
    return ((h ^ h >>> 14) >>> 0) / 4294967296;
  };
}

export function mapDatabaseAgentToProjection(agent: DatabaseAgent): AgentProjection {
  const isCesado = agent.ultEstado === "CESADO";
  const isTeoria = agent.estadoOjt.toLowerCase().includes("teoria") || agent.estadoOjt === "Cesado en Teoria";
  
  // OJT connection days evaluated (max 5)
  let pDiasConex = 0;
  if (!isTeoria) {
    pDiasConex = isCesado ? Math.min(4, Math.max(1, agent.diasConex)) : 5;
  }

  const rand = createSeededRandom(agent.usuario);
  const rndVal = () => rand();

  let proyDia1: "Aprobado" | "Desaprobado" | "Pendiente" | "Sin gestión" = "Sin gestión";
  let proyDia2: "Aprobado" | "Desaprobado" | "Pendiente" | "Sin gestión" = "Sin gestión";
  let preProy1_2: "Aprobado" | "Desaprobado" | "Pendiente" | "Sin gestión" = "Sin gestión";
  let proyDia3: "Aprobado" | "Desaprobado" | "Pendiente" | "Sin gestión" = "Sin gestión";
  let proyDia4: "Aprobado" | "Desaprobado" | "Pendiente" | "Sin gestión" = "Sin gestión";
  let proyDia5: "Aprobado" | "Desaprobado" | "Pendiente" | "Sin gestión" = "Sin gestión";
  let proyOJT3_5: "Aprobado" | "Desaprobado" | "Pendiente" | "Sin gestión" | "Cesado" = "Sin gestión";
  let resultadoFinal: "Aprobado" | "Desaprobado" | "Pendiente" | "Sin gestión" | "Cesado" = "Sin gestión";

  if (isCesado) {
    if (isTeoria) {
      proyOJT3_5 = "Cesado";
      resultadoFinal = "Cesado";
    } else {
      if (pDiasConex >= 1) {
        proyDia1 = rndVal() < 0.4 ? "Aprobado" : rndVal() < 0.7 ? "Desaprobado" : "Pendiente";
      }
      if (pDiasConex >= 2) {
        proyDia2 = rndVal() < 0.4 ? "Aprobado" : rndVal() < 0.7 ? "Desaprobado" : "Pendiente";
      }
      if (pDiasConex >= 1) {
        preProy1_2 = (proyDia1 === "Aprobado" || proyDia2 === "Aprobado") ? "Aprobado" : "Desaprobado";
      }
      if (pDiasConex >= 3) {
        proyDia3 = rndVal() < 0.5 ? "Aprobado" : "Pendiente";
      }
      if (pDiasConex >= 4) {
        proyDia4 = rndVal() < 0.5 ? "Aprobado" : "Pendiente";
      }
      proyOJT3_5 = "Cesado";
      resultadoFinal = "Cesado";
    }
  } else {
    const r1 = rndVal();
    proyDia1 = r1 < 0.7 ? "Aprobado" : r1 < 0.9 ? "Desaprobado" : "Pendiente";
    
    const r2 = rndVal();
    proyDia2 = r2 < 0.7 ? "Aprobado" : r2 < 0.9 ? "Desaprobado" : "Pendiente";
    
    preProy1_2 = (proyDia1 === "Aprobado" || proyDia2 === "Aprobado") ? "Aprobado" : "Desaprobado";
    
    const r3 = rndVal();
    proyDia3 = r3 < 0.75 ? "Aprobado" : r3 < 0.92 ? "Desaprobado" : "Pendiente";
    
    const r4 = rndVal();
    proyDia4 = r4 < 0.75 ? "Aprobado" : r4 < 0.92 ? "Desaprobado" : "Pendiente";
    
    const r5 = rndVal();
    proyDia5 = r5 < 0.8 ? "Aprobado" : r5 < 0.92 ? "Desaprobado" : "Pendiente";

    const approvedCount = [proyDia3, proyDia4, proyDia5].filter(p => p === "Aprobado").length;
    const pendingCount = [proyDia3, proyDia4, proyDia5].filter(p => p === "Pendiente").length;

    if (approvedCount >= 2) {
      proyOJT3_5 = "Aprobado";
    } else if (pendingCount >= 2) {
      proyOJT3_5 = "Pendiente";
    } else {
      proyOJT3_5 = "Desaprobado";
    }

    if (preProy1_2 === "Aprobado" && proyOJT3_5 === "Aprobado") {
      resultadoFinal = "Aprobado";
    } else if (preProy1_2 === "Desaprobado" || proyOJT3_5 === "Desaprobado") {
      resultadoFinal = "Desaprobado";
    } else {
      resultadoFinal = "Pendiente";
    }
  }

  // Capitalize full name nicely matching display requirements
  const capitalizedPaterno = agent.apPaterno.charAt(0).toUpperCase() + agent.apPaterno.slice(1).toLowerCase();
  const capitalizedMaterno = agent.apMaterno.charAt(0).toUpperCase() + agent.apMaterno.slice(1).toLowerCase();
  const capitalizedNombres = agent.nombres.split(" ").map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(" ");

  return {
    proceso: "OJT",
    grupo: agent.gpe,
    estado: agent.ultEstado,
    capacitador: agent.nombreFormador,
    documento: agent.documento,
    usuario: agent.usuario,
    nombres: `${capitalizedPaterno} ${capitalizedMaterno} ${capitalizedNombres}`,
    diasConex: pDiasConex,
    proyDia1,
    proyDia2,
    preProy1_2,
    proyDia3,
    proyDia4,
    proyDia5,
    proyOJT3_5,
    resultadoFinal
  };
}

export const originalDashboardAgents: AgentProjection[] = originalDatabaseAgents.map(mapDatabaseAgentToProjection);

export function getCampaignData(
  segment: string, 
  campaign: string, 
  sheetsGroups: CapacityGroup[] = [],
  selectedWeek: string = "TODAS",
  selectedModality: string = "TODAS",
  selectedStatus: string = "TODAS",
  sheetsAgents: DatabaseAgent[] = []
) {
  // If real Sheets agents are provided, use them directly
  if (sheetsAgents && sheetsAgents.length > 0) {
    let activeAgents = sheetsAgents.filter(
      a => a.segmento.trim().toUpperCase() === segment.trim().toUpperCase() && 
           a.campana.trim().toUpperCase() === campaign.trim().toUpperCase()
    );

    if (selectedWeek !== "TODAS") {
      activeAgents = activeAgents.filter(
        a => a.semana.trim().toUpperCase() === selectedWeek.trim().toUpperCase()
      );
    }
    if (selectedModality !== "TODAS") {
      activeAgents = activeAgents.filter(
        a => a.modalidad && a.modalidad.trim().toUpperCase() === selectedModality.trim().toUpperCase()
      );
    }
    if (selectedStatus !== "TODAS") {
      activeAgents = activeAgents.filter(
        a => a.estadoGrupo && a.estadoGrupo.trim().toUpperCase() === selectedStatus.trim().toUpperCase()
      );
    }

    return {
      dashboardAgents: activeAgents.map(mapDatabaseAgentToProjection),
      databaseAgents: activeAgents
    };
  }

  // Find matching groups from sheets
  let activeSheetsGroups = sheetsGroups.filter(
    g => g.segmento.trim().toUpperCase() === segment.trim().toUpperCase() && 
         g.campana.trim().toUpperCase() === campaign.trim().toUpperCase()
  );

  // Apply filters on Sheets groups
  if (selectedWeek !== "TODAS") {
    activeSheetsGroups = activeSheetsGroups.filter(
      g => g.semana.trim().toUpperCase() === selectedWeek.trim().toUpperCase()
    );
  }
  if (selectedModality !== "TODAS") {
    activeSheetsGroups = activeSheetsGroups.filter(
      g => g.modalidad.trim().toUpperCase() === selectedModality.trim().toUpperCase()
    );
  }
  if (selectedStatus !== "TODAS") {
    activeSheetsGroups = activeSheetsGroups.filter(
      g => g.estado.trim().toUpperCase() === selectedStatus.trim().toUpperCase()
    );
  }

  // If using default data and NO sheets groups are loaded, use standard static mock data
  if (segment === "CLARO PERU" && campaign === "CLARO POSTPAGO" && sheetsGroups.length === 0) {
    let filteredDb = originalDatabaseAgents;
    if (selectedWeek !== "TODAS") {
      const normalizedQuery = selectedWeek.replace(/\s+/g, "").toUpperCase();
      filteredDb = filteredDb.filter(
        a => a.semana.replace(/\s+/g, "").toUpperCase() === normalizedQuery
      );
    }
    return {
      dashboardAgents: filteredDb.map(mapDatabaseAgentToProjection),
      databaseAgents: filteredDb
    };
  }

  // If we have Google Sheet data but no groups match the filter combination, return empty arrays
  if (sheetsGroups.length > 0 && activeSheetsGroups.length === 0) {
    return {
      dashboardAgents: [],
      databaseAgents: []
    };
  }

  const rand = createSeededRandom(segment + "::" + campaign + "::" + selectedWeek + "::" + selectedModality);
  const getRandElement = <T>(arr: T[]): T => arr[Math.floor(rand() * arr.length)];

  // Get GPE groups for this campaign
  let groups = activeSheetsGroups.map(g => g.grupo);
  if (groups.length === 0) {
    groups = campaignHierarchy[segment]?.[campaign] || ["GPE-2026-" + Math.floor(rand() * 900 + 100)];
  }
  
  // Create deterministic trainers for this campaign
  const campaignFormadores = [
    getRandElement(formadoresList),
    getRandElement(formadoresList.filter(f => f !== getRandElement(formadoresList))) // Simple different fallback
  ];
  if (campaignFormadores[0] === campaignFormadores[1]) {
    campaignFormadores[1] = formadoresList[(formadoresList.indexOf(campaignFormadores[0]) + 1) % formadoresList.length];
  }

  // Generate 15-22 agents
  const count = Math.floor(rand() * 8) + 15;
  const dbAgents: DatabaseAgent[] = [];
  const dsAgents: AgentProjection[] = [];

  for (let i = 0; i < count; i++) {
    const fn = getRandElement(firstNames);
    const ln1 = getRandElement(lastNames);
    const ln2 = getRandElement(lastNames);
    
    const userNum = Math.floor(rand() * 9000) + 1000;
    const usuario = "E872" + userNum;
    const document = String(Math.floor(rand() * 80000000) + 10000000);
    const formador = getRandElement(campaignFormadores);
    const gpe = getRandElement(groups);
    
    // Deterministic state: ~20% are CESADO, 80% are ACTIVO
    const isCesado = rand() < 0.22;
    const ultEstado = isCesado ? "CESADO" : "ACTIVO";
    const diasConex = isCesado ? Math.floor(rand() * 4) : Math.floor(rand() * 8) + 5;

    // Default dates (2026 June baseline)
    let fechaInicio = "2026-06-12";
    let fechaInicioOjt = "2026-06-25";
    let fechaIngresoOp = isCesado ? "" : "2026-07-03";
    let semana = "SEM24";
    let estadoGrupo = "EN CURSO";
    let periodoInicio = "202606";

    // Lookup real dates and metadata from our matched google sheet group
    const matchedGroup = activeSheetsGroups.find(g => g.grupo === gpe);
    if (matchedGroup) {
      fechaInicio = matchedGroup.fechaInicio || fechaInicio;
      fechaInicioOjt = matchedGroup.fechaInicioOjt || fechaInicioOjt;
      fechaIngresoOp = isCesado ? "" : (matchedGroup.fechaIngresoOp || fechaIngresoOp);
      semana = matchedGroup.semana || semana;
      estadoGrupo = matchedGroup.estado || estadoGrupo;
      periodoInicio = matchedGroup.periodo || periodoInicio;
    }

    // Build database record
    const dbAgent: DatabaseAgent = {
      periodoInicio,
      segmento: segment,
      semana,
      usuario,
      documento: document,
      apPaterno: ln1.toUpperCase(),
      apMaterno: ln2.toUpperCase(),
      nombres: fn.toUpperCase(),
      campana: campaign,
      gpe,
      documentoFormador: String(Math.floor(rand() * 80000000) + 10000000),
      nombreFormador: formador,
      ultEstado,
      fechaInicio,
      fechaInicioOjt,
      fechaIngresoOp,
      estadoGrupo,
      diasConex,
      estadoOjt: isCesado ? "Cesado en Teoria" : "En curso OJT",
      demoraFirma: isCesado ? undefined : "1 dias",
      modalidad: matchedGroup?.modalidad || "PRESENCIAL",
      condicion: matchedGroup?.condicion || "FULL TIME"
    };

    if (isCesado) {
      dbAgent.fechaBaja = "2026-06-" + (Math.floor(rand() * 10) + 15);
      dbAgent.motivoBaja = getRandElement(motivosBajaList);
    }

    dbAgents.push(dbAgent);

    // Build matching projection record for Dashboard tab
    const proyDia1 = rand() < 0.3 ? "Aprobado" : rand() < 0.5 ? "Desaprobado" : "Pendiente";
    const proyDia2 = rand() < 0.3 ? "Aprobado" : rand() < 0.5 ? "Desaprobado" : "Pendiente";
    const preProy1_2 = proyDia1 === "Aprobado" || proyDia2 === "Aprobado" ? "Aprobado" : "Desaprobado";

    const dsAgent: AgentProjection = {
      proceso: "OJT",
      grupo: gpe,
      estado: ultEstado,
      capacitador: formador,
      documento: document,
      usuario,
      nombres: `${ln1} ${ln2}, ${fn}`,
      diasConex,
      proyDia1: isCesado && diasConex < 1 ? "Sin gestión" : proyDia1,
      proyDia2: isCesado && diasConex < 2 ? "Sin gestión" : proyDia2,
      preProy1_2: isCesado && diasConex < 2 ? "Sin gestión" : preProy1_2,
      proyDia3: isCesado && diasConex < 3 ? "Sin gestión" : (rand() < 0.4 ? "Aprobado" : "Pendiente"),
      proyDia4: isCesado && diasConex < 4 ? "Sin gestión" : (rand() < 0.4 ? "Aprobado" : "Pendiente"),
      proyDia5: isCesado && diasConex < 5 ? "Sin gestión" : (rand() < 0.4 ? "Aprobado" : "Pendiente"),
      proyOJT3_5: isCesado ? "Cesado" : (rand() < 0.5 ? "Aprobado" : "Pendiente"),
      resultadoFinal: isCesado ? "Cesado" : (rand() < 0.5 ? "Aprobado" : "Pendiente")
    };

    dsAgents.push(dsAgent);
  }

  return {
    dashboardAgents: dsAgents,
    databaseAgents: dbAgents
  };
}

// Keep default variables exported for backward compatibility
export const dashboardAgents = originalDashboardAgents;
export const databaseAgents = originalDatabaseAgents;
