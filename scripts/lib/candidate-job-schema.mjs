export const JOB_CORE_FIELDS = [
  "Nº fila","Cargo","Empresa","Nº empresa","Empleador legal","Marca","Estado","Cerrada","Cerrada el","Motivo cierre",
  "Modalidad","Ubicación","Turnos","Rotación","Horas","Noche","7x2","7x7","Faena","Seniority","Tipo","Salario","Renta","Salud","Seguridad","Traslado","Alojamiento","Viajes",
  "Fecha publicación","Fecha expira","Última revisión","Fuente","Fuente URL","Link original","ID oferta","Postulantes","Requisitos","Keywords","CV versión","Próximo paso","Notas",
  "Ajustes razonables","Ley inclusión","Licencia requerida","Movilidad","Movilidad propia","Movilidad propia requerida","Match con perfil","Ranking","Familia de cargo","Porcentaje ingreso",
  "Carta personalizada","Postulada","Postulada el","En proceso","Notion URL","Mención inclusión en oferta","Norma/ley mencionada","Jornada"
];

export const CANDIDATE_CORE_FIELDS = [
  "Cargo","Empresa","Ubicación","Modalidad","Tipo","Seniority","Jornada","Fuente","Fuente URL","Link original","ID oferta","Fecha publicación","Salario","Requisitos","Resumen","Tags","Notas",
  "Match con perfil","Ranking","Porcentaje ingreso","Ley inclusión","EstadoRevision","VerificacionEstado","VerificacionFecha","VerificacionNota","PromovidoAVacanteId","PromovidoEl"
];

export function blankJobDraft({ today, cargo, empresa, ubicacion, modalidad, fuente, url, fechaPublicacion }) {
  return {
    "Nº fila": "",
    Cargo: cargo || "No verificado",
    Empresa: empresa || "No verificado",
    "Nº empresa": "No verificado",
    "Empleador legal": "No verificado",
    Marca: "No verificado",
    Estado: "Activa",
    Cerrada: false,
    "Cerrada el": "",
    "Motivo cierre": "",
    Modalidad: modalidad || "No verificado",
    Ubicación: ubicacion || "No verificado",
    Turnos: "No verificado",
    "Rotación": "No verificado",
    Horas: "No verificado",
    Noche: "No verificado",
    "7x2": "No verificado",
    "7x7": "No verificado",
    Faena: "No verificado",
    Seniority: "No verificado",
    Tipo: "No verificado",
    Salario: "No verificado",
    Renta: "No verificado",
    Salud: "No verificado",
    Seguridad: "No verificado",
    Traslado: "No verificado",
    Alojamiento: "No verificado",
    Viajes: "No verificado",
    "Fecha publicación": fechaPublicacion || "No verificado",
    "Fecha expira": "No verificado",
    "Última revisión": today,
    Fuente: fuente || "No verificado",
    "Fuente URL": "No verificado",
    "Link original": url || "No verificado",
    "ID oferta": "No verificado",
    Postulantes: "No verificado",
    Requisitos: "No verificado",
    Keywords: "No verificado",
    "CV versión": "No verificado",
    "Próximo paso": "Revisar evidencia en fuente original antes de promover",
    Notas: `Borrador generado desde promotables (${today}). Verificar vigencia/requisitos/duplicado antes de promover. Sin postulación/contacto automático.`,
    "Ajustes razonables": "No verificado",
    "Ley inclusión": "No verificado",
    "Licencia requerida": "No verificado",
    Movilidad: "No verificado",
    "Movilidad propia": "No verificado",
    "Movilidad propia requerida": "No verificado",
    "Match con perfil": "No evaluado",
    Ranking: "No verificado",
    "Familia de cargo": "No evaluado",
    "Porcentaje ingreso": "No verificado",
    "Carta personalizada": "No",
    Postulada: false,
    "Postulada el": "",
    "En proceso": false,
    "Notion URL": "",
    "Mención inclusión en oferta": "No verificado",
    "Norma/ley mencionada": "No verificado",
    Jornada: "No verificado"
  };
}

// Convierte un candidato (Nuevos hallazgos) en borrador de vacante con esquema válido.
// No publica nada: el borrador queda "Por revisar" y debe pasar por revisión humana/apply-promotions.
export function candidateToJobDraft(candidate, { today, id = "", fila = "" } = {}) {
  const c = candidate || {};
  const date = today || new Date().toISOString().slice(0, 10);
  const link = String(c["Link original"] || c.url || c.link || "").trim();
  const cargo = String(c.Cargo || c.title || "").trim();
  const empresa = String(c.Empresa || c.company || "").trim();
  const resumen = String(c.Resumen || "").replace(/\s+/g, " ").trim().slice(0, 400);
  const notasBase = c.Notas && c.Notas !== "No verificado" ? String(c.Notas).trim() : "";
  const notas = [
    `Promovido desde Nuevos hallazgos (${date}). Candidato sin verificar: revisar vigencia, requisitos, condiciones, duplicado y evidencia en la fuente original antes de postular o considerar vacante verificada.`,
    notasBase,
    resumen ? `Resumen: ${resumen}` : ""
  ].filter(Boolean).join(" | ");
  const base = blankJobDraft({
    today: date, cargo, empresa,
    ubicacion: c["Ubicación"] ?? c.location,
    modalidad: c.Modalidad,
    fuente: c.Fuente,
    url: link,
    fechaPublicacion: c.Publicado || c["Fecha publicación"] || c["Primera detección"]
  });
  const pick = (value, allowed, fallback) => (allowed.includes(value) ? value : fallback);
  return {
    ...base,
    id,
    "Nº fila": fila,
    Estado: "Por revisar",
    Seniority: c.Seniority || "No verificado",
    Tipo: c.Tipo || "No verificado",
    Salario: c.Salario || "No verificado",
    "ID oferta": c["ID oferta"] || "No verificado",
    Requisitos: c.Requisitos || "No verificado",
    Keywords: c.Tags || c["Categoría"] || "No verificado",
    "Próximo paso": "Revisar evidencia en fuente original antes de promover",
    Notas: notas,
    "Ley inclusión": pick(c["Ley inclusión"], ["Sí", "No", "No verificado", "No aplica"], "No verificado"),
    "Match con perfil": pick(c["Match con perfil"], ["Alto", "Medio", "Bajo", "No evaluado"], "No evaluado"),
    Ranking: pick(c.Ranking, ["A", "B", "C", "D", "E"], "E"),
    "Familia de cargo": pick(c["Familia de cargo"], ["TI", "Adyacente", "No TI", "No evaluado"], "No evaluado"),
    "Porcentaje ingreso": 0,
    "Mención inclusión en oferta": pick(c["Mención inclusión en oferta"], ["Sí", "No", "No verificado"], "No verificado"),
    "Norma/ley mencionada": c["Norma/ley mencionada"] || "No verificado",
    Jornada: c.Jornada || "No verificado",
    Origen: "Promovido desde Nuevos hallazgos",
    PromovidoDesdeCandidato: { link, fuente: c.Fuente || "No verificado", promovidoEl: date }
  };
}
