export type LegalCorpusEntry = {
  articleRef: string;
  title: string;
  chapter: string;
  sourceUrl: string;
  content: string;
  keywords: string[];
};

export const LEGAL_SOURCE_URL = "https://www.suin-juriscol.gov.co";
export const LEGAL_CORPUS_NAME = "codigo-penal-colombia";
export const LEGAL_BASE = "Ley 599 de 2000 - Codigo Penal colombiano (corpus MVP acotado)";
export const LEGAL_SNAPSHOT_DATE = "2026-05-08";

export const PENAL_CODE_MVP_CORPUS: LegalCorpusEntry[] = [
  {
    articleRef: "Articulo 22",
    title: "Dolo",
    chapter: "Conducta punible",
    sourceUrl: LEGAL_SOURCE_URL,
    content:
      "El dolo exige conocimiento de los hechos constitutivos de la infraccion penal y voluntad de realizarlos. Tambien orienta la discusion sobre dolo eventual cuando el resultado se deja librado al curso probable de los hechos.",
    keywords: ["dolo", "dolo eventual", "intencion", "voluntad", "conocimiento"]
  },
  {
    articleRef: "Articulo 23",
    title: "Culpa",
    chapter: "Conducta punible",
    sourceUrl: LEGAL_SOURCE_URL,
    content:
      "La culpa se analiza cuando el resultado tipico se produce por infraccion al deber objetivo de cuidado, por imprudencia, negligencia, impericia o violacion de reglamentos.",
    keywords: ["culpa", "imprudencia", "negligencia", "impericia", "deber de cuidado"]
  },
  {
    articleRef: "Articulo 27",
    title: "Tentativa",
    chapter: "Conducta punible",
    sourceUrl: LEGAL_SOURCE_URL,
    content:
      "La tentativa se configura cuando el autor inicia la ejecucion de una conducta punible mediante actos idoneos e inequivocamente dirigidos a su consumacion, pero el resultado no se produce por circunstancias ajenas a su voluntad.",
    keywords: ["tentativa", "actos idoneos", "consumacion", "ejecucion"]
  },
  {
    articleRef: "Articulo 29",
    title: "Autores",
    chapter: "Participacion",
    sourceUrl: LEGAL_SOURCE_URL,
    content:
      "La autoria comprende quien realiza la conducta por si mismo, por medio de otro, conjuntamente o actuando como miembro u organizador segun la modalidad del hecho punible.",
    keywords: ["autor", "autoria", "coautor", "participacion"]
  },
  {
    articleRef: "Articulo 32",
    title: "Ausencia de responsabilidad",
    chapter: "Responsabilidad penal",
    sourceUrl: LEGAL_SOURCE_URL,
    content:
      "Las causales de ausencia de responsabilidad incluyen eventos como fuerza mayor, caso fortuito, estricto cumplimiento de deber legal, legitima defensa y estado de necesidad, siempre bajo sus requisitos concretos.",
    keywords: ["ausencia de responsabilidad", "legitima defensa", "estado de necesidad", "fuerza mayor"]
  },
  {
    articleRef: "Articulo 103",
    title: "Homicidio",
    chapter: "Delitos contra la vida",
    sourceUrl: LEGAL_SOURCE_URL,
    content:
      "El homicidio sanciona a quien causa la muerte de otra persona. En litigio se analiza conducta, nexo causal, elemento subjetivo y prueba sobre la participacion del procesado.",
    keywords: ["homicidio", "muerte", "nexo causal", "vida"]
  },
  {
    articleRef: "Articulo 109",
    title: "Homicidio culposo",
    chapter: "Delitos contra la vida",
    sourceUrl: LEGAL_SOURCE_URL,
    content:
      "El homicidio culposo se relaciona con la causacion de la muerte por infraccion al deber objetivo de cuidado. Suele requerir analisis tecnico sobre previsibilidad, evitabilidad y conducta esperada.",
    keywords: ["homicidio culposo", "culpa", "deber objetivo de cuidado", "muerte"]
  },
  {
    articleRef: "Articulo 111",
    title: "Lesiones personales",
    chapter: "Delitos contra la integridad personal",
    sourceUrl: LEGAL_SOURCE_URL,
    content:
      "Las lesiones personales protegen la integridad corporal y la salud. La discusion juridica se centra en el dano, la incapacidad medico legal, secuelas, mecanismo de causacion y responsabilidad del agresor.",
    keywords: ["lesiones", "lesiones personales", "incapacidad", "secuela", "integridad personal"]
  },
  {
    articleRef: "Articulo 229",
    title: "Violencia intrafamiliar",
    chapter: "Delitos contra la familia",
    sourceUrl: LEGAL_SOURCE_URL,
    content:
      "La violencia intrafamiliar sanciona actos de maltrato fisico o psicologico dentro del nucleo familiar. En juicio importan la relacion familiar, el patron de agresion y la prueba testimonial o clinica.",
    keywords: ["violencia intrafamiliar", "familia", "maltrato", "violencia"]
  },
  {
    articleRef: "Articulo 239",
    title: "Hurto",
    chapter: "Delitos contra el patrimonio economico",
    sourceUrl: LEGAL_SOURCE_URL,
    content:
      "El hurto consiste en apoderarse de cosa mueble ajena con animo de provecho. La calificacion puede variar por circunstancias como violencia, confianza, modalidad o cuantia.",
    keywords: ["hurto", "robo", "apoderamiento", "patrimonio"]
  },
  {
    articleRef: "Articulo 244",
    title: "Extorsion",
    chapter: "Delitos contra el patrimonio economico",
    sourceUrl: LEGAL_SOURCE_URL,
    content:
      "La extorsion involucra constrenir a otro para hacer, tolerar u omitir algo con proposito de obtener provecho ilicito. La intimidacion y el nexo con el provecho son puntos centrales.",
    keywords: ["extorsion", "constrenimiento", "amenaza", "provecho ilicito"]
  },
  {
    articleRef: "Articulo 246",
    title: "Estafa",
    chapter: "Delitos contra el patrimonio economico",
    sourceUrl: LEGAL_SOURCE_URL,
    content:
      "La estafa exige engano, induccion o mantenimiento en error, acto de disposicion patrimonial y perjuicio. En litigio debe probarse el artificio y la relacion causal con el perjuicio.",
    keywords: ["estafa", "engano", "error", "perjuicio", "patrimonio"]
  },
  {
    articleRef: "Articulo 286",
    title: "Falsedad ideologica en documento publico",
    chapter: "Delitos contra la fe publica",
    sourceUrl: LEGAL_SOURCE_URL,
    content:
      "La falsedad ideologica en documento publico atiende a la incorporacion de declaraciones contrarias a la verdad en documento publico. Se revisan competencia, deber funcional y relevancia probatoria.",
    keywords: ["falsedad", "documento publico", "fe publica", "ideologica"]
  },
  {
    articleRef: "Articulo 287",
    title: "Falsedad material en documento publico",
    chapter: "Delitos contra la fe publica",
    sourceUrl: LEGAL_SOURCE_URL,
    content:
      "La falsedad material se relaciona con crear, alterar o modificar fisicamente un documento publico. El analisis probatorio suele requerir pericia documental.",
    keywords: ["falsedad material", "documento", "alteracion", "pericia"]
  },
  {
    articleRef: "Articulo 323",
    title: "Lavado de activos",
    chapter: "Delitos contra el orden economico social",
    sourceUrl: LEGAL_SOURCE_URL,
    content:
      "El lavado de activos sanciona operaciones sobre bienes de origen ilicito orientadas a ocultar o dar apariencia de legalidad. Requiere analizar delito fuente, trazabilidad patrimonial y conocimiento.",
    keywords: ["lavado de activos", "origen ilicito", "bienes", "trazabilidad"]
  },
  {
    articleRef: "Articulo 365",
    title: "Fabricacion, trafico, porte o tenencia de armas",
    chapter: "Delitos contra la seguridad publica",
    sourceUrl: LEGAL_SOURCE_URL,
    content:
      "El porte o tenencia de armas de fuego sin permiso se evalua por autorizacion, naturaleza del arma, cadena de custodia y circunstancias de hallazgo.",
    keywords: ["armas", "porte", "tenencia", "seguridad publica"]
  },
  {
    articleRef: "Articulo 376",
    title: "Trafico, fabricacion o porte de estupefacientes",
    chapter: "Delitos contra la salud publica",
    sourceUrl: LEGAL_SOURCE_URL,
    content:
      "El trafico, fabricacion o porte de estupefacientes exige revisar sustancia, cantidad, destino, cadena de custodia y elementos que permitan diferenciar consumo de trafico.",
    keywords: ["estupefacientes", "drogas", "trafico", "porte", "salud publica"]
  },
  {
    articleRef: "Articulo 453",
    title: "Fraude procesal",
    chapter: "Delitos contra la eficaz y recta imparticion de justicia",
    sourceUrl: LEGAL_SOURCE_URL,
    content:
      "El fraude procesal se configura con maniobras fraudulentas para inducir en error a servidor publico y obtener decision contraria a la ley. La prueba del engano y su incidencia es central.",
    keywords: ["fraude procesal", "proceso", "engano", "servidor publico"]
  }
];

