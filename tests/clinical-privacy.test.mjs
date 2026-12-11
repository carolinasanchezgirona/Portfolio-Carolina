import assert from "node:assert/strict";
import test from "node:test";
import { containsDirectPatientIdentifiers } from "../clinical-privacy.ts";

test("rejects synthetic direct identifiers", () => {
  const unsafe = [
    "Escribe a ejemplo@dominio.test",
    "DNI: 12345678Z",
    "NIE X1234567L",
    "Teléfono: 612 345 678",
    "+34 612 345 678",
    "IBAN: ES12 1234 1234 1234 1234 1234",
    "Nombre completo: Persona Ficticia",
    "Fecha de nacimiento: 02/01/1990",
    "calle Inventada 12"
  ];
  for (const candidate of unsafe) assert.equal(
    containsDirectPatientIdentifiers(candidate), true, candidate
  );
});

test("accepts ordinary anonymised clinical notes", () => {
  const safe = [
    "Persona adulta con preocupación persistente; se plantea trabajar defusión cognitiva.",
    "Dificultades de memoria, atención y funcionamiento cotidiano sin diagnóstico confirmado.",
    "Paciente refiere ansiedad en el trabajo y preocupación por el futuro."
  ];
  for (const candidate of safe) assert.equal(
    containsDirectPatientIdentifiers(candidate), false, candidate
  );
});

// Regression: clinical AI is unavailable even to old cached client versions.
test("clinical generative AI routes are retired, editorial and manual workflows retained", async () => {
  const { readFileSync } = await import("node:fs");
  const read = path => readFileSync(new URL("../" + path, import.meta.url), "utf8");
  const worker = read("worker.ts");
  assert.match(worker, /normalizedAiPath\.startsWith\("\/api\/clinical\/"\)/);
  assert.match(worker, /normalizedAiPath === "\/api\/residence\/clinical-analysis"/);
  assert.match(worker, /normalizedAiPath === "\/api\/residence\/material-generate"/);
  assert.match(worker, /La IA clínica está desactivada[^\n]*410/);
  assert.doesNotMatch(worker, /return (?:clinicalStructureRequest|clinicalTreatmentSuggestionRequest|clinicalDiagnosticSuggestionRequest|clinicalNeuroVisualImageRequest|clinicalMaterialDraftRequest|clinicalMaterialEnrichRequest|residenceClinicalAnalysis|residenceMaterialAi)\(request/);
  assert.match(worker, /return editorialRequest\(request, env, "content"\)/);
  const page = read("app/admin/clinica/page.tsx");
  assert.doesNotMatch(page, /<Script src="\/clinical-smart-intake\.js/);
  assert.match(page, /hidden disabled id="clinic-material-ai-create"/);
  assert.match(page, /hidden disabled id="clinic-material-ai-enrich"/);
  assert.match(page, /Guardar y enviar al paciente/);
  assert.doesNotMatch(read("app/admin/residencia/page.tsx"), /<AiClinicalReview/);
  assert.match(read("app/admin/residencia/material-factory.tsx"), /Generar con plantillas/);
  assert.doesNotMatch(read("public/clinic-neuro-materials.js"), /fetch\("\/api\/clinical\/visual-image"/);
});
