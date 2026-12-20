import fs from "node:fs";

const base = process.cwd();
const promoPath = `${base}/reports/promotables.json`;
if (!fs.existsSync(promoPath)) {
  console.error("promote-drafts: falta reports/promotables.json");
  process.exit(1);
}
const promo = JSON.parse(fs.readFileSync(promoPath, "utf8"));
const items = Array.isArray(promo.items) ? promo.items : [];
const limit = Math.max(1, Number(process.argv[2] || process.env.PROMOTE_DRAFTS_LIMIT || 30));
const today = new Date().toISOString().slice(0, 10);

const onlySuggested = String(process.env.PROMOTE_DRAFTS_ONLY_SUGGESTED || "true").toLowerCase() !== "false";
const selected = items.filter((x) => (onlySuggested ? x.promovibleSugerido : true)).slice(0, limit);

function draftFrom(item) {
  const url = String(item.url || "").trim();
  const fuente = String(item.fuente || "No verificado");
  const ubicacion = String(item.ubicacion || "No verificado");
  const modalidad = String(item.modalidad || "No verificado");
  const cargo = String(item.cargo || "No verificado");
  const empresa = String(item.empresa || "No verificado");
  const fechaPub = String(item.fechaPublicacion || "No verificado");
  const evidenciaFaltante = [];
  if (!url) evidenciaFaltante.push("link_original");
  if (fechaPub === "No verificado" || !fechaPub) evidenciaFaltante.push("fecha_publicacion");
  evidenciaFaltante.push("vigencia_confirmada_en_fuente_original");
  evidenciaFaltante.push("requisitos_y_condiciones_completas");
  evidenciaFaltante.push("modalidad_real_confirmada");
  evidenciaFaltante.push("salario_condiciones_confirmadas");
  evidenciaFaltante.push("duplicado_con_jobs_verificado");
  evidenciaFaltante.push("evidencia_inclusion_ley_si_corresponde");
  return {
    no_promover_sin_revision_manual: true,
    estado_sugerido: "Candidato a vacante (requiere verificación humana)",
    evidenciaFaltante,
    motivoPreseleccion: `fit=${item.fitPreliminar || "?"}; score=${item.score ?? ""}; ${item.motivoFit || ""}; verificacion=${item.verificacion || ""}`,
    draftJob: {
      "Nº fila": "",
      Cargo: cargo,
      Empresa: empresa,
      "Nº empresa": "No verificado",
      "Empleador legal": "No verificado",
      Marca: "No verificado",
      Estado: "Activa",
      Cerrada: "No",
      "Cerrada el": "",
      "Motivo cierre": "",
      Modalidad: modalidad,
      Ubicación: ubicacion,
      Turnos: "No verificado",
      Rotación: "No verificado",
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
      "Fecha publicación": fechaPub,
      "Fecha expira": "No verificado",
      "Última revisión": today,
      Fuente: fuente,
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
      Postulada: "No",
      "Postulada el": "",
      "En proceso": "No",
      "Notion URL": "",
      "Mención inclusión en oferta": "No verificado",
      "Norma/ley mencionada": "No verificado",
      Jornada: "No verificado"
    }
  };
}

const drafts = selected.map(draftFrom);
const out = {
  generatedAt: today,
  source: "reports/promotables.json",
  onlySuggested,
  totalPromotablesItems: items.length,
  draftsCount: drafts.length,
  note: "Borradores para revisión humana. No promueve a data/jobs.json. Completar evidencia antes de cualquier promoción.",
  drafts
};

fs.mkdirSync(`${base}/reports/promote-drafts`, { recursive: true });
fs.writeFileSync(`${base}/reports/promote-drafts/latest.json`, JSON.stringify(out, null, 2) + "\n", "utf8");
const md = [
  "# Promote Drafts (Lote 2) - revisión humana",
  "",
  `Fecha: ${today}`,
  `Borradores: ${drafts.length} (de ${items.length} items promotables; onlySuggested=${onlySuggested})`,
  "",
  "> No promueve a `data/jobs.json`. Completar evidencia antes de promover.",
  "",
  ...drafts.map((d, i) => {
    const j = d.draftJob;
    return [
      `## ${i + 1}. ${j.Cargo} — ${j.Empresa}`,
      `- Ubicación/Modalidad: ${j["Ubicación"]} / ${j.Modalidad}`,
      `- Fuente: ${j.Fuente}`,
      `- Link: ${j["Link original"]}`,
      `- Motivo preselección: ${d.motivoPreseleccion}`,
      `- Evidencia faltante: ${d.evidenciaFaltante.join(", ")}`,
      ""
    ].join("\n");
  })
];
fs.writeFileSync(`${base}/reports/promote-drafts/latest.md`, md.join("\n"), "utf8");
console.log(`promote-drafts: ${drafts.length} (source=${items.length})`);
