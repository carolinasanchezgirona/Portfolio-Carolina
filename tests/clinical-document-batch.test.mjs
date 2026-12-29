import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const admin = readFileSync(new URL("../public/admin-clinica.js", import.meta.url), "utf8");
const page = readFileSync(new URL("../app/admin/clinica/page.tsx", import.meta.url), "utf8");
const source = admin.slice(admin.indexOf("  const PATIENT_FILE_MAX_BYTES"), admin.indexOf("  function renderScales(patient)"));
const file = (name, size = 10) => ({ name, size });
function fixture(files, {share = false, confirm = true, fail = "", registerFail = false, recover = false} = {}) {
  const posts = [], uploads = [], notices = [], deletes = [], records = [];
  const controls = [{disabled: false}, {disabled: true}];
  const els = {
    documentFile: { files, value: "selected" },
    documentShare: {checked: share}, documentCategory: {value: "intervention_plan"},
    documentDate: {value: "2026-12-20"}, documentNotes: {value: " interno "},
    documentPatientNote: {value: ""}, documentMessage: {}, patientMessage: {},
    documentForm: {querySelectorAll: () => controls},
    documentDialog: {closed: false, close() {this.closed = true;}}
  };
  let uuid = 0, pending;
  const context = vm.createContext({
    els, currentPatient: {id:"patient-test"}, clinicalDocuments: records,
    window: {confirm: () => confirm}, crypto: {randomUUID: () => "uuid-" + ++uuid},
    SUPABASE_URL: "https://example.invalid", KEY: "mock", session: {access_token:"mock"},
    authHeaders: () => ({}),
    fetch: async (url, opts) => {
      if (opts.method === "DELETE") { deletes.push(url); return {ok:true}; }
      uploads.push({url, file:opts.body});
      return {ok:opts.body.name !== fail, json:async () => ({message:"Error simulado"})};
    },
    rest: async (url, opts) => {
      if (!opts) return recover ? [pending] : [];
      const data = JSON.parse(opts.body);
      const record = {...data, id: "doc-" + (posts.length + 1)};
      posts.push(record);
      pending = record;
      if (registerFail) throw Error("Fallo simulado");
      return [record];
    },
    renderDocuments: () => {}, renderTimeline: () => {},
    sendClinicalFileNotice: async id => { notices.push(id); }
  });
  const upload = vm.runInContext(source + "\n uploadDocument", context);
  return {run: () => upload({preventDefault(){}}), posts, uploads, notices, deletes, records, els, controls};
}
test("multiple selection requires no manual title", () => {
  assert.match(page, /id="clinic-document-file"[^>]+multiple[^>]+required/);
  assert.doesNotMatch(page, /id="clinic-document-title"/);
});
test("private files retain exact original names and common metadata, with unique paths", async () => {
  const f = fixture([file("Plan nº 1.pdf"), file("Plan nº 1.pdf"), file("Audio.MP3")]);
  await f.run();
  assert.deepEqual(f.posts.map(x => x.title), ["Plan nº 1.pdf", "Plan nº 1.pdf", "Audio.MP3"]);
  assert.ok(f.posts.every(x => x.title === x.file_name && x.patient_id === "patient-test" && x.category === "intervention_plan" && x.notes === "interno" && x.document_date === "2026-12-20" && x.shared_at === null));
  assert.equal(new Set(f.posts.map(x => x.file_path)).size, 3);
  assert.equal(f.notices.length, 0);
  assert.equal(f.els.documentDialog.closed, true);
});
test("validate all files before uploading any", async () => {
  for (const invalid of [file("bad.exe"), file("empty.pdf", 0), file("big.pdf", 25*1024*1024+1)]) {
    const f = fixture([file("ok.pdf"), invalid]);
    await assert.rejects(f.run());
    assert.equal(f.uploads.length, 0);
  }
});
test("partial failure clears selection, retains successes and identifies failed files", async () => {
  const f = fixture([file("a.pdf"), file("b.pdf"), file("c.pdf")], {fail:"b.pdf"});
  await f.run();
  assert.deepEqual(f.posts.map(x => x.title), ["a.pdf", "c.pdf"]);
  assert.match(f.els.documentMessage.textContent, /2 de 3 documentos guardados.*b\.pdf/);
  assert.equal(f.els.documentDialog.closed, false);
  assert.equal(f.els.documentFile.value, "");
  assert.equal(f.controls[0].disabled, false);
  assert.equal(f.controls[1].disabled, true);
});
test("sharing is explicit and each saved file gets its own notice", async () => {
  const files = [file("a.pdf"), file("b.pdf")];
  const cancelled = fixture(files, {share:true, confirm:false});
  await cancelled.run();
  assert.equal(cancelled.uploads.length, 0);
  const f = fixture(files, {share:true});
  await f.run();
  assert.ok(f.posts.every(x => x.shared_at));
  assert.deepEqual(f.notices, ["doc-1", "doc-2"]);
});
test("duplicate submission while active cannot upload twice", async () => {
  const f = fixture([file("a.pdf"), file("b.pdf")]);
  await Promise.all([f.run(), f.run()]);
  assert.equal(f.posts.length, 2);
});
test("reconcile ambiguous registration without deleting a registered object", async () => {
  const recovered = fixture([file("a.pdf")], {registerFail:true, recover:true});
  await recovered.run();
  assert.equal(recovered.records.length, 1);
  assert.equal(recovered.deletes.length, 0);
  const missing = fixture([file("a.pdf")], {registerFail:true});
  await missing.run();
  assert.equal(missing.records.length, 0);
  assert.equal(missing.deletes.length, 1);
});
