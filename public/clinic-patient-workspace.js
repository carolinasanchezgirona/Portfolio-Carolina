(() => {
  "use strict";
  // All nodes stay inside the original clinical form. Tabs change presentation only:
  // no records are copied to browser storage and no new medical conclusions are inferred.
  const page = document.querySelector("#clinic-patient-dialog");
  const form = document.querySelector("#clinic-patient-form");
  const note = document.querySelector("#clinic-delete-patient-note");
  if (!page || !form || !note || form.querySelector("#clinic-patient-workspace-nav")) return;

  let workspace;
  const select = q => form.querySelector(q) || workspace?.querySelector(q);
  const record = select(".clinic-record-sections");
  const details = record ? Array.from(record.children).filter(x => x.matches("details.clinic-record-section")) : [];
  const tools = select(".clinic-patient-tools-grid");
  const toolCards = tools ? Array.from(tools.children).filter(x => x.matches("article")) : [];
  const summaryGrid = select("#clinic-summary-note")?.closest(".clinic-form-grid");
  const summarySave = select("#clinic-patient-message")?.closest(".clinic-form-actions");
  const bottomSave = select(".clinic-form-actions-bottom");
  const exercise = select(".clinic-exercises-section");
  const dashboard = select("#clinic-patient-dashboard");
  const preparation = select(".clinic-preparation");
  const goals = select(".clinic-goals-manager");
  const reviews = select(".clinic-process-reviews");
  const tasks = select(".clinic-task-box");
  const consents = select(".clinic-consent-section");
  const audit = select(".clinic-audit-section");
  const duplicates = select("#clinic-duplicate-panel");
  const savedReports = select("#clinic-patient-reports");
  const history = select("#clinic-patient-history");
  if (details.length !== 5 || toolCards.length !== 3 || !summaryGrid || !preparation || !bottomSave || !exercise || !savedReports || !history) return;

  const layout = [
    ["resumen","Resumen","Situación clínica actual y próxima sesión","▤"],
    ["datos","Datos personales","Identificación y contacto","◉"],
    ["motivo","Motivo de consulta","Demanda e historia del problema actual","✎"],
    ["anamnesis","Anamnesis","Entrevista clínica en escritura libre","▤"],
    ["exploracion","Exploración clínica","Estado mental, observación y seguridad","＋"],
    ["evaluacion","Evaluación","Pruebas y resultados psicométricos y neuropsicológicos","▥"],
    ["historia","Diagnóstico y pronóstico","Juicio clínico, hipótesis y formulación","◇"],
    ["tratamiento","Tratamiento y evolución","Registro libre de intervención y seguimiento","◎"],
    ["sesiones","Histórico de sesiones","Sesiones y seguimiento longitudinal","◷"],
    ["documentos","Documentación","Informes y archivos","▧"],
    ["consentimientos","Consentimientos","Firma y protección de datos","✓"],
    ["cierre","Alta clínica","Cierre asistencial y archivo administrativo independiente","□"]
  ];

  // Six primary destinations. Keep existing panel IDs and activation targets for other modules.
  const groups = [
    {id:"resumen",label:"Resumen",members:["resumen"]},
    {id:"anamnesis",label:"Anamnesis",members:["anamnesis","motivo"]},
    {id:"evaluacion",label:"Evaluación y diagnóstico",members:["exploracion","evaluacion","historia"]},
    {id:"tratamiento",label:"Tratamiento y evolución",members:["tratamiento","sesiones"]},
    {id:"documentos",label:"Documentación",members:["documentos"]},
    {id:"datos",label:"Datos y gestión",members:["datos","consentimientos","cierre"]}
  ];
  const groupFor = id => groups.find(group => group.members.includes(id));
  const navigation = document.createElement("nav");
  navigation.id = "clinic-patient-workspace-nav";
  navigation.className = "clinic-patient-workspace-nav";
  navigation.setAttribute("aria-label", "Apartados de la ficha clínica");
  navigation.setAttribute("role", "tablist");

  workspace = document.createElement("div");
  workspace.id = "clinic-patient-workspace";
  workspace.className = "clinic-patient-workspace";
  const panels = new Map();
  const buttons = new Map();

  for (const [id,label,description,icon] of layout) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "clinic-workspace-tab";
    const glyph = document.createElement("span");
    glyph.setAttribute("aria-hidden","true");
    glyph.textContent = icon;
    glyph.style.marginInlineEnd = "7px";
    const group = groupFor(id);
    const primary = group?.id === id;
    button.append(glyph,document.createTextNode(primary ? group.label : label));
    if (!primary) button.hidden = true;
    button.dataset.workspaceTab = id;
    button.id = "clinic-tab-" + id;
    button.setAttribute("aria-controls","clinic-panel-" + id);
    button.setAttribute("role","tab");
    button.setAttribute("aria-selected","false");
    button.tabIndex = -1;
    navigation.append(button);
    buttons.set(id,button);

    const panel = document.createElement("section");
    panel.id = "clinic-panel-" + id;
    panel.dataset.workspacePanel = id;
    panel.className = "clinic-workspace-panel";
    panel.setAttribute("role",primary ? "tabpanel" : "region");
    panel.setAttribute("aria-labelledby",primary ? button.id : "clinic-panel-title-"+id);
    panel.tabIndex = 0;
    const header = document.createElement("div");
    header.className = "clinic-workspace-panel-heading";
    const h3 = document.createElement("h3");
    h3.id = "clinic-panel-title-"+id;
    h3.textContent = label;
    const p = document.createElement("p");
    p.textContent = description;
    header.append(h3,p);
    panel.append(header);
    workspace.append(panel);
    panels.set(id,panel);
  }

  // Grouped panels stay in the same form and in clinical reading order.
  for (const group of groups) {
    for (const id of group.members) workspace.append(panels.get(id));
    const primaryButton = buttons.get(group.id);
    navigation.append(primaryButton);
    primaryButton.setAttribute("aria-controls",group.members.map(id=>"clinic-panel-"+id).join(" "));
  }
  function add(id, node) { if (node) panels.get(id).append(node); }
  // Preserve native form submission and all existing input IDs.
  add("resumen",dashboard);
  add("resumen",preparation);
  add("resumen",summaryGrid);
  add("resumen",summarySave);
  add("resumen",tasks);
  add("datos",select(".clinic-personal-admin-section"));
  add("consentimientos",select("#clinic-consent-requests"));
  // Historical manual consent records remain available without creating a second signing workflow.
  add("consentimientos",consents);
  add("datos",duplicates);
  add("datos",select(".clinic-portal-access"));
  function moveFields(id, ids) {
    const grid = document.createElement("div");
    grid.className = "clinic-form-grid";
    for (const fieldId of ids) {
      const label = select("#" + fieldId)?.closest("label");
      if (label) grid.append(label);
    }
    if (grid.childElementCount) add(id,grid);
  }
  // Mantener los campos históricos dentro del formulario, pero no pedir su edición.
  moveFields("motivo",["clinic-reason-consultation","clinic-problem-history"]);
  const medicationLabel = select("#clinic-medication")?.closest("label");
  if (medicationLabel) { medicationLabel.style.display = "none"; panels.get("motivo").append(medicationLabel); }
  const free = details[0].querySelector("#clinic-anamnesis-free-text");
  if (free) {
    for (const label of details[0].querySelectorAll("label")) {
      if (!label.contains(free)) label.style.display = "none";
    }
    const summary = details[0].querySelector("summary");
    if (summary) summary.style.display = "none";
    details[0].open = true;
    buttons.get("motivo").style.display = "none";
  }
  add("anamnesis",details[0]);
  moveFields("exploracion",["clinic-clinical-examination","clinic-risk-safety","clinic-clinical-observations"]);
  moveFields("evaluacion",["clinic-psychometric-assessment","clinic-neuropsych-assessment"]);
  moveFields("historia",["clinic-diagnoses","clinic-diagnostic-hypotheses","clinic-differential-diagnosis","clinic-prognosis"]);
  add("historia",details[2]);
  add("exploracion",details[4]);
  for (const [panelId,freeId,legacyIds] of [
    ["exploracion","clinic-exploration-free-text",["clinic-clinical-examination","clinic-risk-safety","clinic-clinical-observations"]],
    ["evaluacion","clinic-evaluation-free-text",["clinic-psychometric-assessment","clinic-neuropsych-assessment"]],
    ["historia","clinic-diagnosis-free-text",["clinic-diagnoses","clinic-diagnostic-hypotheses","clinic-differential-diagnosis","clinic-prognosis","clinic-current-problems","clinic-predisposing-factors","clinic-precipitating-factors","clinic-perpetuating-factors","clinic-protective-factors","clinic-integrative-formulation"]]
  ]) {
    if (!select("#"+freeId)) continue;
    const panel = panels.get(panelId);
    const field = select("#"+freeId);
    const label = field.closest("label");
    field.setAttribute("aria-labelledby","clinic-panel-title-"+panelId);
    field.style.cssText += ";width:100%;box-sizing:border-box;min-height:220px;resize:vertical;";
    panel.querySelector(".clinic-workspace-panel-heading p")?.remove();
    panel.querySelector(".clinic-workspace-panel-heading").after(field);
    label?.remove();
    panel.classList.add("clinic-narrative-panel");
    for (const fieldId of legacyIds) {
      const label = select("#"+fieldId)?.closest("label");
      if (label) label.hidden = true;
      if (label) label.style.display = "none";
    }
    if (panelId === "historia") details[2].style.display = "none";
    for (const grid of panel.querySelectorAll(":scope > .clinic-form-grid")) {
      if ([...grid.children].every(child => child.hidden || child.style.display === "none")) grid.style.display = "none";
    }
  }
  // Coordination with other professionals remains available separately.

  details[1].remove();
  const specialized = document.createElement("details");
  specialized.id = "clinic-specialized-evaluations";
  specialized.className = "clinic-record-section";
  const specializedTitle = document.createElement("summary");
  specializedTitle.textContent = "Evaluaciones especializadas";
  specialized.append(specializedTitle,toolCards[2]);
  add("evaluacion",specialized);
  const treatmentFree = details[3].querySelector("#clinic-treatment-free-text");
  if (treatmentFree) {
    for (const label of details[3].querySelectorAll("label")) {
      if (!label.contains(treatmentFree) && !label.querySelector("#clinic-therapeutic-goals")) label.style.display = "none";
    }
    const summary = details[3].querySelector("summary");
    if (summary) summary.style.display = "none";
    details[3].open = true;
  } else {
    moveFields("sesiones",["clinic-interventions-summary","clinic-evolution-summary"]);
  }
  add("tratamiento",details[3]);
  if (goals) {
    const legacyGoals = document.createElement("details");
    legacyGoals.className = "clinic-record-section";
    const heading = document.createElement("summary");
    heading.textContent = "Objetivos individuales anteriores y publicación en el portal";
    legacyGoals.append(heading,goals);
    add("tratamiento",legacyGoals);
  }
  add("tratamiento",reviews);
  add("tratamiento",exercise);
  add("sesiones",toolCards[0]);
  add("sesiones",history.previousElementSibling?.matches("h3") ? history.previousElementSibling : null);
  add("sesiones",history);
  add("documentos",toolCards[1]);
  add("documentos",audit);
  add("documentos",savedReports.previousElementSibling?.matches("h3") ? savedReports.previousElementSibling : null);
  add("documentos",savedReports);

  // Reubicar los botones originales, sin recrearlos ni perder sus listeners.
  const reportActions = document.createElement("div");
  reportActions.className = "clinic-workspace-panel-actions";
  for (const selector of ["#clinic-new-report", "#clinic-print-history"]) {
    const button = select(selector);
    if (button) reportActions.append(button);
  }
  panels.get("documentos").querySelector(".clinic-workspace-panel-heading").append(reportActions);

  const adminTools = document.createElement("details");
  adminTools.className = "clinic-patient-admin-tools";
  const adminTitle = document.createElement("summary");
  adminTitle.textContent = "Gestión administrativa de la ficha";
  adminTools.append(adminTitle);
  const recordActions = select(".clinic-record-actions");
  if (recordActions) adminTools.append(recordActions);

  note.after(navigation,workspace);
  adminTools.append(note);
  add("cierre",select("#clinic-section-discharge"));
  add("cierre",adminTools);
  const quicknav = select(".clinic-record-quicknav");
  if (quicknav) quicknav.hidden = true;
  // The original controls stay in the same form; no duplicated IDs or data stores.
  for (const panel of panels.values()) {
    for (const detail of panel.querySelectorAll(":scope > details.clinic-record-section")) detail.open = detail.id !== "clinic-specialized-evaluations";
  }
  if (record && !record.children.length) record.remove();
  if (tools && !tools.children.length) tools.remove();
  // The save button must be available on every tab, not only in the final section.
  form.append(bottomSave);

  let active = "resumen";
  function activate(id,{scroll = true} = {}) {
    if (id === "motivo" && select("#clinic-anamnesis-free-text")) id = "anamnesis";
    const group = groupFor(id);
    if (!group) return;
    active = group.id;
    for (const [key,panel] of panels) {
      panel.hidden = !group.members.includes(key) || (key === "motivo" && Boolean(select("#clinic-anamnesis-free-text")));
    }
    for (const [key,button] of buttons) {
      const selected = key === group.id;
      button.classList.toggle("active",selected);
      button.setAttribute("aria-selected",String(selected));
      button.tabIndex = selected ? 0 : -1;
    }
    if (scroll) {
      const target = id === group.id ? navigation : panels.get(id);
      target?.scrollIntoView({behavior:"smooth",block:"start"});
    }
  }
  const shortcuts = document.createElement("div");
  shortcuts.className = "clinic-workspace-shortcuts";
  for (const [label, target] of [
    ["Consultar sesiones", "sesiones"],
    ["Plan y evolución", "tratamiento"],
    ["Informes", "documentos"]
  ]) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "clinic-secondary";
    button.textContent = label;
    button.addEventListener("click", () => activate(target));
    shortcuts.append(button);
  }
  panels.get("resumen").querySelector(".clinic-workspace-panel-heading").append(shortcuts);

  buttons.forEach((button,id) => button.addEventListener("click",() => activate(id)));
  const tabOrder = groups.map(group => group.id);
  navigation.addEventListener("keydown", event => {
    if (!["ArrowRight", "ArrowLeft", "Home", "End"].includes(event.key)) return;
    const current = event.target.closest(".clinic-workspace-tab");
    if (!current || !navigation.contains(current)) return;
    const index = tabOrder.indexOf(current.dataset.workspaceTab);
    if (index < 0) return;
    event.preventDefault();
    const next = event.key === "Home" ? 0
      : event.key === "End" ? tabOrder.length - 1
      : (index + (event.key === "ArrowRight" ? 1 : -1) + tabOrder.length) % tabOrder.length;
    activate(tabOrder[next], { scroll: false });
    buttons.get(tabOrder[next]).focus();
  });
  form.addEventListener("invalid", event => {
    const parent = event.target.closest("[data-workspace-panel]");
    if (parent && parent.hidden) activate(parent.dataset.workspacePanel,{scroll:false});
    const collapsed = event.target.closest("details.clinic-record-section");
    if (collapsed) collapsed.open = true;
  },true);
  window.addEventListener("clinical:patient-opened",() => activate("resumen",{scroll:false}));
  window.ClinicPatientWorkspace = Object.freeze({activate});

  // Presentación centralizada en patient-workspace.css.

  activate(active,{scroll:false});
})();