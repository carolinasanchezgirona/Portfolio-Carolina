import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";

const page = readFileSync("app/mi-espacio/page.tsx", "utf8");
const runtime = readFileSync("public/mi-espacio.js", "utf8");
const renderSource = runtime.slice(runtime.indexOf("  function renderPatientPortal("), runtime.indexOf("  async function loadPatientSession("));

// Use the hosts actually present in the page: removing the workbook host must
// fail this regression even if the filtering and renderer remain unchanged.
function render(data) {
  const element = () => ({ children: [], hidden: false, textContent: "",
    replaceChildren() { this.children = []; }, append(...items) { this.children.push(...items); } });
  const nodes = new Map([...page.matchAll(/id="([^"]+)"/g)].map(match => [match[1], element()]));
  const context = {
    state: {}, document: { getElementById: id => nodes.get(id), createElement: element },
    patientMaterials: nodes.get("space-patient-materials"), patientFiles: nodes.get("space-shared-files"),
    appointmentText: () => "", createPatientMaterial: item => ({ id: item.id, source: item.patient_document?.source_document_id }),
    createPatientFile: file => ({ id: file.id }), loadPatientStorageScope() {}, openPortal() {}, focusPatientMaterialFromHash() {},
    window: { location: { search: "?vista=terapia" }, dispatchEvent() {} }, Event: class {}, URLSearchParams,
  };
  runInNewContext(renderSource + "\nrenderPatientPortal(input);", { ...context, input: data });
  return nodes;
}
const file = (id, category = "intervention_plan", mime_type = "application/pdf") => ({ id, category, mime_type });

test("shared treatment PDFs have a visible host inside Mis documentos", () => {
  const nodes = render({ materials: [], files: [file("pdf-a"), file("pdf-b")] });
  const host = nodes.get("space-patient-materials");
  assert.ok(host, "The workbook host was removed from the page");
  assert.equal(host.hidden, false);
  assert.deepEqual(host.children.map(item => item.id), ["pdf-a", "pdf-b"]);
  assert.equal(nodes.get("space-shared-files").hidden, true);
  assert.equal(nodes.get("space-shared-file-count").textContent, "2 materiales disponibles");
  const section = page.slice(page.indexOf('<section className="space-section space-materials-section"'), page.indexOf('<section className="space-view" data-space-panel="account"'));
  assert.ok(section.includes('id="space-patient-materials"'));
});

test("linked PDF is represented once by its workbook; standalone PDFs and audio stay visible", () => {
  const nodes = render({ materials: [{ id: "workbook", patient_document: { source_document_id: "linked-pdf" } }],
    files: [file("linked-pdf"), file("standalone"), file("audio", "relaxation_audio", "audio/mpeg"), file("report", "external_report")] });
  const workbooks = nodes.get("space-patient-materials").children;
  const files = nodes.get("space-shared-files").children;
  assert.deepEqual(workbooks.map(item => item.id), ["workbook", "standalone"]);
  assert.equal(workbooks[0].source, "linked-pdf");
  assert.deepEqual(files.map(item => item.id), ["audio", "report"]);
  assert.equal(nodes.get("space-shared-files").hidden, false);
  assert.equal(nodes.get("space-shared-file-count").textContent, "4 materiales disponibles");
});

test("only an empty authorised collection displays the no-material message", () => {
  const nodes = render({ materials: [], files: [] });
  assert.equal(nodes.get("space-patient-materials").hidden, true);
  assert.equal(nodes.get("space-shared-files").hidden, false);
  assert.match(nodes.get("space-shared-files").children[0].textContent, /No tienes materiales compartidos/);
  assert.equal(nodes.get("space-shared-file-count").textContent, "0 materiales disponibles");
});
