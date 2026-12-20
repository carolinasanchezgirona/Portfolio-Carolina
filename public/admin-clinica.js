(() => {
  "use strict";
  if (window.location.pathname.startsWith("/admin/clinica/acceso")) return;
  // La entrada antigua de Mi clínica abre el panel general. Los enlaces internos usan panel=1.
  if (new URL(window.location.href).searchParams.get("panel") !== "1") {
    window.location.replace("/admin/");
    return;
  }

  const SUPABASE_URL = "https://grgyvdxkjdstdyumdfyg.supabase.co";
  const REST_URL = `${SUPABASE_URL}/rest/v1`;
  const AUTH_URL = `${SUPABASE_URL}/auth/v1`;
  const KEY = "sb_publishable_b2MRfP0bPti87V2FXCzHGw_Y9vvcbii";
  const ZONE = "Europe/Madrid";
  const SESSION_KEY = "dememoria_admin_session";
  const ALLOWED_USER_ID = "9d2cfdb1-fed6-4f76-b47a-d58507eb14f2";

  const $ = (selector) => document.querySelector(selector);
  const els = {
    login: $("#clinic-login"), app: $("#clinic-app"), loginForm: $("#clinic-login-form"),
    email: $("#clinic-email"), password: $("#clinic-password"), loginMessage: $("#clinic-login-message"),
    logout: $("#clinic-logout"), refresh: $("#clinic-refresh"), date: $("#clinic-date"), status: $("#clinic-status"),
    viewToday: $("#clinic-view-today"), viewPatients: $("#clinic-view-patients"), viewPending: $("#clinic-view-pending"),
    todayView: $("#clinic-today-view"), patientsView: $("#clinic-patients-view"), pendingView: $("#clinic-pending-view"),
    pendingBadge: $("#clinic-pending-badge"), pendingSummary: $("#clinic-pending-summary"), pendingList: $("#clinic-pending-list"),
    todayList: $("#clinic-today-list"), patientList: $("#clinic-patient-list"), patientSearch: $("#clinic-patient-search"),
    showArchived: $("#clinic-show-archived"),
    newPatient: $("#clinic-new-patient"), newPatientDialog: $("#clinic-new-patient-dialog"), newPatientForm: $("#clinic-new-patient-form"),
    newPatientClose: $("#clinic-new-patient-close"), newPatientCancel: $("#clinic-new-patient-cancel"), newPatientSave: $("#clinic-new-patient-save"),
    newPatientName: $("#clinic-new-patient-name"), newPatientPhone: $("#clinic-new-patient-phone"), newPatientEmail: $("#clinic-new-patient-email"),
    newPatientType: $("#clinic-new-patient-type"), newPatientContext: $("#clinic-new-patient-context"), newPatientMessage: $("#clinic-new-patient-message"),
    totalToday: $("#clinic-total-today"), confirmedToday: $("#clinic-confirmed-today"),
    pendingToday: $("#clinic-pending-today"), finishedToday: $("#clinic-finished-today"),
    patientDialog: $("#clinic-patient-dialog"), patientForm: $("#clinic-patient-form"),
    patientClose: $("#clinic-patient-close"), patientId: $("#clinic-patient-id"),
    patientName: $("#clinic-patient-name"), patientContact: $("#clinic-patient-contact"),
    archivePatient: $("#clinic-archive-patient"), deletePatient: $("#clinic-delete-patient"), deletePatientNote: $("#clinic-delete-patient-note"),
    portalAccessStatus: $("#clinic-portal-access-status"), portalAccessNote: $("#clinic-portal-access-note"),
    portalAccessToggle: $("#clinic-portal-access-toggle"),
    personalFullName: $("#clinic-personal-full-name"), personalBirthDate: $("#clinic-personal-birth-date"),
    personalAge: $("#clinic-personal-age"), personalNationalId: $("#clinic-personal-national-id"),
    personalPhone: $("#clinic-personal-phone"), personalEmail: $("#clinic-personal-email"),
    personalAddress: $("#clinic-personal-address"), personalOccupation: $("#clinic-personal-occupation"),
    personalMaritalStatus: $("#clinic-personal-marital-status"), personalEmergencyName: $("#clinic-personal-emergency-name"),
    personalEmergencyPhone: $("#clinic-personal-emergency-phone"), personalReferringProfessional: $("#clinic-personal-referring-professional"),
    personalInsurance: $("#clinic-personal-insurance"), personalCareContext: $("#clinic-personal-care-context"),
    personalExternalProvider: $("#clinic-personal-external-provider"), personalAdminNotes: $("#clinic-personal-admin-notes"),
    summaryNote: $("#clinic-summary-note"), nextFocus: $("#clinic-next-focus"), medication: $("#clinic-medication"),
    patientMessage: $("#clinic-patient-message"), patientHistory: $("#clinic-patient-history"),
    preparation: $("#clinic-preparation-content"),
    sessionDialog: $("#clinic-session-dialog"), sessionForm: $("#clinic-session-form"),
    sessionClose: $("#clinic-session-close"), sessionId: $("#clinic-session-id"),
    sessionPatientId: $("#clinic-session-patient-id"), sessionAppointmentId: $("#clinic-session-appointment-id"),
    sessionTitle: $("#clinic-session-title"), sessionState: $("#clinic-session-state"),
    workNotes: $("#clinic-work-notes"), evolutionNote: $("#clinic-evolution-note"),
    interventionNote: $("#clinic-intervention-note"), responseNote: $("#clinic-response-note"),
    agreementsNote: $("#clinic-agreements-note"), homeworkNote: $("#clinic-homework-note"),
    nextSessionNote: $("#clinic-next-session-note"), sessionMessage: $("#clinic-session-message"),
    saveDraft: $("#clinic-save-draft"), approveSession: $("#clinic-approve-session"),
    processMarkers: $("#clinic-process-markers"), interventionMarkers: $("#clinic-intervention-markers"),
    sessionGoals: $("#clinic-session-goals"), addGoal: $("#clinic-add-goal"),
    generateDraft: $("#clinic-generate-draft"),
    exerciseSuggestions: $("#clinic-exercise-suggestions"), patientExercises: $("#clinic-patient-exercises"),
    newExercise: $("#clinic-new-exercise"), exerciseDialog: $("#clinic-exercise-dialog"),
    exerciseForm: $("#clinic-exercise-form"), exerciseClose: $("#clinic-exercise-close"),
    exerciseTemplateId: $("#clinic-exercise-template-id"), exercisePatientCode: $("#clinic-exercise-patient-code"),
    exerciseLibrary: $("#clinic-exercise-library"), materialSearch: $("#clinic-material-search"),
    materialNotFound: $("#clinic-material-not-found"), materialUseSearch: $("#clinic-material-use-search"), materialAiCreate: $("#clinic-material-ai-create"),
    materialType: $("#clinic-material-type"), materialProcess: $("#clinic-material-process"), addMaterialLibrary: $("#clinic-add-material-library"),
    materialAiEnrich: $("#clinic-material-ai-enrich"),
    exerciseTitle: $("#clinic-exercise-title"), exerciseContent: $("#clinic-exercise-content"),
    exerciseIntroduction: $("#clinic-exercise-introduction"), exerciseWhy: $("#clinic-exercise-why"),
    exerciseDuration: $("#clinic-exercise-duration"), exerciseFrequency: $("#clinic-exercise-frequency"),
    exerciseObjective: $("#clinic-exercise-objective"), exerciseExample: $("#clinic-exercise-example"),
    exerciseRecord: $("#clinic-exercise-record"), exerciseSafety: $("#clinic-exercise-safety"), exerciseRemember: $("#clinic-exercise-remember"),
    exerciseSessionQuestions: $("#clinic-exercise-session-questions"),
    interactiveFormList: $("#clinic-interactive-fields"), interactiveAddField: $("#clinic-add-interactive-field"),
    exerciseRationale: $("#clinic-exercise-rationale"), exerciseEmail: $("#clinic-exercise-email"), exerciseEmailSecondary: $("#clinic-exercise-email-secondary"),
    exerciseMessage: $("#clinic-exercise-message"), saveExercise: $("#clinic-save-exercise"),
    materialQuality: $("#clinic-material-quality"), materialQualityLabel: $("#clinic-material-quality-label"), materialQualityNote: $("#clinic-material-quality-note"),
    previewMaterial: $("#clinic-preview-material"), previewPdf: $("#clinic-preview-pdf"),
    printHistory: $("#clinic-print-history"), newReport: $("#clinic-new-report"), patientReports: $("#clinic-patient-reports"),
    patientTimeline: $("#clinic-patient-timeline"), refreshTimeline: $("#clinic-refresh-timeline"),
    addDocument: $("#clinic-add-document"), patientDocuments: $("#clinic-patient-documents"),
    documentDialog: $("#clinic-document-dialog"), documentForm: $("#clinic-document-form"), documentClose: $("#clinic-document-close"),
    documentCategory: $("#clinic-document-category"), documentDate: $("#clinic-document-date"),
    documentFile: $("#clinic-document-file"), documentNotes: $("#clinic-document-notes"), documentPatientNote: $("#clinic-document-patient-note"), documentShare: $("#clinic-document-share"), documentMessage: $("#clinic-document-message"),
    addScale: $("#clinic-add-scale"), patientScales: $("#clinic-patient-scales"), scaleDialog: $("#clinic-scale-dialog"),
    scaleForm: $("#clinic-scale-form"), scaleClose: $("#clinic-scale-close"), scaleInstrument: $("#clinic-scale-instrument"),
    scaleDate: $("#clinic-scale-date"), scaleScore: $("#clinic-scale-score"), scaleInterpretation: $("#clinic-scale-interpretation"),
    scaleNotes: $("#clinic-scale-notes"), scaleMessage: $("#clinic-scale-message"),
    dictate: $("#clinic-dictate"), dictationState: $("#clinic-dictation-state"),
    reportDialog: $("#clinic-report-dialog"), reportForm: $("#clinic-report-form"), reportClose: $("#clinic-report-close"),
    reportId: $("#clinic-report-id"), reportHeading: $("#clinic-report-heading"), reportType: $("#clinic-report-type"),
    reportRecipient: $("#clinic-report-recipient"), reportPurpose: $("#clinic-report-purpose"),
    reportStart: $("#clinic-report-start"), reportEnd: $("#clinic-report-end"), generateReport: $("#clinic-generate-report"),
    reportTitlePreview: $("#clinic-report-title-preview"), reportMeta: $("#clinic-report-meta"),
    reportContext: $("#clinic-report-context"), reportEvolution: $("#clinic-report-evolution"),
    reportInterventions: $("#clinic-report-interventions"), reportCurrent: $("#clinic-report-current"),
    reportSignature: $("#clinic-report-signature"), reportMessage: $("#clinic-report-message"),
    saveReport: $("#clinic-save-report"), approveReport: $("#clinic-approve-report"), printReport: $("#clinic-print-report"),
  };


  const clinicalProfileSchema = [
    { key: "prognosis", id: "clinic-prognosis", label: "Pronóstico clínico", group: "Juicio clínico" },
    { key: "discharge_date", id: "clinic-discharge-date", label: "Fecha de cierre clínico", group: "Alta clínica" },
    { key: "discharge_reason", id: "clinic-discharge-reason", label: "Motivo de alta o cierre", group: "Alta clínica" },
    { key: "discharge_outcome", id: "clinic-discharge-outcome", label: "Estado clínico y objetivos alcanzados", group: "Alta clínica" },
    { key: "discharge_recommendations", id: "clinic-discharge-recommendations", label: "Recomendaciones y seguimiento", group: "Alta clínica" },
    { key: "reason_for_consultation", id: "clinic-reason-consultation", label: "Motivo de consulta", group: "Historia y antecedentes" },
    { key: "current_problem_history", id: "clinic-problem-history", label: "Historia del problema actual", group: "Historia y antecedentes" },
    { key: "psychological_psychiatric_history", id: "clinic-psych-history", label: "Antecedentes psicológicos / psiquiátricos", group: "Historia y antecedentes" },
    { key: "medical_history", id: "clinic-medical-history", label: "Antecedentes médicos", group: "Historia y antecedentes" },
    { key: "family_history", id: "clinic-family-history", label: "Antecedentes familiares", group: "Historia y antecedentes" },
    { key: "personal_family_context", id: "clinic-personal-family-context", label: "Contexto personal y familiar", group: "Historia y antecedentes" },
    { key: "social_context", id: "clinic-social-context", label: "Contexto social", group: "Historia y antecedentes" },
    { key: "academic_work_context", id: "clinic-work-academic-context", label: "Contexto académico / laboral", group: "Historia y antecedentes" },
    { key: "significant_life_events", id: "clinic-life-events", label: "Acontecimientos vitales relevantes", group: "Historia y antecedentes" },
    { key: "clinical_examination", id: "clinic-clinical-examination", label: "Exploración clínica", group: "Evaluación y diagnóstico" },
    { key: "psychometric_assessment", id: "clinic-psychometric-assessment", label: "Evaluación psicométrica", group: "Evaluación y diagnóstico" },
    { key: "neuropsychological_assessment", id: "clinic-neuropsych-assessment", label: "Evaluación neuropsicológica", group: "Evaluación y diagnóstico" },
    { key: "diagnoses", id: "clinic-diagnoses", label: "Diagnósticos registrados", group: "Evaluación y diagnóstico" },
    { key: "diagnostic_hypotheses", id: "clinic-diagnostic-hypotheses", label: "Hipótesis diagnósticas", group: "Evaluación y diagnóstico" },
    { key: "differential_diagnosis", id: "clinic-differential-diagnosis", label: "Diagnóstico diferencial", group: "Evaluación y diagnóstico" },
    { key: "current_clinical_problems", id: "clinic-current-problems", label: "Problemas clínicos actuales", group: "Formulación clínica" },
    { key: "predisposing_factors", id: "clinic-predisposing-factors", label: "Factores predisponentes", group: "Formulación clínica" },
    { key: "precipitating_factors", id: "clinic-precipitating-factors", label: "Factores precipitantes", group: "Formulación clínica" },
    { key: "perpetuating_factors", id: "clinic-perpetuating-factors", label: "Factores perpetuantes", group: "Formulación clínica" },
    { key: "protective_factors", id: "clinic-protective-factors", label: "Factores protectores", group: "Formulación clínica" },
    { key: "integrative_formulation", id: "clinic-integrative-formulation", label: "Formulación clínica integradora", group: "Formulación clínica" },
    { key: "therapeutic_goals", id: "clinic-therapeutic-goals", label: "Objetivos terapéuticos", group: "Tratamiento y evolución" },
    { key: "treatment_plan", id: "clinic-treatment-plan", label: "Plan terapéutico", group: "Tratamiento y evolución" },
    { key: "interventions_summary", id: "clinic-interventions-summary", label: "Intervenciones realizadas", group: "Tratamiento y evolución" },
    { key: "clinical_evolution_summary", id: "clinic-evolution-summary", label: "Evolución clínica", group: "Tratamiento y evolución" },
    { key: "risk_safety", id: "clinic-risk-safety", label: "Riesgo y seguridad", group: "Seguridad y coordinación" },
    { key: "professional_coordination", id: "clinic-professional-coordination", label: "Coordinación con otros profesionales", group: "Seguridad y coordinación" },
    { key: "clinical_observations", id: "clinic-clinical-observations", label: "Observaciones clínicas", group: "Seguridad y coordinación" },
  ];
  const anamnesisLegacyFields = clinicalProfileSchema.filter(field => field.group === "Historia y antecedentes");
  const anamnesisFreeField = $("#clinic-anamnesis-free-text");
  const treatmentLegacyFields = clinicalProfileSchema.filter(field => field.group === "Tratamiento y evolución");
  const treatmentFreeField = $("#clinic-treatment-free-text");
  const assessmentNarratives = [
    { key:"exploration_free_text", id:"clinic-exploration-free-text", label:"Exploración clínica", legacy:["clinical_examination","risk_safety","clinical_observations"] },
    { key:"evaluation_free_text", id:"clinic-evaluation-free-text", label:"Evaluación", legacy:["psychometric_assessment","neuropsychological_assessment"] },
    { key:"diagnosis_free_text", id:"clinic-diagnosis-free-text", label:"Diagnóstico y pronóstico", legacy:["diagnoses","diagnostic_hypotheses","differential_diagnosis","prognosis","current_clinical_problems","predisposing_factors","precipitating_factors","perpetuating_factors","protective_factors","integrative_formulation"] }
  ].map(item => ({...item, field:$("#"+item.id)}));
  function assessmentNarrative(patient, item) {
    const profile = clinicalProfile(patient);
    if (typeof profile[item.key] === "string") return profile[item.key];
    return item.legacy.map(key => clinicalProfileSchema.find(field => field.key === key))
      .filter(field => field && String(profile[field.key] ?? "").trim())
      .map(field => field.label + ":\n" + String(profile[field.key])).join("\n\n");
  }
  const followupEntry = $("#clinic-followup-entry");
  const followupSave = $("#clinic-followup-save");
  const followupStatus = $("#clinic-followup-status");
  const followupHistory = $("#clinic-followup-history");
  let patientSaveInProgress = false;
  function followupEntries(patient) {
    const entries = clinicalProfile(patient).followup_entries;
    return Array.isArray(entries) ? entries : [];
  }
  function datedFollowupEntries(patient) {
    return followupEntries(patient).filter(entry => entry && typeof entry.text === "string" &&
      typeof entry.created_at === "string" && Number.isFinite(Date.parse(entry.created_at)))
      .slice().sort((a,b) => Date.parse(b.created_at) - Date.parse(a.created_at));
  }
  function renderFollowup(patient) {
    if (!followupHistory) return;
    followupHistory.replaceChildren();
    const entries = datedFollowupEntries(patient);
    if (!entries.length) {
      followupHistory.append(create("p", "", "Todavía no hay entradas de seguimiento fechadas."));
      return;
    }
    const dateFormat = new Intl.DateTimeFormat("es-ES",{dateStyle:"full",timeZone:ZONE});
    const hourFormat = new Intl.DateTimeFormat("es-ES",{timeStyle:"short",timeZone:ZONE});
    let lastDay = "";
    for (const entry of entries) {
      const day = localDateKey(entry.created_at);
      if (day !== lastDay) {
        followupHistory.append(create("h4", "", dateFormat.format(new Date(entry.created_at))));
        lastDay = day;
      }
      const article = create("article", "clinic-record-section");
      const time = create("time", "", hourFormat.format(new Date(entry.created_at)));
      time.dateTime = entry.created_at;
      const body = create("p", "", entry.text);
      body.style.whiteSpace = "pre-wrap";
      body.style.overflowWrap = "anywhere";
      article.append(time, body);
      followupHistory.append(article);
    }
  }
  function anamnesisNarrative(patient) {
    const profile = clinicalProfile(patient);
    if (typeof profile.anamnesis_free_text === "string") return profile.anamnesis_free_text;
    const items = anamnesisLegacyFields.map(field => [field.label, profile[field.key]]);
    items.push(["Medicación registrada", patient?.medication_notes]);
    return items.filter(([,value]) => String(value ?? "").trim())
      .map(([label,value]) => label + ":\n" + String(value)).join("\n\n");
  }
  const clinicalProfileFields = Object.fromEntries(clinicalProfileSchema.map((field) => [field.key, $(`#${field.id}`)]));
  function treatmentNarrative(patient) {
    const profile = clinicalProfile(patient);
    if (typeof profile.treatment_free_text === "string") return profile.treatment_free_text;
    return treatmentLegacyFields.filter(field => field.key !== "therapeutic_goals" && String(profile[field.key] ?? "").trim())
      .map(field => field.label + ":\n" + String(profile[field.key])).join("\n\n");
  }
  // Shared, read-only list of clinical headings for historical and print views.
  // No patient data is exposed here and no stored content is transformed.
  window.ClinicClinicalProfileSchema = Object.freeze(
    [...clinicalProfileSchema, ...assessmentNarratives.map(({key,label}) => ({key,label,group:"Evaluación y diagnóstico"})), {key:"anamnesis_free_text",label:"Anamnesis libre",group:"Historia y antecedentes"},{key:"treatment_free_text",label:"Tratamiento (texto libre)",group:"Tratamiento y evolución"}].map(({ key, label, group }) => Object.freeze({ key, label, group }))
  );

  let session = null;
  let appointments = [];
  let patients = [];
  let externalVisits = [];
  let externalAttendance = [];
  let clinicalSessions = [];
  let clinicalGoals = [];
  let exerciseTemplates = [];
  let pendingAiMaterial = null;
  let exerciseAssignments = [];
  let exerciseResponseEvents = [];
  let clinicalReports = [];
  let clinicalDocuments = [];
  let clinicalDocumentEmailNotices = [];
  let scaleMeasurements = [];
  let speechRecognition = null;
  let isDictating = false;
  let currentPatient = null;
  let currentAppointment = null;
  let patientPageReturnScroll = 0;
  let patientFormBaseline = "";
  let sessionFormBaseline = "";
  let sessionSaveTimer = null;
  let sessionSaveActive = false;
  let sessionSavePending = false;

  const dateLong = new Intl.DateTimeFormat("es-ES", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: ZONE });
  const dateShort = new Intl.DateTimeFormat("es-ES", { day: "numeric", month: "short", year: "numeric", timeZone: ZONE });
  const timeFormat = new Intl.DateTimeFormat("es-ES", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: ZONE });

  function getSession() {
    try { return JSON.parse(sessionStorage.getItem(SESSION_KEY) || "null"); } catch { return null; }
  }
  function saveSession(value) {
    session = value;
    if (value) sessionStorage.setItem(SESSION_KEY, JSON.stringify(value));
    else sessionStorage.removeItem(SESSION_KEY);
  }
  function authHeaders(extra = {}) {
    return { apikey: KEY, Authorization: `Bearer ${session.access_token}`, "Content-Type": "application/json", ...extra };
  }
  async function fetchCurrentUser() {
    if (!session?.access_token) return null;
    const response = await fetch(`${AUTH_URL}/user`, { headers: { apikey: KEY, Authorization: `Bearer ${session.access_token}` }, cache: "no-store" });
    if (!response.ok) return null;
    const user = await response.json();
    if (user?.id !== ALLOWED_USER_ID) return null;
    const gate=await fetch(SUPABASE_URL+"/rest/v1/rpc/admin_mobile_gate",{
      method:"POST",cache:"no-store",
      headers:{apikey:KEY,Authorization:"Bearer "+session.access_token,"Content-Type":"application/json"},
      body:"{}",
    }).catch(()=>null);
    if(!gate?.ok)return null;
    return await gate.json()===true?user:null;
  }
  async function signIn(email, password) {
    const response = await fetch(`${AUTH_URL}/token?grant_type=password`, {
      method: "POST", headers: { apikey: KEY, "Content-Type": "application/json" }, body: JSON.stringify({ email, password }),
    });
    const body = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(body.error_description || body.msg || "No se ha podido iniciar sesión.");
    if (body.user?.id !== ALLOWED_USER_ID) throw new Error("Esta cuenta no tiene acceso al área clínica.");
    saveSession(body);
  }
  function showLogin() { window.location.replace("/admin/clinica/acceso/?next=%2Fadmin%2F"); }
  function showApp() { if (els.app) els.app.hidden = false; }

  function sessionFormSnapshot() {
    if (!els.sessionForm) return "";
    return JSON.stringify([...els.sessionForm.querySelectorAll("input,textarea,select")]
      .filter(input => !["button","submit","reset","hidden"].includes(input.type || ""))
      .map(input => [input.id || input.name || "",input.type === "checkbox" || input.type === "radio" ? input.checked : input.value]));
  }
  function markSessionSaved() {
    sessionFormBaseline = sessionFormSnapshot();
    const el = document.querySelector("#clinic-session-autosave-state");
    if (el) el.textContent = els.sessionId.value ? "Borrador de sesión guardado" : "Sesión nueva · sin guardar";
  }
  function scheduleSessionAutoSave() {
    if (!els.sessionDialog.open || els.saveDraft.disabled || !els.sessionPatientId.value) return;
    const state = document.querySelector("#clinic-session-autosave-state");
    window.clearTimeout(sessionSaveTimer);
    if (sessionFormSnapshot() === sessionFormBaseline) {
      if (state) state.textContent = "Sin cambios pendientes";
      return;
    }
    if (state) state.textContent = "Cambios pendientes · guardado automático en 5 segundos";
    sessionSaveTimer = window.setTimeout(() => persistClinicalSession("draft", { auto: true }).catch(err => {
      if (state) state.textContent = "No se ha podido guardar: " + err.message;
    }), 5000);
  }
  function closeSessionEditor() {
    if (!els.sessionDialog.open) return true;
    if (sessionSaveActive) { els.sessionMessage.textContent = "Se está guardando el borrador. Espera a que finalice."; return false; }
    if (sessionFormBaseline && sessionFormSnapshot() !== sessionFormBaseline && !window.confirm("Hay notas de esta sesión sin guardar. ¿Quieres cerrarla y descartarlas?")) return false;
    window.clearTimeout(sessionSaveTimer);
    if (isDictating) speechRecognition?.stop();
    els.sessionDialog.close();
    return true;
  }
  function patientFormSnapshot() {
    if (!els.patientForm) return "";
    return JSON.stringify([...els.patientForm.querySelectorAll("input, textarea, select")]
      .filter((node) => !["button","submit","reset","file"].includes(String(node.type || "").toLowerCase()) && !node.closest("#clinic-consent-grid,.clinic-goals-manager,.clinic-task-box,.clinic-scale-trends,.neuro-followup"))
      .map((node) => ({
        id: node.id || "",
        value: node.type === "checkbox" || node.type === "radio" ? Boolean(node.checked) : String(node.value || "")
      })));
  }

  function showPatientPage() {
    patientPageReturnScroll = window.scrollY || 0;
    if (els.app) els.app.hidden = true;
    if (els.patientDialog) els.patientDialog.hidden = false;
    document.body.classList.add("clinic-patient-page-open");
    window.scrollTo({ top: 0, behavior: "auto" });
    window.setTimeout(() => { patientFormBaseline = patientFormSnapshot(); updatePatientSaveState(); }, 0);
  }

  function closePatientPage({ force = false } = {}) {
    if (!els.patientDialog || els.patientDialog.hidden) return true;
    if (patientSaveInProgress) return false;
    if (els.reportDialog?.open && !closeReportEditor({ force })) return false;
    const changed = patientFormBaseline && patientFormSnapshot() !== patientFormBaseline;
    if (!force && changed) {
      const leave = window.confirm("Hay cambios sin guardar en esta ficha. ¿Quieres volver a pacientes y descartarlos?");
      if (!leave) return false;
    }
    els.patientDialog.hidden = true;
    if (els.app) els.app.hidden = false;
    document.body.classList.remove("clinic-patient-page-open");
    patientFormBaseline = "";
    window.setTimeout(() => window.scrollTo({ top: patientPageReturnScroll, behavior: "auto" }), 0);
    return true;
  }

  function updatePatientSaveState() {
    const badge = document.querySelector("#clinic-patient-save-state");
    if (!badge || !els.patientDialog || els.patientDialog.hidden) return;
    badge.textContent = patientFormBaseline && patientFormSnapshot() !== patientFormBaseline ? "Cambios en ficha sin guardar" : "Ficha guardada";
  }
  function setMessage(text) { els.status.textContent = text || ""; }
  function create(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }
  function localDateKey(value) {
    const parts = new Intl.DateTimeFormat("en-CA", { year: "numeric", month: "2-digit", day: "2-digit", timeZone: ZONE }).formatToParts(new Date(value));
    const data = Object.fromEntries(parts.map((part) => [part.type, part.value]));
    return `${data.year}-${data.month}-${data.day}`;
  }
  function todayKey() { return localDateKey(new Date()); }
  function statusLabel(status) {
    return ({ confirmed: "Confirmada", pending: "Pendiente", cancelled: "Cancelada", canceled: "Cancelada", completed: "Realizada", no_show: "No presentado", rescheduled: "Reprogramada" })[status] || status;
  }
  function statusClass(status) {
    if (["cancelled", "canceled", "no_show"].includes(status)) return "cancelled";
    if (status === "completed") return "completed";
    if (status === "pending") return "pending";
    return "";
  }
  async function rest(path, options = {}) {
    const response = await fetch(`${REST_URL}/${path}`, {
      cache: "no-store",
      ...options,
      headers: authHeaders(options.headers || {}),
    });
    if (response.status === 401) {
      saveSession(null); showLogin(); throw new Error("La sesión ha caducado. Vuelve a entrar.");
    }
    const body = response.status === 204 ? null : await response.json().catch(() => null);
    if (!response.ok) throw new Error(body?.message || body?.hint || "No se ha podido guardar la información.");
    return body;
  }

  function patientAppointments(patientId) {
    return appointments.filter((appointment) => appointment.clinical_patient_id === patientId);
  }
  function patientSessions(patientId) {
    return clinicalSessions
      .filter((item) => item.patient_id === patientId)
      .sort((a, b) => new Date(b.session_date) - new Date(a.session_date));
  }
  function patientExternalVisits(patientId) {
    return externalVisits
      .filter((item) => item.patient_id === patientId)
      .sort((a, b) => `${b.visit_date || "0000-00-00"}T${b.visit_time}`.localeCompare(`${a.visit_date || "0000-00-00"}T${a.visit_time}`));
  }
  function patientAttendance(patientId) {
    return externalAttendance.filter((item) => item.patient_id === patientId)
      .sort((a, b) => (b.visit_date + "T" + b.visit_time).localeCompare(a.visit_date + "T" + a.visit_time));
  }
  function attendanceLabel(status) {
    return ({ pending: "Pendiente de confirmar", completed: "Sesión realizada",
      no_show: "No se presenta", cancelled: "Cancelada" })[status] || "Pendiente de confirmar";
  }
  function externalCenterLabel(center) {
    return center === "arenys_2" ? "Arenys 2" : "Arenys 1";
  }
  function externalVisitWhen(item) {
    const date = item.visit_date
      ? dateShort.format(new Date(`${item.visit_date}T12:00:00Z`))
      : "Fecha no indicada";
    return `${date} · ${(item.visit_time || "").slice(0, 5)}`;
  }
  function patientById(id) { return patients.find((patient) => patient.id === id); }
  function patientGoals(patientId) {
    return clinicalGoals.filter((goal) => goal.patient_id === patientId && ["active", "review"].includes(goal.status));
  }
  function patientExercises(patientId) {
    return exerciseAssignments.filter((item) => item.patient_id === patientId).sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  }
  function patientHasClinicalActivity(patient) {
    if (!patient) return false;
    const profile = patient.clinical_profile && typeof patient.clinical_profile === "object" ? patient.clinical_profile : {};
    const profileHasContent = Object.values(profile).some((value) => {
      if (typeof value === "string") return value.trim().length > 0;
      if (Array.isArray(value)) return value.length > 0;
      if (value && typeof value === "object") return Object.keys(value).length > 0;
      return Boolean(value);
    });
    return Boolean(
      patientSessions(patient.id).length ||
      patientExternalVisits(patient.id).length ||
      clinicalGoals.some((item) => item.patient_id === patient.id) ||
      exerciseAssignments.some((item) => item.patient_id === patient.id) ||
      clinicalReports.some((item) => item.patient_id === patient.id) ||
      clinicalDocuments.some((item) => item.patient_id === patient.id) ||
      scaleMeasurements.some((item) => item.patient_id === patient.id) ||
      String(patient.clinical_summary || "").trim() ||
      String(patient.next_session_focus || "").trim() ||
      String(patient.medication_notes || "").trim() ||
      profileHasContent
    );
  }

  function updatePatientRecordActions(patient) {
    const feedback = document.getElementById("clinic-portal-access-feedback");
    if (feedback && feedback.dataset.patientId !== String(patient?.id || "")) { feedback.textContent = ""; feedback.dataset.patientId = String(patient?.id || ""); }
    if (els.portalAccessStatus && els.portalAccessToggle) {
      const archived = patient?.status === "archived";
      const enabled = patient?.portal_access_enabled !== false;
      const state = archived ? "archived" : enabled ? "active" : "disabled";
      els.portalAccessStatus.dataset.state = state;
      els.portalAccessStatus.textContent = archived
        ? "Sin acceso · ficha archivada"
        : enabled ? "Acceso activo" : "Acceso desactivado";
      els.portalAccessToggle.textContent = enabled ? "Desactivar acceso" : "Reactivar acceso";
      els.portalAccessToggle.disabled = !patient || archived;
      if (els.portalAccessNote) {
        let lastChanged = "";
        if (patient?.portal_access_changed_at) {
          const date = new Date(patient.portal_access_changed_at);
          if (!Number.isNaN(date.getTime())) lastChanged = " Último cambio: " +
            date.toLocaleString("es-ES", { dateStyle: "short", timeStyle: "short" }) + ".";
        }
        els.portalAccessNote.textContent = archived
          ? "Restaura primero la ficha si necesitas permitirle el acceso." + lastChanged
          : enabled
            ? "Puedes desactivarlo al finalizar la terapia. Se conservará todo el historial." + lastChanged
            : "Sesiones y códigos revocados. No puede volver a entrar hasta que lo reactives." + lastChanged;
      }
    }
    if (els.archivePatient) {
      const archived = patient?.status === "archived";
      els.archivePatient.textContent = archived ? "Restaurar ficha" : "Archivar ficha";
      els.archivePatient.title = archived
        ? "Volver a mostrar esta ficha entre los pacientes activos."
        : "Ocultar la ficha de la lista activa conservando su historial.";
    }
    if (els.deletePatient) {
      const canDelete = Boolean(patient) && !patientHasClinicalActivity(patient);
      els.deletePatient.disabled = false;
      els.deletePatient.textContent = "Eliminar paciente";
      els.deletePatient.title = canDelete
        ? "Eliminar definitivamente una ficha creada por error y sin contenido clínico."
        : "Esta ficha contiene actividad clínica. Al pulsar se explicará por qué debe archivarse en lugar de eliminarse.";
      if (els.deletePatientNote) {
        els.deletePatientNote.textContent = canDelete
          ? "Esta ficha no contiene actividad clínica registrada y puede eliminarse si fue creada por error."
          : "Esta ficha contiene actividad clínica. Por seguridad, no se elimina desde aquí: puedes archivarla y conservar el historial.";
      }
    }
  }

  function prescriptionSuggestions(patientId) {
    const latest = patientSessions(patientId)[0];
    const patient = patientById(patientId);
    const markerSet = new Set(latest?.process_markers || []);
    const profileText = [
      patient?.clinical_summary,
      patient?.next_session_focus,
      patient?.medication_notes,
      ...Object.values(patient?.clinical_profile || {}).filter((value) => typeof value === "string"),
    ].filter(Boolean).join(" ").toLocaleLowerCase("es");

    const assignments = patientExercises(patientId);
    const templateById = new Map(exerciseTemplates.map((template) => [template.id, template]));
    const processHistory = new Map();

    assignments.forEach((assignment) => {
      const template = templateById.get(assignment.template_id);
      if (!template) return;
      (template.process_tags || []).forEach((tag) => {
        const current = processHistory.get(tag) || { total: 0, reviewed: 0 };
        current.total += 1;
        if (["reviewed", "closed"].includes(assignment.status)) current.reviewed += 1;
        processHistory.set(tag, current);
      });
    });

    return exerciseTemplates
      .map((template) => {
        const tags = template.process_tags || [];
        const matches = tags.filter((tag) => markerSet.has(tag) || profileText.includes(String(tag).toLocaleLowerCase("es")));
        if (!matches.length) return null;

        const priorSame = assignments.filter((item) => item.template_id === template.id);
        const alreadyActive = priorSame.some((item) => ["prepared", "assigned", "sent"].includes(item.status));
        if (alreadyActive) return null;

        const history = matches.reduce((sum, tag) => {
          const item = processHistory.get(tag);
          return sum + (item?.total || 0);
        }, 0);
        const reviewed = matches.reduce((sum, tag) => sum + (processHistory.get(tag)?.reviewed || 0), 0);

        let score = matches.length * 100;
        const reasons = ["Encaja con " + matches.join(", ")];

        if (history === 0 && template.material_type === "psychoeducation") {
          score += 48;
          reasons.push("proceso sin material previo: conviene orientar antes de pedir práctica");
        }
        if (history === 0 && ["assessment", "skills"].includes(template.phase)) {
          score += 32;
          reasons.push("fase inicial");
        }
        if (history > 0 && ["skills", "practice", "exposure"].includes(template.phase)) {
          score += 38;
          reasons.push("ya existe trabajo previo: prioriza práctica");
        }
        if (reviewed >= 2 && template.phase === "consolidation") {
          score += 30;
          reasons.push("hay material revisado: encaja como consolidación");
        }
        if (reviewed >= 3 && template.phase === "relapse_prevention") {
          score += 28;
          reasons.push("fase compatible con mantenimiento");
        }
        if (priorSame.some((item) => ["reviewed", "closed"].includes(item.status))) {
          score -= 45;
          reasons.push("ya se trabajó anteriormente");
        }
        if (template.burden === "low") score += 5;
        score += Math.max(0, 24 - Math.min(24, Number(template.sequence_rank || 50) / 5));

        return { template, matches, score, reasons, history, reviewed };
      })
      .filter(Boolean)
      .sort((a, b) => b.score - a.score || Number(a.template.sequence_rank || 50) - Number(b.template.sequence_rank || 50))
      .slice(0, 4);
  }
  function populateMaterialProcessOptions(selected = "") {
    if (!els.materialProcess) return;
    const values = [...new Set(exerciseTemplates.flatMap((template) => template.process_tags || []))]
      .filter(Boolean)
      .sort((a, b) => a.localeCompare(b, "es"));
    els.materialProcess.replaceChildren();
    const placeholder = document.createElement("option");
    placeholder.value = "";
    placeholder.textContent = "Seleccionar categoría…";
    els.materialProcess.append(placeholder);
    values.forEach((value) => {
      const option = document.createElement("option");
      option.value = value;
      option.textContent = value;
      els.materialProcess.append(option);
    });
    els.materialProcess.value = selected || "";
  }

  function normalizeMaterialSearch(value) {
    return String(value || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLocaleLowerCase("es")
      .trim();
  }

  function populateExerciseLibrary(selectedId = "", query = "") {
    if (!els.exerciseLibrary) return;
    els.exerciseLibrary.replaceChildren();
    const placeholder = document.createElement("option");
    placeholder.value = "";
    placeholder.textContent = "Seleccionar material…";
    els.exerciseLibrary.append(placeholder);

    const needle = normalizeMaterialSearch(query);
    const filtered = exerciseTemplates.filter((template) => {
      if (!needle) return true;
      const typeLabel = template.material_type === "psychoeducation" ? "psicoeducacion" : "ejercicio";
      const haystack = normalizeMaterialSearch([
        template.title,
        template.summary,
        ...(template.process_tags || []),
        typeLabel
      ].filter(Boolean).join(" "));
      return haystack.includes(needle);
    });

    const grouped = new Map();
    filtered.forEach((template) => {
      const process = (template.process_tags || [])[0] || "Otros";
      const typeLabel = template.material_type === "psychoeducation" ? "Psicoeducación" : "Ejercicios";
      const key = typeLabel + " · " + process;
      if (!grouped.has(key)) grouped.set(key, []);
      grouped.get(key).push(template);
    });

    [...grouped.keys()].sort((a, b) => a.localeCompare(b, "es")).forEach((label) => {
      const group = document.createElement("optgroup");
      group.label = label;
      grouped.get(label)
        .sort((a, b) => Number(a.sequence_rank || 50) - Number(b.sequence_rank || 50) || a.title.localeCompare(b.title, "es"))
        .forEach((template) => {
          const option = document.createElement("option");
          option.value = template.id;
          option.textContent = template.title;
          group.append(option);
        });
      els.exerciseLibrary.append(group);
    });

    if (els.materialNotFound) els.materialNotFound.hidden = !needle || filtered.length > 0;
    els.exerciseLibrary.value = selectedId || "";
  }

  function materialPatientDefaults(materialType = "exercise", summary = "", instructions = "", durationMinutes = null) {
    const psycho = materialType === "psychoeducation";
    const focus = String(summary || "").trim();
    const duration = Number(durationMinutes);
    return {
      version: 1,
      material_type: psycho ? "psychoeducation" : "exercise",
      duration_minutes: Number.isFinite(duration) && duration > 0 ? Math.round(duration) : psycho ? 10 : null,
      frequency: psycho
        ? "Revísalo una vez esta semana y vuelve a él si te resulta útil."
        : "Practícalo según lo acordado en sesión. Si no concretamos frecuencia, prueba una vez y anota qué observas.",
      introduction: psycho
        ? "Este material resume una idea trabajada en sesión para que puedas revisarla con calma y volver a ella cuando lo necesites."
        : "Este material forma parte del trabajo acordado en sesión. Úsalo como una guía breve entre sesiones y adáptalo a tu ritmo.",
      why: psycho
        ? `Entender este proceso puede ayudarte a reconocer mejor qué está ocurriendo y disponer de un mapa más claro antes de decidir qué practicar.${focus ? " El foco de este material es: " + focus + "." : ""}`
        : `Este ejercicio permite practicar fuera de sesión una habilidad concreta y observar cómo funciona en situaciones reales.${focus ? " El foco es: " + focus + "." : ""} No buscamos hacerlo perfecto ni eliminar el malestar de inmediato, sino obtener información útil y ampliar recursos.`,
      objective: focus,
      instructions: instructions || "",
      example: "",
      record_prompt: psycho ? "" : "Después de probarlo, anota brevemente en qué situación lo utilizaste, qué hiciste y qué observaste. No hace falta escribir mucho.",
      safety_note: "",
      remember: psycho
        ? "No necesitas memorizarlo ni estar de acuerdo con todo a la primera. Quédate con las ideas que te ayuden a entender mejor lo que ocurre."
        : "No se trata de hacerlo perfecto. Si algo no encaja, resulta demasiado difícil o genera dudas, déjalo anotado para revisarlo en sesión.",
      session_questions: psycho
        ? ["¿Qué idea te ha resultado más útil o relevante?", "¿Hay algo que no encaje con tu experiencia o quieras revisar?"]
        : ["¿Qué te resultó más fácil o más difícil?", "¿Qué observaste al probarlo?", "¿Qué ajustarías para que te resulte más útil?"]
    };
  }


  const interactiveTypes = [
    ["short_text", "Texto corto"], ["long_text", "Texto extenso"],
    ["scale_0_10", "Escala 0–10"], ["date", "Fecha"],
    ["yes_no", "Sí / No / No aplica"], ["choice", "Elegir una opción"],
  ];
  let interactiveFormFields = [];
  let formSourceDocumentId = null;
  let editingAssignmentId = null;
  let formSourceDocumentName = "";

  function normalizedInteractiveFields(value) {
    if (!Array.isArray(value)) return [];
    const used = new Set();
    return value.slice(0, 30).map(raw => {
      if (!raw || typeof raw !== "object") return null;
      const id = /^[A-Za-z0-9_-]{1,50}$/.test(String(raw.id || "")) ? String(raw.id)
        : "f_" + crypto.randomUUID().replaceAll("-", "").slice(0, 12);
      const type = interactiveTypes.some(item => item[0] === raw.type) ? raw.type : "long_text";
      const label = String(raw.label || "").slice(0, 200);
      if (!label.trim() || used.has(id)) return null;
      used.add(id);
      return { id, label, type, help: String(raw.help || "").slice(0, 500),
        options: Array.isArray(raw.options) ? raw.options.filter(option => typeof option === "string").map(option => option.slice(0, 100)).slice(0, 12) : [] };
    }).filter(Boolean);
  }

  // Any change after the clinician's signoff requires checking the PDF again.
  function invalidatePdfFormReview() {
    if (!formSourceDocumentId) return;
    const checkbox = document.getElementById("clinic-form-source-reviewed");
    if (!checkbox?.checked) return;
    checkbox.checked = false;
    els.exerciseMessage.textContent = "Has modificado el borrador. Vuelve a cotejar los ejercicios con el PDF antes de publicarlo.";
  }

  function renderInteractiveFields() {
    if (!els.interactiveFormList) return;
    els.interactiveFormList.replaceChildren();
    interactiveFormFields.forEach((field, index) => {
      const card = document.createElement("div");
      card.className = "clinic-interactive-field";
      const heading = document.createElement("div");
      heading.className = "clinic-interactive-field-head";
      const title = document.createElement("strong");
      title.textContent = "Pregunta " + (index + 1);
      const remove = document.createElement("button");
      remove.type = "button";
      remove.className = "clinic-text";
      remove.textContent = "Eliminar";
      remove.addEventListener("click", () => {
        interactiveFormFields.splice(interactiveFormFields.indexOf(field), 1);
        invalidatePdfFormReview();
        renderInteractiveFields();
      });
      heading.append(title, remove);
      card.append(heading);

      const caption = document.createElement("label");
      caption.textContent = "Pregunta / indicación";
      const question = document.createElement("textarea");
      question.rows = 2;
      question.maxLength = 200;
      question.value = field.label;
      question.placeholder = "Ej. ¿Qué ocurrió antes de iniciar la tarea?";
      question.addEventListener("input", () => { field.label = question.value.slice(0, 200); });
      caption.append(question);
      card.append(caption);

      const kind = document.createElement("label");
      kind.textContent = "Tipo de respuesta";
      const select = document.createElement("select");
      for (const [value, text] of interactiveTypes) {
        const option = document.createElement("option");
        option.value = value;
        option.textContent = text;
        select.append(option);
      }
      select.value = field.type;
      kind.append(select);
      card.append(kind);

      const optionsLabel = document.createElement("label");
      optionsLabel.textContent = "Opciones de respuesta (una por línea)";
      const options = document.createElement("textarea");
      options.rows = 3;
      options.value = field.options.join("\n");
      options.addEventListener("input", () => {
        field.options = options.value.split(/\r?\n/).map(x => x.trim().slice(0, 100)).filter(Boolean).slice(0, 12);
      });
      optionsLabel.append(options);
      card.append(optionsLabel);
      optionsLabel.hidden = field.type !== "choice";
      select.addEventListener("change", () => {
        field.type = select.value;
        optionsLabel.hidden = field.type !== "choice";
      });

      const hint = document.createElement("label");
      hint.textContent = "Ayuda para el paciente (opcional)";
      const help = document.createElement("textarea");
      help.rows = 2;
      help.maxLength = 500;
      help.value = field.help;
      help.addEventListener("input", () => { field.help = help.value.slice(0, 500); });
      hint.append(help);
      card.append(hint);
      els.interactiveFormList.append(card);
    });
  }

  function normalizedPatientDocument(template = null) {
    const type = template?.material_type === "psychoeducation" ? "psychoeducation" : "exercise";
    const defaults = materialPatientDefaults(type, template?.summary || "", template?.instructions || "", template?.duration_minutes);
    const raw = template?.patient_document && typeof template.patient_document === "object" && !Array.isArray(template.patient_document)
      ? template.patient_document
      : {};
    return {
      ...defaults,
      ...raw,
      version: 1,
      material_type: type,
      duration_minutes: Number(raw.duration_minutes || template?.duration_minutes || defaults.duration_minutes) || null,
      frequency: raw.frequency || defaults.frequency,
      safety_note: raw.safety_note || "",
      instructions: raw.instructions || template?.instructions || defaults.instructions,
      session_questions: Array.isArray(raw.session_questions) ? raw.session_questions.filter(Boolean) : defaults.session_questions
    };
  }

  function patientDocumentQuality(document) {
    const doc = document || {};
    const missing = [];
    if (!String(doc.introduction || "").trim()) missing.push("introducción");
    if (!String(doc.why || "").trim()) missing.push("explicación");
    if (!String(doc.objective || "").trim()) missing.push("objetivo");
    if (!String(doc.instructions || "").trim()) missing.push("instrucciones");
    if (!String(doc.example || "").trim()) missing.push("ejemplo");
    if (!String(doc.frequency || "").trim()) missing.push("frecuencia");
    if (!Number(doc.duration_minutes || 0)) missing.push("tiempo");
    if (!String(doc.remember || "").trim()) missing.push("cierre");
    if (doc.material_type !== "psychoeducation" && !String(doc.record_prompt || "").trim()) missing.push("registro");
    if (!Array.isArray(doc.session_questions) || !doc.session_questions.filter(Boolean).length) missing.push("preguntas para sesión");
    return { complete: missing.length === 0, missing };
  }

  function renderPatientDocumentQuality(document = null) {
    if (!els.materialQuality || !els.materialQualityLabel || !els.materialQualityNote) return;
    const doc = document || patientDocumentFromForm(els.materialType?.value || "exercise");
    const quality = patientDocumentQuality(doc);
    els.materialQuality.classList.toggle("is-complete", quality.complete);
    els.materialQualityLabel.textContent = quality.complete ? "Ficha completa" : "Ficha básica";
    els.materialQualityNote.textContent = quality.complete
      ? "Contenido completado. Revisa su adecuación y la vista del paciente antes de enviarlo."
      : `Recomendable completar antes de enviar · falta ${quality.missing.slice(0, 4).join(", ")}${quality.missing.length > 4 ? "…" : ""}.`;
    if (els.materialAiEnrich) els.materialAiEnrich.textContent = quality.complete ? "Mejorar ficha con IA" : "Completar ficha con IA";
  }

  function fillPatientDocument(patientDoc) {
    // Never shadow the browser document: this function updates DOM review controls.
    const doc = patientDoc || materialPatientDefaults(els.materialType?.value || "exercise");
    els.exerciseIntroduction.value = doc.introduction || "";
    els.exerciseWhy.value = doc.why || "";
    els.exerciseDuration.value = doc.duration_minutes || "";
    els.exerciseFrequency.value = doc.frequency || "";
    els.exerciseObjective.value = doc.objective || "";
    els.exerciseExample.value = doc.example || "";
    els.exerciseRecord.value = doc.record_prompt || "";
    els.exerciseSafety.value = doc.safety_note || "";
    els.exerciseRemember.value = doc.remember || "";
    els.exerciseSessionQuestions.value = Array.isArray(doc.session_questions) ? doc.session_questions.join("\n") : "";
    interactiveFormFields = normalizedInteractiveFields(doc.form_fields);
    formSourceDocumentId = /^[0-9a-f-]{36}$/i.test(String(doc.source_document_id || "")) ? String(doc.source_document_id) : null;
    formSourceDocumentName = String(doc.source_document_name || "").slice(0, 160);
    const reviewBox = document.getElementById("clinic-form-source-reviewed");
    if (reviewBox) reviewBox.checked = !!(formSourceDocumentId && doc.conversion_reviewed_at);
    renderInteractiveFields();
    renderInteractiveDocumentLink();
    window.ClinicNeuroMaterials?.hydrate(doc);
    renderPatientDocumentQuality(doc);
  }

  function patientDocumentFromForm(materialType = "exercise") {
    return {
      version: 1,
      material_type: materialType === "psychoeducation" ? "psychoeducation" : "exercise",
      duration_minutes: Number.isFinite(Number(els.exerciseDuration.value)) && Number(els.exerciseDuration.value) > 0
        ? Math.min(180, Math.round(Number(els.exerciseDuration.value)))
        : null,
      frequency: els.exerciseFrequency.value.trim(),
      introduction: els.exerciseIntroduction.value.trim(),
      why: els.exerciseWhy.value.trim(),
      objective: els.exerciseObjective.value.trim(),
      instructions: els.exerciseContent.value.trim(),
      example: els.exerciseExample.value.trim(),
      record_prompt: els.exerciseRecord.value.trim(),
      safety_note: els.exerciseSafety.value.trim(),
      remember: els.exerciseRemember.value.trim(),
      session_questions: els.exerciseSessionQuestions.value.split(/\r?\n/).map((item) => item.trim()).filter(Boolean).slice(0, 6),
      form_fields: normalizedInteractiveFields(interactiveFormFields),
      source_document_id: formSourceDocumentId,
      ...(formSourceDocumentId ? { conversion_review_required: true,
        conversion_reviewed_at: document.getElementById("clinic-form-source-reviewed")?.checked ? new Date().toISOString() : null } : {}),
      ...(window.ClinicNeuroMaterials?.read?.() || { clinical_area: "psychology", visual_blocks: [] })
    };
  }


  // Clinical documents stay in their original private bucket. Only the document's
  // identifier is linked to the new patient-specific response form.
  function renderInteractiveDocumentLink() {
    const note = document.getElementById("clinic-form-source-document");
    const preview = document.getElementById("clinic-form-source-open");
    const reviewWrapper = document.getElementById("clinic-form-source-reviewed-wrapper");
    if (reviewWrapper) reviewWrapper.hidden = !formSourceDocumentId;
    const publishButton = document.getElementById("clinic-publish-form");
    if (publishButton) publishButton.hidden = !formSourceDocumentId;
    if (!note || !preview) return;
    const linked = formSourceDocumentId && clinicalDocuments.find(item =>
      item.id === formSourceDocumentId && item.patient_id === currentPatient?.id);
    note.textContent = linked
      ? "PDF original vinculado: " + linked.file_name + ". Se mantiene disponible en los documentos del paciente."
      : "No hay un documento de origen vinculado. Puedes crear un ejercicio digital independiente.";
    preview.hidden = !linked;
    preview.disabled = !linked;
    preview.onclick = linked ? async () => {
      try {
        const response = await fetch(SUPABASE_URL + "/storage/v1/object/authenticated/clinical-documents/" +
          linked.file_path.split("/").map(encodeURIComponent).join("/"), { headers: authHeaders(), cache: "no-store" });
        if (!response.ok) throw new Error("No se ha podido abrir el PDF.");
        const blob = await response.blob();
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url; a.target = "_blank"; a.rel = "noopener noreferrer";
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 60000);
      } catch (error) { els.exerciseMessage.textContent = error.message || "No se pudo abrir el documento."; }
    } : null;
  }

  function focusPdfFormFields() {
    const section = document.getElementById("clinic-interactive-form");
    if (!section) return;
    section.open = true;
    // The generic material editor is long. Jump to the actual PDF questions on
    // small screens so the button's action is immediately visible.
    requestAnimationFrame(() => {
      if (els.exerciseDialog?.open) section.scrollIntoView({ block: "start", behavior: "auto" });
    });
  }

  function convertPatientPdfToInteractiveForm(doc) {
    if (!currentPatient || doc.patient_id !== currentPatient.id ||
        doc.mime_type !== "application/pdf" || !/^[0-9a-f-]{36}$/i.test(String(doc.id))) return;
    // Reuse the draft for this source: repeated clicks must not create duplicates.
    const existing = exerciseAssignments.find(item => item.patient_id === currentPatient.id &&
      item.patient_document?.source_document_id === doc.id && !item.revoked_at);
    if (existing?.status === "prepared" && existing.email_status !== "sent") {
      openPreparedExercise(existing);
      focusPdfFormFields();
      els.exerciseMessage.textContent = "Ya había un borrador vinculado a este PDF. Puedes continuar editándolo y cotejar las preguntas antes de publicarlo.";
      return;
    }
    if (existing && ["sent", "assigned", "reviewed"].includes(existing.status)) {
      els.patientMessage.textContent = "Ya existe un formulario publicado para este PDF. Puedes verlo o revocarlo en los materiales del paciente.";
      return;
    }
    // Never convert automatically: every exercise in the original PDF has to be
    // transcribed or approved by the treating clinician before it is assigned.
    openExercise();
    formSourceDocumentId = doc.id;
    const reviewBox = document.getElementById("clinic-form-source-reviewed");
    if (reviewBox) reviewBox.checked = false;
    formSourceDocumentName = String(doc.file_name || doc.title || "").slice(0, 160);
    els.exerciseTitle.value = String(doc.title || "Ejercicios por objetivo").slice(0, 160);
    els.exerciseIntroduction.value = "Este formulario acompaña al documento original compartido en tu espacio privado.";
    els.exerciseWhy.value = "Anota aquí tus respuestas a las actividades de este objetivo para revisarlas juntos en consulta.";
    els.exerciseContent.value = "Abre el PDF original vinculado a este objetivo y sigue sus indicaciones. Responde en los campos digitales que se hayan preparado para cada actividad. Puedes guardar un borrador sin compartirlo.";
    els.exerciseObjective.value = String(doc.title || "").slice(0, 160);
    els.exerciseRecord.value = "Observaciones o dudas adicionales sobre las actividades.";
    els.exerciseRemember.value = "No es necesario realizar todo de una vez. Puedes guardar respuestas y continuar más adelante.";
    els.exerciseFrequency.value = "Según lo acordado en sesión.";
    els.exerciseDuration.value = "15";
    els.exerciseExample.value = "Completa primero la actividad del PDF original y registra tu respuesta en el campo correspondiente.";
    els.exerciseSessionQuestions.value = "¿Qué parte te resultó más útil o difícil?";
    interactiveFormFields = []; // Never invent questions from a document not yet reviewed.
    renderInteractiveFields();
    renderInteractiveDocumentLink();
    focusPdfFormFields();
    els.exerciseMessage.textContent = "Documento rellenable preparado. En Mi espacio se verá el PDF íntegro junto a un espacio para contestar. Puedes añadir campos estructurados para ejercicios concretos, pero no necesitas transcribir el documento. Revisa el PDF y confirma el cotejo antes de publicar.";
  }

  function applyExerciseTemplate(template) {
    if (!template) {
      els.exerciseTemplateId.value = "";
      els.exerciseTitle.value = "";
      els.exerciseContent.value = "";
      fillPatientDocument(materialPatientDefaults(els.materialType?.value || "exercise"));
      if (els.addMaterialLibrary) els.addMaterialLibrary.textContent = "Añadir a la biblioteca";
      return;
    }
    els.exerciseTemplateId.value = template.id || "";
    els.exerciseTitle.value = template.title || "";
    const patientDocument = normalizedPatientDocument(template);
    els.exerciseContent.value = patientDocument.instructions || template.instructions || "";
    fillPatientDocument(patientDocument);
    if (els.addMaterialLibrary) els.addMaterialLibrary.textContent = "Actualizar biblioteca";
  }

  function openExercise(template = null, rationale = "") {
    if (!currentPatient) return;
    editingAssignmentId = null;
    if (els.materialSearch) els.materialSearch.value = "";
    if(els.materialAiCreate)els.materialAiCreate.disabled=true;
    populateExerciseLibrary(template?.id || "");
    populateMaterialProcessOptions((template?.process_tags || [])[0] || "");
    if (els.materialType) els.materialType.value = template?.material_type || "exercise";
    applyExerciseTemplate(template);
    if (!template) {
      // La propuesta semanal siguiente se obtiene del material realmente asignado,
      // nunca de una inferencia clínica ni de un borrador sin enviar.
      const priorWeeks = patientExercises(currentPatient.id)
        .filter(item => ["sent","assigned","reviewed"].includes(item.status) && item.patient_document?.clinical_area === "neuropsychology")
        .map(item => Number(item.patient_document?.neuro_profile?.week_number))
        .filter(week => Number.isInteger(week) && week >= 1 && week <= 52);
      const suggestedWeek = priorWeeks.length ? Math.min(52,Math.max(...priorWeeks)+1) : 1;
      const weekInput = document.getElementById("clinic-neuro-week-number");
      if (weekInput) weekInput.value = String(suggestedWeek);
      const mode = document.getElementById("clinic-neuro-mode");
      const focus = document.getElementById("clinic-neuro-focus");
      const level = document.getElementById("clinic-neuro-level");
      const advanced = document.querySelector(".clinic-neuro-advanced");
      const summary = document.getElementById("clinic-neuro-draft-summary");
      if(mode)mode.value = "weekly";
      if(focus)focus.value = "equilibrado";
      if(level)level.value = "";
      if(advanced)advanced.open = false;
      if(summary){summary.hidden=true;summary.textContent="";}
      mode?.dispatchEvent(new Event("change"));
    }
    els.exercisePatientCode.textContent = `Paciente ${currentPatient.public_code} · La identidad no aparecerá en el correo.`;
    els.exerciseRationale.value = rationale;
    els.exerciseEmail.value = currentPatient.email || "";
    if (els.exerciseEmailSecondary) els.exerciseEmailSecondary.value = "";
    els.exerciseMessage.textContent = "";
    els.exerciseDialog.showModal();
  }

  function openPreparedExercise(item) {
    if (!currentPatient || item.patient_id !== currentPatient.id ||
        item.status !== "prepared" || item.email_status === "sent" || item.revoked_at) return;
    openExercise();
    editingAssignmentId = item.id;
    els.exerciseTitle.value = item.title || "";
    els.exerciseContent.value = item.content || "";
    els.exerciseRationale.value = item.rationale || "";
    if (els.materialType) els.materialType.value = item.patient_document?.material_type || "exercise";
    fillPatientDocument(normalizedPatientDocument({ patient_document: item.patient_document || {}, material_type: item.patient_document?.material_type || "exercise" }));
    if (els.materialProcess) {
      populateMaterialProcessOptions("other");
    }
    els.exerciseMessage.textContent = "Editando el borrador existente. Los cambios se guardarán sin duplicarlo. Para habilitar el envío del formulario vinculado a un PDF debes confirmar el cotejo de sus ejercicios originales.";
  }

  function patientStateLabel(value) {
    return ({ pending: "Pendiente", reviewed: "Lo ha revisado", discuss: "Quiere comentarlo en sesión" })[value] || "Pendiente";
  }
  function sharedPatientResponse(item) {
    if (item?.patient_response_status !== "shared") return null;
    const source = item.patient_response && typeof item.patient_response === "object" ? item.patient_response : {};
    const record = String(source.record || "").trim();
    const answers = Array.isArray(source.answers) ? source.answers.map((value) => String(value || "").trim()) : [];
    const neuro_answers = Array.isArray(source.neuro_answers) ? source.neuro_answers.slice(0,14).map(value => String(value || "").trim()) : [];
    const form_answers = source.form_answers && typeof source.form_answers === "object" && !Array.isArray(source.form_answers)
      ? Object.fromEntries(Object.entries(source.form_answers).slice(0, 30).filter(([key, value]) => /^[A-Za-z0-9_-]{1,50}$/.test(key) && typeof value === "string").map(([key, value]) => [key, value.trim()])) : {};
    if (!record && !answers.some(Boolean) && !neuro_answers.some(Boolean) && !Object.values(form_answers).some(Boolean)) return null;
    return { record, answers, neuro_answers, form_answers };
  }

  function previewFileName(title) {
    const slug = String(title || "material")
      .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
      .toLocaleLowerCase("es").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 70);
    return `entre-sesiones-${slug || "material"}.pdf`;
  }

  async function openPatientMaterialPreview(title, patientDocument, format = "html", download = false) {
    const value = getSession();
    if (!value?.access_token) throw new Error("La sesión ha caducado. Vuelve a entrar en Gestión clínica.");
    let previewWindow = null;
    if (!download) {
      previewWindow = window.open("about:blank", "_blank");
      if (!previewWindow) throw new Error("El navegador ha bloqueado la vista previa.");
      previewWindow.document.write("<p style=\"font-family:Arial,sans-serif;padding:24px\">Preparando vista previa…</p>");
    }
    try {
      const response = await fetch(`${SUPABASE_URL}/functions/v1/view-clinical-exercise`, {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify({ mode: "preview", title, patient_document: patientDocument, format, patient_id: currentPatient?.id || null })
      });
      if (!response.ok) {
        const body = await response.json().catch(() => ({}));
        throw new Error(body.error || "No se ha podido generar la vista previa.");
      }
      const blob = await response.blob();
      const objectUrl = URL.createObjectURL(blob);
      if (download) {
        const link = document.createElement("a");
        link.href = objectUrl;
        link.download = previewFileName(title);
        document.body.append(link);
        link.click();
        link.remove();
      } else if (previewWindow) {
        previewWindow.location.replace(objectUrl);
      }
      window.setTimeout(() => URL.revokeObjectURL(objectUrl), 120000);
    } catch (error) {
      if (previewWindow) previewWindow.close();
      throw error;
    }
  }

  async function refreshCurrentPatientMaterials(patientId) {
    await loadData();
    const freshPatient = patients.find((item) => item.id === patientId) || currentPatient;
    if (freshPatient) currentPatient = freshPatient;
    if (currentPatient) {
      renderExercises(currentPatient);
      renderTimeline(currentPatient);
      }
  }

  async function sendExistingAssignment(item, resend = false) {
    if (item.patient_document?.conversion_review_required && !item.patient_document?.conversion_reviewed_at) {
      throw new Error("Este formulario necesita cotejo profesional con su PDF original antes de enviarse.");
    }
    els.patientMessage.textContent = resend ? "Reenviando material…" : "Enviando material…";
    const response = await fetch(`${SUPABASE_URL}/functions/v1/send-clinical-exercise`, {
      method: "POST",
      headers: authHeaders(),
      body: JSON.stringify({ assignment_id: item.id, resend })
    });
    const body = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(body.error || "No se ha podido enviar el material.");
    els.patientMessage.textContent = resend ? "Material reenviado con un enlace nuevo." : "Material enviado.";
    await refreshCurrentPatientMaterials(item.patient_id);
  }

  async function revokeAssignment(item) {
    if (!window.confirm("¿Retirar acceso a este material? El paciente dejará de poder verlo inmediatamente.")) return;
    const rows = await rest(`clinical_exercise_assignments?id=eq.${encodeURIComponent(item.id)}&select=*`, {
      method: "PATCH",
      headers: { Prefer: "return=representation" },
      body: JSON.stringify({ revoked_at: new Date().toISOString(), updated_at: new Date().toISOString() })
    });
    if (rows?.[0]) exerciseAssignments = exerciseAssignments.map((value) => value.id === item.id ? rows[0] : value);
    renderExercises(currentPatient);
    renderTimeline(currentPatient);
  }

  function renderExercises(patient) {
    els.exerciseSuggestions.replaceChildren();
    const suggestions = prescriptionSuggestions(patient.id);
    if (suggestions.length) {
      suggestions.forEach(({ template, matches, reasons }) => {
        const card = create("article", "clinic-exercise-card");
        const body = create("div");
        body.append(create("strong", "", template.title), create("p", "", `${template.material_type === "psychoeducation" ? "Psicoeducación" : "Ejercicio"} · ${template.duration_minutes || "—"} min · ${reasons.join(" · ")}`));
        const button = create("button", "clinic-secondary", "Preparar");
        button.type = "button";
        button.addEventListener("click", () => openExercise(template, `Prescripción sugerida. ${reasons.join(". ")}.`));
        card.append(body, button);
        els.exerciseSuggestions.append(card);
      });
    } else {
      els.exerciseSuggestions.append(create("p", "clinic-empty-inline", "No hay una prescripción prioritaria con los datos registrados. Puedes seleccionar cualquier material de la biblioteca."));
    }

    els.patientExercises.replaceChildren();
    const assigned = patientExercises(patient.id);
    if (!assigned.length) {
      els.patientExercises.append(create("p", "clinic-empty-inline", "Todavía no hay material entre sesiones asignado."));
      return;
    }

    assigned.forEach((item) => {
      const row = create("article");
      const info = create("div");
      const title = create("strong", "", item.title);
      const statusLine = item.revoked_at
        ? "Acceso retirado"
        : item.email_status === "sent"
          ? "Enviado por correo · disponible en Mi espacio"
          : item.status === "assigned" ? "Publicado en Mi espacio · sin correo"
          : item.status === "prepared" ? "Borrador sin publicar" : item.status;
      info.append(title, create("span", "", statusLine));

      const states = create("div", "clinic-material-status");
      if (item.first_opened_at) states.append(create("span", "clinic-material-state opened", `Abierto ${dateShort.format(new Date(item.first_opened_at))}`));
      else if (item.email_status === "sent" && !item.revoked_at) states.append(create("span", "clinic-material-state", "Aún no abierto"));
      if (item.email_status === "sent") {
        const patientStateClass = item.patient_state === "discuss" ? "clinic-material-state discuss" : "clinic-material-state";
        states.append(create("span", patientStateClass, patientStateLabel(item.patient_state)));
      }
      const patientResponse = sharedPatientResponse(item);
      if (patientResponse) states.append(create("span", "clinic-material-state shared", "Respuestas compartidas"));
      if (item.revoked_at) states.append(create("span", "clinic-material-state revoked", "Revocado"));
      if (states.childNodes.length) info.append(states);

      if (patientResponse && !exerciseResponseEvents.some(event => event.assignment_id === item.id)) {
        const details = create("details", "clinic-material-response");
        const summary = create("summary", "", "Ver respuestas compartidas");
        const body = create("div", "clinic-material-response-body");
        if (patientResponse.record) {
          const block = create("article");
          block.append(create("strong", "", "Tu registro"), create("p", "", patientResponse.record));
          body.append(block);
        }
        const questions = Array.isArray(item.patient_document?.session_questions) ? item.patient_document.session_questions : [];
        patientResponse.answers.forEach((answer, index) => {
          if (!answer) return;
          const block = create("article");
          block.append(create("strong", "", questions[index] || `Respuesta ${index + 1}`), create("p", "", answer));
          body.append(block);
        });
        patientResponse.neuro_answers.forEach((answer, index) => {
          if (!answer) return;
          const block = create("article");
          block.append(create("strong", "", "Ejercicio " + (index + 1)), create("p", "", answer));
          body.append(block);
        });
        const fieldDefinitions = Array.isArray(item.patient_document?.form_fields) ? item.patient_document.form_fields : [];
        for (const [fieldId, answer] of Object.entries(patientResponse.form_answers)) {
          if (!answer) continue;
          const field = fieldDefinitions.find(entry => entry.id === fieldId);
          if (!field) continue;
          const displayed = ({ si: "Sí", no: "No", no_aplica: "No aplica" })[answer] || answer;
          const block = create("article");
          block.append(create("strong", "", String(field.label || "Pregunta")), create("p", "", displayed));
          body.append(block);
        }
        if (item.patient_response_shared_at) {
          body.append(create("small", "", `Compartido ${dateShort.format(new Date(item.patient_response_shared_at))}`));
        }
        details.append(summary, body);
        info.append(details);
      }

      const deliveryHistory = exerciseResponseEvents.filter(event => event.assignment_id === item.id);
      if (deliveryHistory.length) {
        const archive = create("details", "clinic-material-response clinic-material-response-archive");
        archive.append(create("summary", "", "Historial de entregas · " + deliveryHistory.length));
        const archiveContent = create("div", "clinic-material-response-body");
        for (const delivery of deliveryHistory) {
          const entry = create("details", "clinic-response-history-entry");
          const at = new Date(delivery.shared_at);
          entry.append(create("summary", "", "Entrega del " +
            (Number.isNaN(at.getTime()) ? "fecha desconocida" :
              at.toLocaleString("es-ES", { dateStyle: "short", timeStyle: "short" })) +
              " · sin validar clínicamente"));
          const content = create("div");
          const answers = sharedPatientResponse({
            patient_response_status: "shared", patient_response: delivery.response || {}
          });
          if (answers) {
            if (answers.record) {
              const block = create("article");
              block.append(create("strong", "", "Registro libre"), create("p", "", answers.record));
              content.append(block);
            }
            const questions = Array.isArray(item.patient_document?.session_questions)
              ? item.patient_document.session_questions : [];
            answers.answers.forEach((answer, index) => {
              if (!answer) return;
              const block = create("article");
              block.append(create("strong", "", questions[index] || "Respuesta " + (index + 1)),
                create("p", "", answer));
              content.append(block);
            });
            const definitions = Array.isArray(delivery.field_definitions) ? delivery.field_definitions : [];
            Object.entries(answers.form_answers).forEach(([id, answer]) => {
              if (!answer) return;
              const field = definitions.find(entry => entry.id === id);
              const block = create("article");
              block.append(create("strong", "", String(field?.label || "Pregunta")),
                create("p", "", ({ si: "Sí", no: "No", no_aplica: "No aplica" })[answer] || answer));
              content.append(block);
            });
            answers.neuro_answers.forEach((answer, index) => {
              if (!answer) return;
              const block = create("article");
              block.append(create("strong", "", "Ejercicio " + (index + 1)), create("p", "", answer));
              content.append(block);
            });
          }
          if (!content.childNodes.length) {
            content.append(create("p", "", "La entrega no contenía texto en los campos de respuesta."));
          }
          entry.append(content);
          archiveContent.append(entry);
        }
        archive.append(archiveContent);
        info.append(archive);
      }

      const actions = create("div", "clinic-material-row-actions");

      if (item.status === "prepared" && item.email_status !== "sent" && !item.revoked_at) {
        const edit = create("button", "clinic-secondary", "Editar borrador");
        edit.type = "button";
        edit.addEventListener("click", () => openPreparedExercise(item));
        actions.append(edit);
        if (item.patient_document?.conversion_review_required && !item.patient_document?.conversion_reviewed_at) {
          info.append(create("span", "clinic-material-state", "Pendiente de cotejar consignas del PDF original"));
        }
      }
      const preview = create("button", "clinic-text", "Ver");
      preview.type = "button";
      preview.addEventListener("click", () => openPatientMaterialPreview(item.title, item.patient_document || { instructions: item.content }, "html", false).catch((error) => { els.patientMessage.textContent = error.message; }));
      actions.append(preview);

      const pdf = create("button", "clinic-text", "Descargar copia");
      pdf.type = "button";
      pdf.addEventListener("click", () => openPatientMaterialPreview(item.title, item.patient_document || { instructions: item.content }, "pdf", true).catch((error) => { els.patientMessage.textContent = error.message; }));
      actions.append(pdf);

      if (item.email_status !== "sent") {
        const send = create("button", "clinic-secondary", item.status === "assigned" ? "Avisar por correo" : "Enviar");
        send.type = "button";
        send.disabled = Boolean(item.patient_document?.conversion_review_required && !item.patient_document?.conversion_reviewed_at);
        if (send.disabled) send.title = "Antes de enviar, abre «Editar borrador» y confirma el cotejo del PDF original.";
        send.addEventListener("click", () => sendExistingAssignment(item, false).catch((error) => { els.patientMessage.textContent = error.message; }));
        actions.append(send);
      } else {
        const resend = create("button", "clinic-secondary", "Reenviar");
        resend.type = "button";
        resend.addEventListener("click", () => sendExistingAssignment(item, true).catch((error) => { els.patientMessage.textContent = error.message; }));
        actions.append(resend);
      }

      if ((item.email_status === "sent" || item.status === "assigned") && !item.revoked_at) {
        const revoke = create("button", "clinic-text", "Retirar acceso");
        revoke.type = "button";
        revoke.addEventListener("click", () => revokeAssignment(item).catch((error) => { els.patientMessage.textContent = error.message; }));
        actions.append(revoke);
      }

      // Reutiliza la fecha de revisión existente; no crea una nueva copia clínica.
      // Solo personal autenticado a través de RLS puede modificar esta asignación.
      if (!item.revoked_at && ["sent", "assigned"].includes(item.status)) {
        const planning = create("details", "clinic-material-planning");
        const planningTitle = create("summary", "", "Planificar revisión");
        const controls = create("div", "clinic-material-planning-controls");
        const label = create("label", "", "Fecha prevista de revisión");
        const dateInput = document.createElement("input");
        dateInput.type = "date";
        dateInput.className = "clinic-material-plan-date";
        dateInput.setAttribute("aria-label", "Fecha prevista de revisión de " + (item.title || "actividad"));
        dateInput.value = typeof item.review_due_at === "string" && /^\d{4}-\d{2}-\d{2}/.test(item.review_due_at)
          ? item.review_due_at.slice(0, 10) : "";
        label.append(dateInput);
        const savePlan = create("button", "clinic-secondary", "Guardar fecha");
        savePlan.type = "button";
        const clearPlan = create("button", "clinic-text", "Sin fecha");
        clearPlan.type = "button";
        const feedback = create("p", "clinic-material-plan-feedback");
        feedback.setAttribute("role", "status");
        const persistPlan = async (value) => {
          if (!currentPatient || currentPatient.id !== item.patient_id || !item.id) {
            feedback.textContent = "Abre la ficha de este paciente para actualizar su planificación.";
            return;
          }
          if (value && (!/^\d{4}-\d{2}-\d{2}$/.test(value) || Number.isNaN(new Date(value + "T12:00:00Z").getTime()))) {
            feedback.textContent = "Introduce una fecha válida.";
            return;
          }
          savePlan.disabled = true;
          clearPlan.disabled = true;
          dateInput.disabled = true;
          feedback.textContent = "Guardando revisión…";
          try {
            const nextDate = value ? value + "T12:00:00.000Z" : null;
            const rows = await rest("clinical_exercise_assignments?id=eq." +
              encodeURIComponent(item.id) + "&patient_id=eq." +
              encodeURIComponent(currentPatient.id) + "&select=id,patient_id,review_due_at", {
              method: "PATCH",
              headers: { Prefer: "return=representation" },
              body: JSON.stringify({ review_due_at: nextDate, updated_at: new Date().toISOString() })
            });
            const updated = Array.isArray(rows) ? rows[0] : null;
            if (!updated || updated.id !== item.id || updated.patient_id !== currentPatient.id) {
              throw new Error("La fecha no se ha actualizado. Vuelve a comprobar el ejercicio.");
            }
            exerciseAssignments = exerciseAssignments.map(entry => entry.id === item.id
              ? { ...entry, review_due_at: updated.review_due_at } : entry);
            renderExercises(currentPatient);
                    window.dispatchEvent(new Event("clinic-assignment-plan-updated"));
            els.patientMessage.textContent = value
              ? "Fecha de revisión guardada. Aparecerá en el material del paciente."
              : "Fecha de revisión retirada.";
          } catch (error) {
            feedback.textContent = error?.message || "No se pudo guardar la fecha.";
            savePlan.disabled = false;
            clearPlan.disabled = false;
            dateInput.disabled = false;
          }
        };
        savePlan.addEventListener("click", () => { void persistPlan(dateInput.value); });
        clearPlan.addEventListener("click", () => { void persistPlan(""); });
        controls.append(label, savePlan, clearPlan, feedback);
        planning.append(planningTitle, controls);
        actions.append(planning);
      }

      if (["sent", "assigned"].includes(item.status)) {
        const reviewed = create("button", "clinic-text", "Marcar revisado");
        reviewed.type = "button";
        reviewed.addEventListener("click", async () => {
          try {
            const rows = await rest(`clinical_exercise_assignments?id=eq.${encodeURIComponent(item.id)}&select=*`, {
              method: "PATCH",
              headers: { Prefer: "return=representation" },
              body: JSON.stringify({ status: "reviewed", reviewed_at: new Date().toISOString(), updated_at: new Date().toISOString() })
            });
            if (rows?.[0]) exerciseAssignments = exerciseAssignments.map((value) => value.id === item.id ? rows[0] : value);
            renderExercises(currentPatient);
            renderTimeline(currentPatient);
                  } catch (error) {
            els.patientMessage.textContent = error.message;
          }
        });
        actions.append(reviewed);
      }

      row.append(info, actions);
      els.patientExercises.append(row);
    });
  }

  async function publishExistingAssignment(item) {
    if (!currentPatient || item.patient_id !== currentPatient.id || item.status !== "prepared") {
      throw new Error("El borrador no se puede publicar.");
    }
    const response = await fetch("/api/admin/clinical-form-publish", {
      method: "POST", credentials: "same-origin", cache: "no-store",
      headers: authHeaders(), body: JSON.stringify({ assignment_id: item.id }),
    });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok || payload.status !== "assigned") {
      throw new Error(payload.error || "No se ha podido publicar el formulario en Mi espacio.");
    }
  }

  async function saveExercise(sendAfterSave, publishToPortal = false) {
    if (!currentPatient) return;
    if (publishToPortal && !formSourceDocumentId) throw new Error("La publicación directa requiere un PDF original vinculado.");
    const releasing = sendAfterSave || publishToPortal;
    if (releasing && formSourceDocumentId && !document.getElementById("clinic-form-source-reviewed")?.checked) {
      throw new Error("Confirma el cotejo de las consignas con el PDF original antes de enviar.");
    }
    if (releasing) {
      const materialTypeForQuality = els.materialType?.value || "exercise";
      const docForQuality = patientDocumentFromForm(materialTypeForQuality);
      if (interactiveFormFields.some(field => !field.label.trim() || (field.type === "choice" && !field.options.length))) {
        throw new Error("Completa los enunciados y las opciones del formulario interactivo antes de enviar.");
      }
      const validation = window.ClinicNeuroMaterials?.validate?.(docForQuality);
      if (validation && !validation.ok) throw new Error("Antes de prescribir: " + validation.issues.join("; ") + ".");
      if (docForQuality.clinical_area === "neuropsychology" && !document.getElementById("clinic-neuro-reviewed")?.checked) {
        throw new Error("Debes confirmar la revisión clínica de los estímulos y consignas antes de enviar esta actividad.");
      }
      if (formSourceDocumentId) {
        const linkedDoc = clinicalDocuments.find(d => d.id === formSourceDocumentId && d.patient_id === currentPatient.id);
        if (!linkedDoc || linkedDoc.mime_type !== "application/pdf") {
          throw new Error("El PDF original no pertenece a la ficha actual. Vuelve a iniciar la conversión desde el documento correcto.");
        }
        if (!linkedDoc.shared_at || linkedDoc.share_revoked_at) {
          throw new Error("Antes de asignar el formulario, publica expresamente el PDF original en Mi espacio.");
        }
        // The full original PDF and an open response area are sufficient.
        // Specific structured questions can be added where clinically useful.
      }
      const quality = patientDocumentQuality(docForQuality);
      if (!quality.complete) {
        if (docForQuality.clinical_area === "neuropsychology") {
          throw new Error("Completa todos los campos necesarios para prescribir: " + quality.missing.join(", ") + ".");
        }
        const proceed = window.confirm(`Esta ficha todavía está marcada como básica. Falta: ${quality.missing.join(", ")}.\n\nPuedes enviarla igualmente o cancelar para completarla manualmente.`);
        if (!proceed) {
          els.exerciseMessage.textContent = "Envío cancelado. Puedes completar la ficha antes de enviarla.";
          return;
        }
      }
    }
    if (!els.exerciseTitle.value.trim() || !els.exerciseContent.value.trim()) throw new Error("Completa el título y el contenido.");
    if (!els.exerciseIntroduction.value.trim() || !els.exerciseWhy.value.trim()) throw new Error("Completa la introducción y «Por qué hacemos este ejercicio».");
    const selectedTemplate = exerciseTemplates.find((item) => item.id === els.exerciseTemplateId.value) || null;
    const materialType = selectedTemplate?.material_type || els.materialType?.value || "exercise";
    els.exerciseMessage.textContent = publishToPortal ? "Publicando en Mi espacio…" : sendAfterSave ? "Preparando aviso seguro…" : "Guardando borrador…";
    const primaryEmail = els.exerciseEmail.value.trim().toLowerCase();
    const secondaryEmail = els.exerciseEmailSecondary?.value.trim().toLowerCase() || "";
    if (publishToPortal && secondaryEmail) throw new Error("La publicación en Mi espacio es individual. Retira el segundo destinatario.");
    if (secondaryEmail && secondaryEmail === primaryEmail) throw new Error("El segundo correo debe ser diferente del principal.");
    if (secondaryEmail && !window.confirm("Vas a compartir el material clínico con un segundo destinatario: " + secondaryEmail + ". ¿Confirmas que está autorizado a recibirlo?")) {
      els.exerciseMessage.textContent = "Envío al segundo correo cancelado.";
      return;
    }
    const baseAssignment = {
      patient_id: currentPatient.id,
      template_id: els.exerciseTemplateId.value || null,
      title: els.exerciseTitle.value.trim(),
      content: els.exerciseContent.value.trim(),
      rationale: els.exerciseRationale.value.trim() || null,
      patient_document: patientDocumentFromForm(materialType),
      status: "prepared",
    };
    const recipients = [primaryEmail, ...(secondaryEmail ? [secondaryEmail] : [])];
    if (editingAssignmentId) {
      const existing = exerciseAssignments.find(item => item.id === editingAssignmentId &&
        item.patient_id === currentPatient.id && item.status === "prepared" &&
        item.email_status !== "sent" && !item.revoked_at);
      if (!existing) throw new Error("El borrador ya no es editable.");
      if (secondaryEmail) throw new Error("Este borrador no admite un segundo destinatario; guarda primero los cambios.");
      const rows = await rest("clinical_exercise_assignments?id=eq." + encodeURIComponent(existing.id) +
        "&patient_id=eq." + encodeURIComponent(currentPatient.id) + "&status=eq.prepared&email_status=neq.sent&select=*", {
        method: "PATCH", headers: { Prefer: "return=representation" },
        body: JSON.stringify({ ...baseAssignment, recipient_email: primaryEmail || null, updated_at: new Date().toISOString() })
      });
      if (!rows?.[0]) throw new Error("No se pudieron actualizar los datos del borrador.");
      exerciseAssignments = exerciseAssignments.map(entry => entry.id === existing.id ? rows[0] : entry);
      if (publishToPortal) {
        await publishExistingAssignment(rows[0]);
        await refreshCurrentPatientMaterials(currentPatient.id);
        els.patientMessage.textContent = "Formulario publicado en Mi espacio. No se ha enviado ningún correo.";
      } else if (sendAfterSave) await sendExistingAssignment(rows[0], false);
      else {
        renderExercises(currentPatient);
        renderTimeline(currentPatient);
      }
      editingAssignmentId = null;
      els.exerciseDialog.close();
      return;
    }
    for (const [index, recipient] of recipients.entries()) {
      const rows = await rest("clinical_exercise_assignments?select=*", {
        method: "POST", headers: { Prefer: "return=representation" },
        body: JSON.stringify({ ...baseAssignment, recipient_email: recipient || null }),
      });
      const saved = rows?.[0];
      if (!saved) throw new Error("No se ha podido guardar la entrega destinada a " + recipient + ".");
      exerciseAssignments.unshift(saved);
      if (publishToPortal) {
        // Keep the saved ID available if publishing fails, so a retry edits this
        // draft instead of making a second assignment.
        editingAssignmentId = saved.id;
        await publishExistingAssignment(saved);
      }
      if (sendAfterSave) {
        const response = await fetch(`${SUPABASE_URL}/functions/v1/send-clinical-exercise`, {
          method: "POST", headers: authHeaders(), body: JSON.stringify({ assignment_id: saved.id }),
        });
        const body = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error("La entrega a " + recipient + " no se ha podido enviar: " + (body.error || "Error de correo") + ". Comprueba los envíos antes de reintentarlo.");
      }
    }
    if (sendAfterSave || publishToPortal) await loadData();
    renderExercises(currentPatient);
    if (publishToPortal) els.patientMessage.textContent = "Formulario publicado en Mi espacio. No se ha enviado ningún correo.";
    editingAssignmentId = null;
    els.exerciseDialog.close();
  }

  function escapeHtml(value) {
    return String(value || "").replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#039;");
  }
  function clinicalProfile(patient) {
    const value = patient?.clinical_profile;
    return value && typeof value === "object" && !Array.isArray(value) ? value : {};
  }
  function fillClinicalProfile(patient) {
    const profile = clinicalProfile(patient);
    clinicalProfileSchema.forEach((field) => {
      if (clinicalProfileFields[field.key]) clinicalProfileFields[field.key].value = profile[field.key] || "";
    });
    if (anamnesisFreeField) anamnesisFreeField.value = anamnesisNarrative(patient);
    if (treatmentFreeField) treatmentFreeField.value = treatmentNarrative(patient);
    for (const item of assessmentNarratives) if (item.field) item.field.value = assessmentNarrative(patient,item);
    renderFollowup(patient);
  }
  function clinicalProfilePayload(pendingFollowup = null) {
    return {
      ...clinicalProfile(currentPatient),
      ...Object.fromEntries(clinicalProfileSchema.filter((field) => clinicalProfileFields[field.key]).map((field) => [field.key, clinicalProfileFields[field.key].value.trim() || null])),
      ...(anamnesisFreeField ? {anamnesis_free_text: anamnesisFreeField.value} : {}),
      ...(treatmentFreeField ? {treatment_free_text: treatmentFreeField.value} : {}),
      ...Object.fromEntries(assessmentNarratives.filter(item => item.field).map(item => [item.key,item.field.value])),
      ...($("#clinic-personal-payment-methods") ? {administrative_payment_methods: $("#clinic-personal-payment-methods").value.trim()} : {}),
      ...(pendingFollowup ? {followup_entries: [...followupEntries(currentPatient), pendingFollowup]} : {}),
    };
  }
  function clinicalProfilePrintHtml(patient) {
    const profile = clinicalProfile(patient);
    const groups = [...new Set(clinicalProfileSchema.map((field) => field.group))];
    const narrativeKeys = new Set(assessmentNarratives.flatMap(item => item.legacy));
    const narrativeHtml = assessmentNarratives.map(item => {
      const value = assessmentNarrative(patient,item);
      return value.trim() ? `<section class="entry"><h2>${escapeHtml(item.label)}</h2><div class="text">${escapeHtml(value)}</div></section>` : "";
    }).join("");
    return groups.map((group) => {
      if (group === "Historia y antecedentes") {
        const text = anamnesisNarrative(patient);
        return text.trim() ? `<section class="entry"><h2>Anamnesis</h2><div class="text">${escapeHtml(text)}</div></section>` : "";
      }
      if (group === "Tratamiento y evolución") {
        const text = treatmentNarrative(patient);
        const treatment = text.trim() ? `<section class="entry"><h2>Tratamiento</h2><div class="text">${escapeHtml(text)}</div></section>` : "";
        const format = new Intl.DateTimeFormat("es-ES",{dateStyle:"medium",timeStyle:"short",timeZone:ZONE});
        const notes = datedFollowupEntries(patient).map(entry => `<h3>${escapeHtml(format.format(new Date(entry.created_at)))}</h3><div class="text">${escapeHtml(entry.text)}</div>`).join("");
        const objectives = String(profile.therapeutic_goals || "").trim();
        const goals = objectives ? `<section class="entry"><h2>Objetivos terapéuticos</h2><div class="text">${escapeHtml(objectives)}</div></section>` : "";
        return goals + treatment + (notes ? `<section class="entry"><h2>Seguimiento clínico</h2>${notes}</section>` : "");
      }
      const entries = clinicalProfileSchema
        .filter((field) => field.group === group && profile[field.key] && !narrativeKeys.has(field.key))
        .map((field) => `<h3>${escapeHtml(field.label)}</h3><div class="text">${escapeHtml(profile[field.key])}</div>`)
        .join("");
      return (group === "Evaluación y diagnóstico" ? narrativeHtml : "") + (entries ? `<section class="entry"><h2>${escapeHtml(group)}</h2>${entries}</section>` : "");
    }).join("");
  }
  function reportTypeLabel(type) {
    return ({ evolution_health: "Informe de evolución y seguimiento · Profesional sanitario", evolution: "Informe de evolución", clinical_summary: "Resumen clínico", referral: "Informe de derivación", free: "Informe libre" })[type] || "Informe clínico";
  }
  function approvedSessionsInPeriod(patientId) {
    const start = els.reportStart.value ? new Date(els.reportStart.value + "T00:00:00") : null;
    const end = els.reportEnd.value ? new Date(els.reportEnd.value + "T23:59:59") : null;
    return patientSessions(patientId).filter((item) => {
      const date = new Date(item.session_date);
      return item.status === "approved" && (!start || date >= start) && (!end || date <= end);
    }).sort((a, b) => new Date(a.session_date) - new Date(b.session_date));
  }
  function printableWindow(title, body) {
    const popup = window.open("", "_blank");
    if (!popup) throw new Error("El navegador ha bloqueado la ventana de impresión.");
    popup.opener = null;
    popup.document.write(`<!doctype html><html lang="es"><head><meta charset="utf-8"><title>${escapeHtml(title)}</title><style>@page{size:A4;margin:18mm}body{font-family:Arial,sans-serif;color:#1f2933;font-size:11pt;line-height:1.5}header{border-bottom:2px solid #585464;margin-bottom:24px;padding-bottom:14px}h1{font-size:20pt;color:#585464;margin:4px 0}h2{font-size:13pt;margin:24px 0 8px}h3{font-size:11pt;margin:18px 0 5px}.meta{color:#526b7a;font-size:9.5pt}.entry{break-inside:avoid;border-bottom:1px solid #ddd9df;padding:0 0 14px;margin-bottom:16px}.text{white-space:pre-wrap}.signature{margin-top:48px}.privacy{margin-top:30px;color:#607786;font-size:8.5pt}@media print{button{display:none}}</style></head><body>${body}<script>window.onload=()=>window.print()<\/script></body></html>`);
    popup.document.close();
  }
  function personalAdministrativePrintHtml(patient) {
    const rows = [
      ["Nombre y apellidos", patient.full_name],
      ["Fecha de nacimiento", patient.birth_date ? dateShort.format(new Date(patient.birth_date + "T00:00:00")) : null],
      ["Edad", patient.birth_date ? (patientAge(patient.birth_date) ? patientAge(patient.birth_date) + " años" : null) : null],
      ["DNI / NIE", patient.national_id],
      ["Teléfono", patient.phone],
      ["Correo", patient.email],
      ["Dirección", patient.address],
      ["Profesión / ocupación", patient.occupation],
      ["Estado civil / convivencia", patient.marital_status],
      ["Persona de contacto", patient.emergency_contact_name],
      ["Teléfono de contacto", patient.emergency_contact_phone],
      ["Profesional de referencia", patient.referring_professional],
      ["Mutua / cobertura", patient.insurance_provider],
      ["Centro / proveedor externo", patient.external_provider],
      ["Observaciones administrativas", patient.administrative_notes],
    ].filter(([, value]) => value);
    if (!rows.length) return "";
    return `<section class="entry"><h2>Datos personales y administrativos</h2>${rows.map(([label, value]) => `<p><strong>${escapeHtml(label)}:</strong> ${escapeHtml(value)}</p>`).join("")}</section>`;
  }
  function printClinicalHistory() {
    if (!currentPatient) return;
    const sessions = patientSessions(currentPatient.id).filter((item) => item.status === "approved").sort((a, b) => new Date(a.session_date) - new Date(b.session_date));
    const profileEntries = clinicalProfilePrintHtml(currentPatient);
    const personalEntries = personalAdministrativePrintHtml(currentPatient);
    const overview = [
      currentPatient.clinical_summary ? `<section class="entry"><h2>Situación actual</h2><div class="text">${escapeHtml(currentPatient.clinical_summary)}</div></section>` : "",
      currentPatient.medication_notes ? `<section class="entry"><h2>Medicación registrada</h2><div class="text">${escapeHtml(currentPatient.medication_notes)}</div></section>` : "",
      currentPatient.next_session_focus ? `<section class="entry"><h2>Focos pendientes</h2><div class="text">${escapeHtml(currentPatient.next_session_focus)}</div></section>` : "",
    ].join("");
    const entries = sessions.map((item) => `<section class="entry"><h2>Sesión ${item.session_number || ""} · ${escapeHtml(dateShort.format(new Date(item.session_date)))}</h2>${item.evolution_note ? `<h3>Evolución</h3><div class="text">${escapeHtml(item.evolution_note)}</div>` : ""}${item.intervention_note ? `<h3>Intervención</h3><div class="text">${escapeHtml(item.intervention_note)}</div>` : ""}${item.response_note ? `<h3>Respuesta</h3><div class="text">${escapeHtml(item.response_note)}</div>` : ""}${item.agreements_note ? `<h3>Acuerdos</h3><div class="text">${escapeHtml(item.agreements_note)}</div>` : ""}${item.homework_note ? `<h3>Tarea</h3><div class="text">${escapeHtml(item.homework_note)}</div>` : ""}${item.next_session_note ? `<h3>Próxima sesión</h3><div class="text">${escapeHtml(item.next_session_note)}</div>` : ""}</section>`).join("");
    const scales = scaleMeasurements.filter(item => item.patient_id === currentPatient.id);
    const scaleEntries = scales.map(item => `<article class="entry"><h3>${escapeHtml(item.instrument || "Instrumento")}</h3><p class="meta">${escapeHtml(String(item.measured_at || ""))}${item.total_score !== null && item.total_score !== undefined ? " · Puntuación: " + escapeHtml(item.total_score) : ""}</p>${item.interpretation || item.notes ? '<div class="text">' + escapeHtml(item.interpretation || item.notes) + '</div>' : ""}</article>`).join("");
    const documents = clinicalDocuments.filter(item => item.patient_id === currentPatient.id);
    const documentEntries = documents.map(item => `<article class="entry"><h3>${escapeHtml(item.title || "Documento")}</h3><p class="meta">${escapeHtml(item.document_date || item.created_at || "")} · ${escapeHtml(item.file_name || "")}</p></article>`).join("");
    const reports = clinicalReports.filter(item => item.patient_id === currentPatient.id);
    const reportEntries = reports.map(item => `<article class="entry"><h3>${escapeHtml(item.title || "Informe")}</h3><p class="meta">${escapeHtml(item.approved_at || item.created_at || "")} · ${item.status === "approved" ? "Aprobado" : "Borrador"}</p></article>`).join("");
    printableWindow("Historial clínico", `<header><p>Carolina Sánchez Girona · Psicóloga General Sanitaria y Neuropsicóloga</p><h1>Historial clínico</h1><p class="meta">Paciente: ${escapeHtml(currentPatient.full_name)} · Código: ${escapeHtml(currentPatient.public_code)} · Emitido: ${escapeHtml(dateShort.format(new Date()))}</p></header>${overview}${personalEntries}${profileEntries}<h2>Sesiones aprobadas</h2>${entries || "<p>No constan sesiones clínicas aprobadas.</p>"}<h2>Escalas y puntuaciones</h2>${scaleEntries || "<p>No constan escalas registradas.</p>"}<h2>Documentos registrados</h2>${documentEntries || "<p>No constan documentos registrados.</p>"}<h2>Informes</h2>${reportEntries || "<p>No constan informes guardados.</p>"}<p class="privacy">Documento confidencial que contiene datos de salud.</p>`);
  }
  const healthReportFields = [
    ["sources", "Fuentes y procedimiento"], ["background", "Antecedentes relevantes"],
    ["observation", "Estado clínico y observación"], ["results", "Resultados y cambios documentados"],
    ["integration", "Integración e impresión clínica (revisión profesional obligatoria)"],
    ["conclusions", "Conclusiones (revisión profesional obligatoria)"],
    ["plan", "Plan de seguimiento"], ["limitations", "Limitaciones y alcance"]
  ];
  function healthReportInputs() {
    let panel = document.querySelector("#clinic-health-report-sections");
    if (!panel) {
      panel = document.createElement("div");
      panel.id = "clinic-health-report-sections";
      panel.style.cssText = "display:grid;gap:16px";
      for (const [key,label] of healthReportFields) {
        const wrapper = document.createElement("label");
        wrapper.textContent = label;
        const area = document.createElement("textarea");
        area.id = "clinic-health-" + key;
        area.rows = key === "integration" || key === "conclusions" ? 5 : 4;
        area.style.width = "100%";
        wrapper.append(area);
        panel.append(wrapper);
      }
      els.reportSignature.parentElement.before(panel);
    }
    return Object.fromEntries(healthReportFields.map(([key]) => [key, panel.querySelector("#clinic-health-" + key)]));
  }
  let reportFormBaseline = "";
  let reportDirty = false;
  let reportSaveTimer = null;
  let reportSaveActive = false;
  let reportSaveRequested = false;
  let reportIsOpening = false;
  function reportInputs() {
    return [els.reportType,els.reportRecipient,els.reportPurpose,els.reportStart,els.reportEnd,document.querySelector("#clinic-free-report-title"),document.querySelector("#clinic-free-report-body"),els.reportContext,els.reportEvolution,els.reportInterventions,els.reportCurrent,...Object.values(healthReportInputs())];
  }
  function reportSnapshot() { return JSON.stringify(reportInputs().map(input => [input.id,input.value])); }
  function markReportClean() {
    reportFormBaseline = reportSnapshot(); reportDirty = false;
    const state = document.querySelector("#clinic-report-save-state");
    if (state) state.textContent = els.reportId.value ? "Guardado · borrador recuperable" : "Borrador nuevo · todavía sin guardar";
  }
  function reportSaveState(message) {
    const state = document.querySelector("#clinic-report-save-state");
    if (state) state.textContent = message;
  }
  function reportHasContent() {
    return els.reportType.value === "free" ? !!document.querySelector("#clinic-free-report-body").value.trim() : [els.reportContext, els.reportEvolution, els.reportInterventions, els.reportCurrent, ...Object.values(healthReportInputs())].some(input => input.value.trim());
  }
  function scheduleReportAutoSave() {
    if (reportIsOpening || !currentPatient || !els.reportDialog.open || els.saveReport.disabled) return;
    reportDirty = reportSnapshot() !== reportFormBaseline;
    if (!reportDirty) { reportSaveState("Guardado · sin cambios"); return; }
    reportSaveState("Cambios sin guardar · guardado automático pendiente");
    window.clearTimeout(reportSaveTimer);
    if ((els.reportType.value !== "free" && !els.reportPurpose.value.trim()) || !reportHasContent() || (healthReportSelected() && (!els.reportStart.value || !els.reportEnd.value))) {
      reportSaveState("Cambios pendientes · indica finalidad y periodo para guardar"); return;
    }
    reportSaveTimer = window.setTimeout(() => persistReport("draft", { auto: true }).catch(error => reportSaveState("No se ha guardado: " + error.message)), 3500);
  }
  function healthReportSelected() {
    const active = els.reportType.value === "evolution_health";
    const free = els.reportType.value === "free";
    const freeSection = document.querySelector("#clinic-free-report");
    if (freeSection) { freeSection.hidden = !free; freeSection.style.display = free ? "block" : "none"; }
    const panel = document.querySelector("#clinic-health-report-sections");
    if (panel) { panel.hidden = !active; panel.style.display = active ? "grid" : "none"; }
    if (els.reportContext?.closest("#clinic-report-sheet")) { const sheet = els.reportContext.closest("#clinic-report-sheet"); sheet.hidden = free; sheet.style.display = free ? "none" : ""; }
    if (els.generateReport) { els.generateReport.hidden = free; els.generateReport.style.display = free ? "none" : ""; els.generateReport.textContent = "Descargar Word editable"; }
    const refreshButton = document.querySelector("#clinic-refresh-report-from-history");
    if (refreshButton) { refreshButton.hidden = free; refreshButton.style.display = free ? "none" : ""; }
    if (els.printReport) { els.printReport.hidden = false; els.printReport.style.display = ""; els.printReport.textContent = "Imprimir"; }
    if (els.saveReport) { els.saveReport.hidden = false; els.saveReport.style.display = ""; els.saveReport.textContent = "Guardar borrador"; }
    if (els.approveReport) { els.approveReport.hidden = active; els.approveReport.style.display = active ? "none" : ""; }
    const label = document.querySelector("#clinic-report-current")?.closest("label");
    if (label) label.firstChild.textContent = active ? "Estado actual y objetivos pendientes" : "Situación actual y recomendaciones";
    return active;
  }
  function openReport(report = null) {
    if (!currentPatient) return;
    els.reportId.value = report?.id || "";
    els.reportType.value = report?.report_type || "evolution_health";
    els.reportRecipient.value = report?.recipient || "";
    els.reportPurpose.value = report?.purpose || "";
    els.reportStart.value = report?.period_start || "";
    els.reportEnd.value = report?.period_end || "";
    const content = report?.content || {};
    els.reportContext.value = content.context || "";
    els.reportEvolution.value = content.evolution || "";
    els.reportInterventions.value = content.interventions || "";
    els.reportCurrent.value = content.current || "";
    document.querySelector("#clinic-free-report-title").value = content.free_title || (report?.report_type === "free" ? report.title : "") || "";
    document.querySelector("#clinic-free-report-body").value = content.free_body || "";
    const healthInputs = healthReportInputs();
    healthReportFields.forEach(([key]) => { healthInputs[key].value = content[key] || ""; });
    // New reports start with the documented clinical record; saved drafts are never overwritten on opening.
    if (!report) generateReportDraft();
    reportIsOpening = true;
    const health = healthReportSelected();
    Object.values(healthInputs).forEach((field) => { field.disabled = report?.status === "approved"; });
    for (const id of ["#clinic-free-report-title","#clinic-free-report-body"]) document.querySelector(id).disabled = report?.status === "approved";
    if (health && !els.reportRecipient.value) els.reportRecipient.value = "Profesional sanitario";
    els.reportTitlePreview.textContent = report?.title || reportTypeLabel(els.reportType.value);
    els.reportHeading.textContent = report?.title || "Nuevo informe";
    els.reportMeta.textContent = `${currentPatient.public_code} · ${currentPatient.full_name}`;
    els.reportSignature.textContent = `Carolina Sánchez Girona · ${dateShort.format(new Date())}`;
    els.reportMessage.textContent = report?.status === "approved" ? "Informe aprobado. El contenido está bloqueado." : "";
    const locked = report?.status === "approved";
    [els.reportType, els.reportRecipient, els.reportPurpose, els.reportStart, els.reportEnd, els.reportContext, els.reportEvolution, els.reportInterventions, els.reportCurrent].forEach((field) => { field.disabled = locked; });
    els.generateReport.disabled = locked; els.saveReport.disabled = locked; els.approveReport.disabled = locked;
    const refreshButton = document.querySelector("#clinic-refresh-report-from-history");
    if (refreshButton) refreshButton.disabled = locked;
    window.clearTimeout(reportSaveTimer);
    if (!els.reportDialog.parentElement?.matches("#clinic-patient-dialog")) els.patientDialog.append(els.reportDialog);
    if (!els.reportDialog.open) els.reportDialog.show();
    els.patientForm.hidden = true;
    document.body.classList.add("clinic-report-page-open");
    window.scrollTo({ top: 0, behavior: "auto" });
    markReportClean();
    reportIsOpening = false;
  }
  function closeReportEditor({ force = false } = {}) {
    if (!els.reportDialog.open) return true;
    if (reportSaveActive) { reportSaveState("Guardando borrador… espera antes de salir"); return false; }
    if (!force && (reportDirty || reportSaveRequested)) {
      if (!window.confirm("Hay cambios de informe pendientes de guardar. ¿Quieres salir y descartarlos?")) return false;
    }
    window.clearTimeout(reportSaveTimer);
    els.reportDialog.close();
    els.patientForm.hidden = false;
    document.body.classList.remove("clinic-report-page-open");
    reportDirty = false;
    reportSaveRequested = false;
    window.scrollTo({ top: 0, behavior: "auto" });
    return true;
  }
  function generateReportDraft() {
    if (!currentPatient || els.reportType.value === "free") return;
    const sessions = approvedSessionsInPeriod(currentPatient.id);
    const goals = patientGoals(currentPatient.id);
    const profile = clinicalProfile(currentPatient);
    els.reportTitlePreview.textContent = reportTypeLabel(els.reportType.value);
    els.reportContext.value = [
      profile.reason_for_consultation ? `Motivo de consulta: ${profile.reason_for_consultation}` : "",
      profile.current_problem_history ? `Historia del problema actual: ${profile.current_problem_history}` : "",
      currentPatient.clinical_summary ? `Síntesis clínica: ${currentPatient.clinical_summary}` : "",
      profile.significant_life_events ? `Acontecimientos vitales relevantes: ${profile.significant_life_events}` : "",
      profile.personal_family_context ? `Contexto personal y familiar: ${profile.personal_family_context}` : "",
      profile.social_context ? `Contexto social: ${profile.social_context}` : "",
      profile.academic_work_context ? `Contexto académico o laboral: ${profile.academic_work_context}` : "",
      profile.integrative_formulation ? `Formulación clínica documentada: ${profile.integrative_formulation}` : "",
      profile.diagnoses ? `Diagnósticos registrados: ${profile.diagnoses}` : "",
      profile.diagnostic_hypotheses ? `Hipótesis diagnósticas (no confirmadas): ${profile.diagnostic_hypotheses}` : "",
    ].filter(Boolean).join("\n\n") || "No consta información clínica estructurada suficiente.";
    els.reportEvolution.value = [
      profile.clinical_evolution_summary ? `Evolución clínica registrada: ${profile.clinical_evolution_summary}` : "",
      ...sessions.filter(item => item.evolution_note || item.response_note).map(item =>
        `${dateShort.format(new Date(item.session_date))}: ${[item.evolution_note, item.response_note && `Respuesta observada: ${item.response_note}`].filter(Boolean).join(" | ")}`)
    ].filter(Boolean).join("\n\n");
    els.reportInterventions.value = [
      profile.interventions_summary ? `Intervenciones registradas: ${profile.interventions_summary}` : "",
      ...sessions.filter(item => item.intervention_note).map(item => `${dateShort.format(new Date(item.session_date))}: ${item.intervention_note}`)
    ].filter(Boolean).join("\n\n");
    const activeGoals = goals.map((goal) => goal.title).join("; ");
    els.reportCurrent.value = [
      currentPatient.next_session_focus ? `Focos clínicos pendientes: ${currentPatient.next_session_focus}` : "",
      activeGoals ? `Objetivos activos: ${activeGoals}.` : "",
      profile.therapeutic_goals ? `Objetivos terapéuticos: ${profile.therapeutic_goals}` : "",
      profile.treatment_plan ? `Plan terapéutico: ${profile.treatment_plan}` : "",
    ].filter(Boolean).join("\n\n");
    if (healthReportSelected()) {
      const h = healthReportInputs();
      const dated = (note, item) => note ? dateShort.format(new Date(item.session_date)) + ": " + note : "";
      h.sources.value = sessions.length ? sessions.length + " sesiones aprobadas entre " + dateShort.format(new Date(sessions[0].session_date)) + " y " + dateShort.format(new Date(sessions[sessions.length - 1].session_date)) + ". Fuentes: anotaciones clínicas aprobadas y ficha estructurada." : "No constan sesiones aprobadas en el periodo seleccionado.";
      h.background.value = [
        profile.current_problem_history ? `Historia del problema: ${profile.current_problem_history}` : "",
        profile.psychological_psychiatric_history ? `Antecedentes psicológicos y psiquiátricos: ${profile.psychological_psychiatric_history}` : "",
        profile.medical_history ? `Antecedentes médicos: ${profile.medical_history}` : "",
        profile.family_history ? `Antecedentes familiares: ${profile.family_history}` : "",
        currentPatient.clinical_summary || ""
      ].filter(Boolean).join("\n\n") || "[Completar antecedentes relevantes si procede]";
      h.observation.value = [
        profile.clinical_examination ? `Exploración clínica: ${profile.clinical_examination}` : "",
        profile.clinical_observations ? `Observaciones clínicas registradas: ${profile.clinical_observations}` : "",
        ...sessions.map(item => dated(item.response_note, item)).filter(Boolean)
      ].filter(Boolean).join("\n\n") || "[Completar observaciones relevantes del estado actual]";
      h.results.value = [
        profile.psychometric_assessment ? `Evaluación psicométrica documentada: ${profile.psychometric_assessment}` : "",
        profile.neuropsychological_assessment ? `Evaluación neuropsicológica documentada: ${profile.neuropsychological_assessment}` : ""
      ].filter(Boolean).join("\n\n") || "[Completar únicamente con resultados y medidas verificables; no constan resultados estructurados en la ficha]";
      h.integration.value = "";
      h.conclusions.value = "";
      h.plan.value = [
        profile.treatment_plan ? `Plan terapéutico: ${profile.treatment_plan}` : "",
        profile.therapeutic_goals ? `Objetivos terapéuticos: ${profile.therapeutic_goals}` : "",
        currentPatient.next_session_focus ? `Foco de próxima sesión: ${currentPatient.next_session_focus}` : ""
      ].filter(Boolean).join("\n\n") || "[Completar el plan si está documentado]";
      h.limitations.value = "Este borrador sintetiza únicamente los registros aprobados incluidos en el periodo. La ausencia de una medición estandarizada no permite cuantificar el cambio clínico.";
      els.reportRecipient.value ||= "Profesional sanitario";
    }
    els.reportMessage.textContent = `Borrador generado a partir de ${sessions.length} sesión(es) aprobada(s) y de la ficha clínica estructurada. Revísalo antes de aprobar.`;
  }
  function downloadHealthReportWord() {
    if (!currentPatient || !window.ClinicWordExport?.download) throw new Error("No se ha cargado el generador de Word. Actualiza la página y vuelve a intentarlo.");
    const h = healthReportInputs();
    if (!els.reportPurpose.value.trim()) throw new Error("Indica la finalidad clínica del informe antes de descargarlo.");
    if (els.reportStart.value && els.reportEnd.value && els.reportStart.value > els.reportEnd.value) throw new Error("El periodo seleccionado no es válido.");
    if (healthReportSelected() && (!els.reportStart.value || !els.reportEnd.value)) throw new Error("Selecciona un periodo de seguimiento para este tipo de informe.");
    const isHealthcare = healthReportSelected();
    const additional = isHealthcare ? Object.fromEntries(healthReportFields.map(([key]) => [key, h[key].value])) : {};
    const sections = {
      context: els.reportContext.value,
      interventions: els.reportInterventions.value,
      observation: els.reportCurrent.value,
      plan: els.reportCurrent.value,
      ...additional
    };
    const evolution = els.reportEvolution.value.trim();
    if (evolution) sections.interventions = [sections.interventions, "Evolución cronológica documentada:\n" + evolution].filter(Boolean).join("\n\n");
    if (isHealthcare && els.reportCurrent.value.trim()) sections.plan = [sections.plan, els.reportCurrent.value].filter(Boolean).join("\n\n");
    window.ClinicWordExport.download({
      type: els.reportType.value, title: reportTypeLabel(els.reportType.value),
      identity: { name: currentPatient.full_name, code: currentPatient.public_code, birth: currentPatient.birth_date || "" },
      period: [els.reportStart.value, els.reportEnd.value].filter(Boolean).join(" a ") || "No especificado",
      purpose: els.reportPurpose.value.trim(), recipient: els.reportRecipient.value.trim() || "Profesional sanitario",
      professional: "Carolina Sánchez Girona · Psicóloga General Sanitaria y Neuropsicóloga",
      license: "", sections
    });
    els.reportMessage.textContent = "Archivo Word descargado como BORRADOR. Modifica los apartados clínicos en Word. Los cambios realizados fuera de Gestión Clínica no se sincronizan con la historia.";
  }
  function reportPayload(status) {
    const sessions = approvedSessionsInPeriod(currentPatient.id);
    return {
      patient_id: currentPatient.id, report_type: els.reportType.value,
      title: els.reportType.value === "free" ? (document.querySelector("#clinic-free-report-title").value.trim() || "Informe clínico") : reportTypeLabel(els.reportType.value), recipient: els.reportRecipient.value.trim() || null,
      purpose: els.reportPurpose.value.trim() || null, period_start: els.reportStart.value || null,
      period_end: els.reportEnd.value || null,
      content: { free_title: document.querySelector("#clinic-free-report-title").value.trim(), free_body: document.querySelector("#clinic-free-report-body").value.trim(), context: els.reportContext.value.trim(), evolution: els.reportEvolution.value.trim(), interventions: els.reportInterventions.value.trim(), current: els.reportCurrent.value.trim(), ...(healthReportSelected() ? Object.fromEntries(healthReportFields.map(([key]) => [key, healthReportInputs()[key].value.trim()])) : {}) },
      included_session_ids: sessions.map((item) => item.id), status,
      approved_at: status === "approved" ? new Date().toISOString() : null, updated_at: new Date().toISOString(),
    };
  }
  async function persistReport(status, { auto = false } = {}) {
    if (reportSaveActive) { reportSaveRequested = true; if (!auto) throw new Error("Se está guardando el borrador. Espera unos segundos."); return; }
    if (auto && ((els.reportType.value !== "free" && !els.reportPurpose.value.trim()) || !reportHasContent())) return;
    if (els.reportId.value && clinicalReports.some(item => item.id === els.reportId.value && item.status === "approved")) throw new Error("El informe aprobado no se puede sobrescribir.");
    if (auto && healthReportSelected() && (!els.reportStart.value || !els.reportEnd.value || els.reportStart.value > els.reportEnd.value)) return;
    if (auto && !reportDirty) return;
    if (!currentPatient) return;
    const savingSnapshot = reportSnapshot();
    if (status === "approved" && healthReportSelected()) {
      const h = healthReportInputs();
      if (!els.reportPurpose.value.trim() || !els.reportRecipient.value.trim() || !els.reportStart.value || !els.reportEnd.value) throw new Error("Indica finalidad, destinatario y periodo antes de aprobar.");
      if (els.reportStart.value > els.reportEnd.value) throw new Error("El periodo de fechas no es válido.");
      if (!h.integration.value.trim() || !h.conclusions.value.trim()) throw new Error("Revisa y redacta expresamente la integración y las conclusiones antes de aprobar.");
      if (Object.values(h).some(x => /\[completar/i.test(x.value))) throw new Error("Hay apartados pendientes de completar.");
    }
    if (status === "approved" && !reportHasContent()) throw new Error("El informe no contiene información suficiente para aprobarlo.");
    els.reportMessage.textContent = status === "approved" ? "Aprobando informe…" : "Guardando borrador…";
    const payload = reportPayload(status);
    reportSaveActive = true;
    let savedSuccessfully = false;
    try {
      if (auto) reportSaveState("Guardando borrador…");
      const rows = els.reportId.value
        ? await rest(`clinical_reports?id=eq.${encodeURIComponent(els.reportId.value)}&select=*`, { method: "PATCH", headers: { Prefer: "return=representation" }, body: JSON.stringify(payload) })
        : await rest("clinical_reports?select=*", { method: "POST", headers: { Prefer: "return=representation" }, body: JSON.stringify(payload) });
      const saved = rows?.[0]; if (!saved) throw new Error("No se ha podido guardar el informe.");
      savedSuccessfully = true;
      clinicalReports = [saved, ...clinicalReports.filter((item) => item.id !== saved.id)];
      els.reportId.value = saved.id;
      renderReports(currentPatient);
      if (reportSnapshot() === savingSnapshot) markReportClean();
      else { reportDirty = true; reportSaveState("Hay cambios posteriores pendientes de guardar"); }
      els.reportMessage.textContent = auto ? "" : "Borrador guardado en la historia clínica.";
    } finally {
      reportSaveActive = false;
      const needsAnotherSave = savedSuccessfully && (reportSaveRequested || (auto && reportDirty));
      reportSaveRequested = false;
      if (needsAnotherSave && reportDirty) scheduleReportAutoSave();
    }
  }
  function printCurrentReport() {
    if (!currentPatient) return;
    if (els.reportType.value === "free") {
      const title = document.querySelector("#clinic-free-report-title").value.trim() || "Informe clínico";
      const body = document.querySelector("#clinic-free-report-body").value.trim();
      if (!body) throw new Error("Redacta el informe antes de imprimirlo.");
      printableWindow(title, `<header><p>Carolina Sánchez Girona · Psicóloga General Sanitaria y Neuropsicóloga · Col. 24892</p><h1>${escapeHtml(title)}</h1><p class="meta">Paciente: ${escapeHtml(currentPatient.full_name)} · Código: ${escapeHtml(currentPatient.public_code)} · Fecha: ${escapeHtml(dateShort.format(new Date()))}</p></header><div class="text">${escapeHtml(body)}</div><div class="signature"><p>Carolina Sánchez Girona</p></div><p class="privacy">Documento confidencial que contiene datos de salud.</p>`);
      return;
    }
    const section = (title, value) => value.trim() ? `<h2>${title}</h2><div class="text">${escapeHtml(value)}</div>` : "";
    printableWindow(els.reportTitlePreview.textContent, `<header><p>Carolina Sánchez Girona · Psicóloga General Sanitaria y Neuropsicóloga</p><h1>${escapeHtml(els.reportTitlePreview.textContent)}</h1><p class="meta">Paciente: ${escapeHtml(currentPatient.full_name)} · Código: ${escapeHtml(currentPatient.public_code)}<br>Destinatario: ${escapeHtml(els.reportRecipient.value || "No especificado")} · Finalidad: ${escapeHtml(els.reportPurpose.value || "Asistencial")}<br>Fecha: ${escapeHtml(dateShort.format(new Date()))}</p></header>${section("Motivo y contexto", els.reportContext.value)}${section("Evolución clínica", els.reportEvolution.value)}${section("Intervenciones realizadas", els.reportInterventions.value)}${section(healthReportSelected() ? "Estado actual y objetivos pendientes" : "Situación actual y recomendaciones", els.reportCurrent.value)}${healthReportSelected() ? healthReportFields.map(([key,label]) => section(label, healthReportInputs()[key].value)).join("") : ""}<div class="signature"><p>Carolina Sánchez Girona</p></div><p class="privacy">Documento confidencial que contiene datos de salud.</p>`);
  }
  function renderReports(patient) {
    els.patientReports.replaceChildren();
    const reports = clinicalReports.filter((item) => item.patient_id === patient.id);
    if (!reports.length) { els.patientReports.append(create("p", "clinic-empty-inline", "Todavía no hay informes guardados.")); return; }
    reports.forEach((report) => {
      const row = create("article"); const info = create("div");
      info.append(create("strong", "", report.title), create("span", "", `${dateShort.format(new Date(report.created_at))} · ${report.status === "approved" ? "Aprobado" : "Borrador"}`));
      const button = create("button", "clinic-secondary", report.status === "approved" ? "Ver / imprimir" : "Continuar");
      button.type = "button"; button.addEventListener("click", () => openReport(report));
      row.append(info, button); els.patientReports.append(row);
    });
  }

  function markerValues(container) {
    return Array.from(container.querySelectorAll('input[type="checkbox"]:checked')).map((input) => input.value);
  }
  function setMarkerValues(container, values = []) {
    container.querySelectorAll('input[type="checkbox"]').forEach((input) => { input.checked = values.includes(input.value); });
  }
  function evolutionValues() {
    return Object.fromEntries(Array.from(document.querySelectorAll("[data-evolution]")).map((select) => [select.dataset.evolution, select.value]));
  }
  function setEvolutionValues(values = {}) {
    document.querySelectorAll("[data-evolution]").forEach((select) => { select.value = values[select.dataset.evolution] || "not_assessed"; });
  }
  function renderSessionGoals(patientId, selected = []) {
    els.sessionGoals.replaceChildren();
    const goals = patientGoals(patientId);
    if (!goals.length) {
      els.sessionGoals.append(create("p", "clinic-empty-inline", "Todavía no hay objetivos activos."));
      return;
    }
    goals.forEach((goal) => {
      const label = create("label");
      const input = create("input");
      input.type = "checkbox";
      input.value = goal.id;
      input.checked = selected.includes(goal.id);
      label.append(input, document.createTextNode(goal.title));
      els.sessionGoals.append(label);
    });
  }


  function timelineItems(patient) {
    const items = [];
    patientAppointments(patient.id).forEach((x) => items.push({ date: x.starts_at, type: "Cita", text: statusLabel(x.status) }));
    patientAttendance(patient.id).forEach((x) => items.push({
      date: x.visit_date + "T" + x.visit_time,
      type: "Asistencia · Creu Blava",
      text: attendanceLabel(x.attendance_status) + (x.attendance_note ? " · " + x.attendance_note : ""),
    }));
    patientExternalVisits(patient.id).filter((x) => x.visit_date).forEach((x) => items.push({
      date: `${x.visit_date}T${x.visit_time}`,
      type: "Visita externa",
      text: `${x.external_provider} · ${externalCenterLabel(x.center)} · ${x.insurance_provider}`,
    }));
    patientSessions(patient.id).forEach((x) => items.push({ date: x.session_date, type: "Sesión", text: `${x.status === "approved" ? "Aprobada" : "Borrador"} · sesión ${x.session_number || ""}` }));
    patientExercises(patient.id).forEach((x) => items.push({ date: x.sent_at || x.created_at, type: "Ejercicio", text: `${x.title} · ${x.email_status === "sent" ? "enviado" : x.status === "assigned" ? "publicado en Mi espacio" : "preparado"}` }));
    // Each patient-shared delivery is a separate, date-stamped history event.
    // Drafts and unvalidated professional conclusions never appear here.
    exerciseResponseEvents.filter(event => event.patient_id === patient.id).forEach(event => {
      items.push({ date: event.shared_at, type: "Formulario cumplimentado",
        text: (event.title || "Ejercicio") + " · entrega del paciente pendiente de revisión clínica" });
    });
    clinicalReports.filter((x) => x.patient_id === patient.id).forEach((x) => items.push({ date: x.approved_at || x.created_at, type: "Informe", text: `${x.title} · ${x.status === "approved" ? "aprobado" : "borrador"}` }));
    clinicalDocuments.filter((x) => x.patient_id === patient.id).forEach((x) => items.push({ date: x.document_date || x.created_at, type: "Documento", text: x.title }));
    scaleMeasurements.filter((x) => x.patient_id === patient.id).forEach((x) => items.push({ date: x.measured_at, type: "Escala", text: `${x.instrument}${x.total_score !== null && x.total_score !== undefined ? `: ${x.total_score}` : ""}` }));
    return items.sort((a, b) => new Date(b.date) - new Date(a.date));
  }
  function renderTimeline(patient) {
    els.patientTimeline.replaceChildren();
    const items = timelineItems(patient);
    if (!items.length) { els.patientTimeline.append(create("p", "clinic-empty-inline", "Todavía no hay actividad clínica.")); return; }
    items.forEach((item) => {
      const row = create("article", "clinic-timeline-item");
      row.append(create("time", "", dateShort.format(new Date(item.date))), create("strong", "", item.type), create("span", "", item.text));
      els.patientTimeline.append(row);
    });
  }
  function documentCategoryLabel(category) {
    return ({
      intervention_plan: "Plan de intervención",
      information_notice: "Circular informativa",
      relaxation_audio: "Audio de relajación",
      external_report: "Informe externo",
      referral: "Derivación",
      consent: "Consentimiento",
      test_result: "Resultado de prueba",
      attendance: "Justificante",
      other: "Otro"
    })[category] || "Documento";
  }


  async function refreshClinicalFileNotices() {
    clinicalDocumentEmailNotices = await rest(
      "clinical_document_email_notices?select=document_id,shared_at,status,sent_at,claimed_at,error_code&order=claimed_at.desc&limit=1000"
    ) || [];
    if (currentPatient) renderDocuments(currentPatient);
  }

  async function sendClinicalFileNotice(docId, retry = false) {
    let feedback = "El archivo ya está disponible en Mi espacio.";
    try {
      const response = await fetch(SUPABASE_URL + "/functions/v1/notify-clinical-file", {
        method: "POST",
        headers: { apikey: KEY, Authorization: "Bearer " + session.access_token, "Content-Type": "application/json" },
        body: JSON.stringify({ document_id: docId, retry }),
      });
      const data = await response.json().catch(() => ({}));
      if (response.ok && (data.status === "sent" || data.already_sent)) {
        feedback = "Archivo compartido. Brevo ha aceptado el correo. La entrega todavía no está confirmada.";
      } else if (response.ok && data.status === "sending") {
        feedback = "Archivo compartido. El aviso por correo está en proceso, sin confirmación de entrega.";
      } else {
        feedback = "Archivo compartido. Aviso por correo no enviado: " +
          (data.error || "servicio temporalmente no disponible.") +
          " Puedes reintentarlo desde la ficha.";
      }
    } catch {
      feedback = "Archivo compartido. No se ha podido comprobar el envío del correo. Consulta el estado antes de reintentar.";
    }
    try { await refreshClinicalFileNotices(); } catch { /* Sharing is preserved if mail history is unavailable. */ }
    els.patientMessage.textContent = feedback;
    return feedback;
  }

  async function setPatientDocumentSharing(doc, share) {
    if (!currentPatient || currentPatient.id !== doc.patient_id) throw new Error("Paciente no válido.");
    if (share && !window.confirm(`¿Publicar «${doc.title}» para este paciente en Mi espacio? Comprueba que el documento y su destinatario son correctos.`)) return;
    if (!share && !window.confirm(`¿Retirar el acceso de este paciente a «${doc.title}»? Las copias ya descargadas no se pueden retirar.`)) return;
    const now = new Date().toISOString();
    const rows = await rest("clinical_documents?id=eq." + encodeURIComponent(doc.id) + "&patient_id=eq." + encodeURIComponent(doc.patient_id) + "&select=*", {
      method: "PATCH",
      headers: { Prefer: "return=representation" },
      body: JSON.stringify(share
        ? { shared_at: now, share_revoked_at: null }
        : { share_revoked_at: now })
    });
    if (!Array.isArray(rows) || rows.length !== 1) throw new Error("No se ha podido actualizar el acceso.");
    const index = clinicalDocuments.findIndex(item => item.id === doc.id);
    if (index >= 0) clinicalDocuments[index] = rows[0];
    renderDocuments(currentPatient);
    if (share) await sendClinicalFileNotice(doc.id);
    else els.patientMessage.textContent = "Acceso retirado de Mi espacio. Las copias descargadas anteriormente no pueden revocarse.";
  }

  async function deletePatientDocument(doc) {
    if (!currentPatient || currentPatient.id !== doc.patient_id) throw new Error("Paciente no válido.");
    const label = doc.title || doc.file_name || "este documento";
    if (!window.confirm(`¿Eliminar «${label}» de la ficha clínica y de Mi espacio? Esta acción no se puede deshacer. Conserva cualquier documentación cuya custodia sea obligatoria.`)) return false;
    const filePath = String(doc.file_path || "");
    if (!filePath || !filePath.startsWith(doc.patient_id + "/")) throw new Error("Ruta de archivo no válida. No se ha eliminado nada.");
    // Remove the private object before its database metadata. If storage rejects deletion,
    // preserve the clinical record and report the error instead of hiding it in the UI.
    const storageResponse = await fetch(`${SUPABASE_URL}/storage/v1/object/clinical-documents`, {
      method: "DELETE",
      headers: authHeaders(),
      body: JSON.stringify({ prefixes: [filePath] })
    });
    if (!storageResponse.ok && storageResponse.status !== 404) {
      const payload = await storageResponse.json().catch(() => ({}));
      throw new Error(payload.message || payload.error || "No se ha podido eliminar el archivo del almacenamiento. No se ha modificado su ficha.");
    }
    let removed;
    try {
      removed = await rest("clinical_documents?id=eq." + encodeURIComponent(doc.id) +
        "&patient_id=eq." + encodeURIComponent(doc.patient_id) + "&select=id", {
        method: "DELETE",
        headers: { Prefer: "return=representation" }
      });
    } catch (error) {
      throw new Error("El archivo se ha retirado del almacenamiento, pero no se pudo borrar su registro clínico. Contacta con soporte para completar la operación. " + (error.message || ""));
    }
    if (!Array.isArray(removed) || removed.length !== 1) {
      throw new Error("El archivo se ha retirado del almacenamiento, pero no se confirmó el borrado del registro. Actualiza la ficha y verifica su estado.");
    }
    clinicalDocuments = clinicalDocuments.filter(item => item.id !== doc.id);
    renderDocuments(currentPatient);
    els.patientMessage.textContent = "Documento eliminado de la ficha y del almacenamiento.";
    return true;
  }

  function renderDocuments(patient) {
    els.patientDocuments.replaceChildren();
    const docs = clinicalDocuments.filter((item) => item.patient_id === patient.id);
    if (!docs.length) { els.patientDocuments.append(create("p", "clinic-empty-inline", "Todavía no hay archivos.")); return; }
    docs.forEach((doc) => {
      const isShared = Boolean(doc.shared_at && !doc.share_revoked_at);
      const notice = isShared ? clinicalDocumentEmailNotices.find(item => item.document_id === doc.id && new Date(item.shared_at).getTime() === new Date(doc.shared_at).getTime()) : null;
      const row = create("article");
      const info = create("div");
      info.append(
        create("strong", "", doc.title),
        create("span", "", `${documentCategoryLabel(doc.category)} · ${doc.file_name} · ${dateShort.format(new Date(doc.document_date || doc.created_at))}`),
        create("span", "clinic-material-state" + (isShared ? " opened" : ""), isShared ? "Compartido en Mi espacio" : "Solo archivo clínico")
      );
      if (isShared) {
        if (!String(patient.email || "").trim()) {
          const warning = create("span", "clinic-material-state", "No se puede enviar el aviso: falta el correo en los datos del paciente.");
          warning.setAttribute("role", "status");
          info.append(warning);
        }
        const noticeLabels = {
          sending: "Aviso en proceso · entrega sin confirmar",
          sent: "Aceptado por Brevo · entrega sin confirmar",
          delivered: "Correo entregado al servidor destinatario",
          failed: "Aviso no enviado · comprueba el error",
          bounced: "Correo rechazado por el destinatario",
          blocked: "Correo bloqueado por el proveedor"
        };
        const label = notice?.status === "failed" && notice.error_code === "missing_email"
          ? "Aviso no enviado: faltaba el correo del paciente"
          : notice ? (noticeLabels[notice.status] || "Estado del correo no disponible") : "Sin aviso por correo";
        const stamp = notice?.delivered_at || notice?.sent_at || notice?.claimed_at;
        const dated = stamp && !Number.isNaN(Date.parse(stamp)) ? " · " + new Date(stamp).toLocaleString("es-ES", { dateStyle: "short", timeStyle: "short" }) : "";
        const state = create("span", "clinic-material-state", label + dated);
        state.title = notice?.status === "delivered"
          ? "Confirmación de recepción por el servidor de destino. No garantiza que el paciente haya leído el mensaje."
          : notice?.status === "sent"
          ? "Brevo ha aceptado el mensaje, pero todavía no existe confirmación de entrega."
          : notice?.status === "failed" ? "El envío no ha sido aceptado correctamente. Puedes reintentarlo." : label;
        info.append(state);
      }
      const actions = create("div", "clinic-material-row-actions");
      const openButton = create("button", "clinic-secondary", "Abrir");
      openButton.type = "button";
      openButton.addEventListener("click", async () => {
        try {
          const response = await fetch(`${SUPABASE_URL}/storage/v1/object/authenticated/clinical-documents/${doc.file_path}`, { headers: authHeaders() });
          if (!response.ok) throw new Error("No se ha podido descargar el documento.");
          const url = URL.createObjectURL(await response.blob());
          const popup = window.open(url, "_blank");
          if (popup) popup.opener = null;
          setTimeout(() => URL.revokeObjectURL(url), 60000);
        } catch (error) { els.patientMessage.textContent = error.message; }
      });
      const shareButton = create("button", "clinic-secondary", isShared ? "Retirar acceso" : "Compartir con paciente");
      shareButton.type = "button";
      shareButton.addEventListener("click", async () => {
        shareButton.disabled = true;
        try { await setPatientDocumentSharing(doc, !isShared); }
        catch (error) { els.patientMessage.textContent = error.message || "No se ha podido actualizar el acceso."; }
        finally { shareButton.disabled = false; }
      });
      actions.append(openButton, shareButton);
      const summaryOnly = /^objetivos? terap[eé]uticos?$/i.test(String(doc.title || "").trim());
      if (doc.mime_type === "application/pdf" && doc.category === "intervention_plan" && !summaryOnly) {
        const form = create("button", "clinic-secondary", "Crear formulario de este PDF");
        form.type = "button";
        form.title = "Prepara preguntas digitales vinculadas al PDF original. No lo envía automáticamente.";
        form.addEventListener("click", () => {
          let feedback = row.querySelector(".clinic-form-editor-feedback");
          if (!feedback) {
            feedback = create("p", "clinic-form-editor-feedback");
            feedback.setAttribute("role", "status");
            feedback.setAttribute("aria-live", "polite");
            row.append(feedback);
          }
          feedback.textContent = "";
          try {
            convertPatientPdfToInteractiveForm(doc);
            if (!els.exerciseDialog?.open) {
              feedback.textContent = "No se ha abierto un borrador. Comprueba si ya hay un formulario publicado para este PDF en «Materiales entre sesiones».";
            }
          } catch (error) {
            console.error("No se pudo abrir el editor de formularios", error);
            feedback.textContent = "No se ha podido abrir el editor. Actualiza el admin y vuelve a intentarlo.";
          }
        });
        actions.append(form);
      }
      if (isShared) {
        const whatsappButton = create("button", "clinic-secondary", "Compartir por WhatsApp");
        whatsappButton.type = "button";
        whatsappButton.title = "Abre WhatsApp Web con un mensaje neutro y el enlace privado de acceso a Mi espacio. No adjunta el PDF automáticamente.";
        whatsappButton.addEventListener("click", () => {
          const digits = String(patient.phone || "").replace(/\D/g, "");
          let phone = digits;
          if (phone.startsWith("0034") && phone.length === 13) phone = phone.slice(2);
          if (phone.length === 9) phone = "34" + phone;
          if (!/^\d{11,15}$/.test(phone)) {
            els.patientMessage.textContent = "El teléfono del paciente no tiene un formato válido para WhatsApp. Revisa el número en su ficha, incluido el prefijo internacional si no es español.";
            return;
          }
          if (!window.confirm("¿Preparar un WhatsApp para el teléfono terminado en " + phone.slice(-3) + "? Verifica el destinatario y su consentimiento. Tendrás que pulsar Enviar en WhatsApp.")) return;
          const portalUrl = window.location.origin + "/mi-espacio";
          const message = "Hola, tienes un documento disponible en tu espacio privado. Puedes acceder aquí: " + portalUrl;
          const link = "https://wa.me/" + phone + "?text=" + encodeURIComponent(message);
          // Navigate synchronously from the click to avoid popup blockers.
          // WhatsApp does not allow third-party sites to send messages automatically.
          const anchor = document.createElement("a");
          anchor.href = link;
          anchor.target = "_blank";
          anchor.rel = "noopener noreferrer";
          document.body.append(anchor);
          anchor.click();
          anchor.remove();
          els.patientMessage.textContent = "Se ha preparado el mensaje en WhatsApp. Revisa la conversación y pulsa Enviar. El PDF permanece en Mi espacio y no se adjunta al chat.";
        });
        actions.append(whatsappButton);
      }
      if (isShared && (!notice || notice.status === "failed")) {
        const notify = create("button", "clinic-secondary", notice?.status === "failed" ? "Reintentar aviso" : "Enviar aviso");
        notify.type = "button";
        notify.addEventListener("click", async () => {
          if (!window.confirm("¿Enviar un aviso neutro por correo? No incluirá archivos, títulos ni información clínica.")) return;
          notify.disabled = true;
          await sendClinicalFileNotice(doc.id, notice?.status === "failed");
        });
        actions.append(notify);
      }
      const deleteButton = create("button", "clinic-secondary clinic-document-delete", "Eliminar documento");
      deleteButton.type = "button";
      deleteButton.addEventListener("click", async () => {
        deleteButton.disabled = true;
        let status = row.querySelector(".clinic-document-delete-status");
        if (!status) {
          status = create("p", "clinic-document-delete-status");
          status.setAttribute("role", "status");
          row.append(status);
        }
        status.textContent = "";
        try { await deletePatientDocument(doc); }
        catch (error) {
          status.textContent = error.message || "No se ha podido eliminar el documento.";
          els.patientMessage.textContent = status.textContent;
        }
        finally { deleteButton.disabled = false; }
      });
      actions.append(deleteButton);
      row.append(info, actions);
      els.patientDocuments.append(row);
    });
  }

  const PATIENT_FILE_MAX_BYTES = 25 * 1024 * 1024;
  const PATIENT_FILE_MIME = {
    pdf: "application/pdf",
    jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png",
    docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    mp3: "audio/mpeg", m4a: "audio/mp4", wav: "audio/wav",
    ogg: "audio/ogg", webm: "audio/webm"
  };

  let documentUploadActive = false;

  async function uploadDocument(event) {
    event.preventDefault();
    if (documentUploadActive || !currentPatient) return;
    const patientId = currentPatient.id;
    const files = Array.from(els.documentFile.files || []);
    if (!files.length) throw new Error("Selecciona al menos un archivo.");
    const entries = files.map(file => {
      if (file.size <= 0 || file.size > PATIENT_FILE_MAX_BYTES) throw new Error(`«${file.name}»: debe ocupar entre 1 byte y 25 MB.`);
      const extension = file.name.split(".").pop()?.toLowerCase() || "";
      const mime = PATIENT_FILE_MIME[extension];
      if (!mime) throw new Error(`«${file.name}»: formato no admitido. Usa PDF, DOCX, imagen o audio MP3/M4A/WAV/OGG/WEBM.`);
      return { file, mime };
    });
    const share = Boolean(els.documentShare?.checked);
    const metadata = {
      patient_id: patientId,
      category: els.documentCategory.value,
      document_date: els.documentDate.value || null,
      notes: els.documentNotes.value.trim() || null,
      patient_note: els.documentPatientNote.value.trim() || null
    };
    if (share && !window.confirm(`¿Compartir ${files.length === 1 ? "este documento" : "estos " + files.length + " documentos"} con este paciente en Mi espacio? Se enviará un aviso por archivo. Revisa que todos pertenecen a este paciente.\n\n${files.map(file => file.name).join("\n")}`)) return;

    documentUploadActive = true;
    const controls = Array.from(els.documentForm.querySelectorAll("input, select, textarea, button")).filter(control => !control.disabled);
    controls.forEach(control => { control.disabled = true; });
    const saved = [];
    const failed = [];
    try {
      for (const [index, { file, mime }] of entries.entries()) {
        els.documentMessage.textContent = `Subiendo documento ${index + 1} de ${files.length}: ${file.name}…`;
        const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_").slice(-140);
        const path = `${patientId}/${crypto.randomUUID()}-${safeName}`;
        try {
          const upload = await fetch(`${SUPABASE_URL}/storage/v1/object/clinical-documents/${path}`, {
            method: "POST",
            headers: { apikey: KEY, Authorization: `Bearer ${session.access_token}`, "Content-Type": mime, "x-upsert": "false" },
            body: file
          });
          if (!upload.ok) throw new Error((await upload.json().catch(() => ({}))).message || "No se ha podido subir el archivo.");
          let rows;
          try {
            rows = await rest("clinical_documents?select=*", {
              method: "POST",
              headers: { Prefer: "return=representation" },
              body: JSON.stringify({
                ...metadata,
                title: file.name,
                file_path: path,
                file_name: file.name,
                mime_type: mime,
                file_size: file.size,
                shared_at: share ? new Date().toISOString() : null
              })
            });
            if (!rows?.[0]?.id) throw new Error("No se pudo confirmar el registro del archivo.");
          } catch (error) {
            // Reconcile an ambiguous POST before deleting its private object:
            // a network failure can occur after the database has committed.
            let existing;
            try {
              existing = await rest("clinical_documents?patient_id=eq." + encodeURIComponent(patientId) +
                "&file_path=eq." + encodeURIComponent(path) + "&select=*");
            } catch {
              throw new Error("No se pudo confirmar el registro. Comprueba la ficha antes de volver a seleccionarlo.");
            }
            if (Array.isArray(existing) && existing.length === 1 && existing[0]?.id) {
              rows = existing;
            } else if (Array.isArray(existing) && existing.length === 0) {
              const cleanup = await fetch(`${SUPABASE_URL}/storage/v1/object/clinical-documents/${path}`, { method: "DELETE", headers: authHeaders() }).catch(() => null);
              if (!cleanup || (!cleanup.ok && cleanup.status !== 404)) throw new Error("No se pudo registrar ni confirmar la retirada del archivo privado. Contacta con soporte.");
              throw new Error("No se pudo registrar el archivo; se ha retirado del almacenamiento.");
            } else {
              throw new Error("No se pudo confirmar el registro. Comprueba la ficha antes de volver a seleccionarlo.");
            }
          }
          clinicalDocuments.unshift(rows[0]);
          saved.push(rows[0]);
        } catch (error) {
          failed.push(`«${file.name}»: ${error.message || "No se pudo guardar."}`);
        }
      }

      if (currentPatient?.id === patientId) {
        renderDocuments(currentPatient);
        renderTimeline(currentPatient);
      }
      for (const doc of saved) {
        if (share) await sendClinicalFileNotice(doc.id);
      }
      const result = `${saved.length} de ${files.length} documentos guardados` +
        (share ? " en Mi espacio y la historia clínica. Consulta el estado de cada aviso en la ficha." : " solo en la historia clínica.");
      if (currentPatient?.id === patientId) els.patientMessage.textContent = result;
      els.documentFile.value = "";
      if (failed.length) {
        els.documentMessage.textContent = `${result} No confirmados (${failed.length}): ${failed.join(" · ")}. Comprueba la ficha y selecciona únicamente los archivos pendientes para evitar duplicados.`;
      } else {
        els.documentDialog.close();
      }
    } finally {
      controls.forEach(control => { control.disabled = false; });
      documentUploadActive = false;
    }
  }
  function renderScales(patient) {
    els.patientScales.replaceChildren();
    const rows = scaleMeasurements.filter((item) => item.patient_id === patient.id).sort((a, b) => new Date(b.measured_at) - new Date(a.measured_at));
    if (!rows.length) { els.patientScales.append(create("p", "clinic-empty-inline", "No hay mediciones.")); return; }
    rows.forEach((item) => {
      const row = create("article"); const info = create("div");
      info.append(create("strong", "", `${item.instrument}${item.total_score !== null && item.total_score !== undefined ? ` · ${item.total_score}` : ""}`), create("span", "", `${dateShort.format(new Date(item.measured_at + "T12:00:00"))}${item.interpretation ? ` · ${item.interpretation}` : ""}`));
      row.append(info); els.patientScales.append(row);
    });
  }
  async function saveScale(event) {
    event.preventDefault(); if (!currentPatient) return;
    els.scaleMessage.textContent = "Guardando medición…";
    const rows = await rest("clinical_scale_measurements?select=*", { method: "POST", headers: { Prefer: "return=representation" }, body: JSON.stringify({ patient_id: currentPatient.id, instrument: els.scaleInstrument.value.trim(), measured_at: els.scaleDate.value, total_score: els.scaleScore.value === "" ? null : Number(els.scaleScore.value), interpretation: els.scaleInterpretation.value.trim() || null, notes: els.scaleNotes.value.trim() || null }) });
    if (!rows?.[0]) throw new Error("No se ha podido guardar la medición.");
    scaleMeasurements.unshift(rows[0]); renderScales(currentPatient); renderTimeline(currentPatient); els.scaleDialog.close();
  }
  function toggleDictation() {
    if (isDictating) { speechRecognition?.stop(); return; }
    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Recognition) { els.dictationState.textContent = "El navegador no admite dictado."; return; }
    if (!sessionStorage.getItem("clinic_dictation_notice")) {
      const accepted = window.confirm("El navegador puede procesar la voz mediante un servicio externo. No se guardará audio en la aplicación. ¿Quieres iniciar el dictado?");
      if (!accepted) return;
      sessionStorage.setItem("clinic_dictation_notice", "accepted");
    }
    speechRecognition = new Recognition(); speechRecognition.lang = "es-ES"; speechRecognition.continuous = true; speechRecognition.interimResults = true;
    let finalText = "";
    speechRecognition.onstart = () => { isDictating = true; els.dictate.textContent = "Detener dictado"; els.dictationState.textContent = "Escuchando…"; };
    speechRecognition.onresult = (event) => {
      let interim = ""; for (let i = event.resultIndex; i < event.results.length; i += 1) { const text = event.results[i][0].transcript; if (event.results[i].isFinal) finalText += text + " "; else interim += text; }
      els.dictationState.textContent = interim || "Escuchando…";
      if (finalText) { els.workNotes.value = [els.workNotes.value.trim(), finalText.trim()].filter(Boolean).join("\n"); finalText = ""; scheduleSessionAutoSave(); }
    };
    speechRecognition.onerror = (event) => { els.dictationState.textContent = `Error de dictado: ${event.error}`; };
    speechRecognition.onend = () => { isDictating = false; els.dictate.textContent = "Iniciar dictado"; if (!els.dictationState.textContent.startsWith("Error")) els.dictationState.textContent = "Dictado detenido."; };
    speechRecognition.start();
  }

  function renderPreparation(patient) {
    els.preparation.replaceChildren();
    const last = patientSessions(patient.id).filter(item=>item.status==="approved")[0] || null;
    const profile = clinicalProfile(patient);
    const goals = patientGoals(patient.id);
    const pendingExercises = patientExercises(patient.id).filter(item=>["prepared","sent","assigned"].includes(item.status)||item.patient_response_status==="shared");
    const openReports = clinicalReports.filter(item=>item.patient_id===patient.id&&item.status==="draft");
    const latestMeasure = scaleMeasurements.filter(item=>item.patient_id===patient.id).sort((a,b)=>new Date(b.measured_at)-new Date(a.measured_at))[0];
    const upcoming = patientAppointments(patient.id).filter(item=>new Date(item.starts_at)>new Date()&&!["cancelled","canceled","no_show"].includes(item.status)).sort((a,b)=>new Date(a.starts_at)-new Date(b.starts_at))[0] || null;
    const date = v => v && !Number.isNaN(new Date(v).getTime()) ? dateShort.format(new Date(v)) : "Sin registrar";
    const action = (label,callback,primary=false) => {
      const b=create("button",primary?"clinic-primary clinic-preparation-action":"clinic-secondary clinic-preparation-action",label);
      b.type="button";b.addEventListener("click",callback);return b;
    };
    const navigate=tab=>window.ClinicPatientWorkspace?.activate(tab);
    const wrapper=create("div","clinic-preparation-dashboard");
    const heading=create("div","clinic-preparation-dashboard-title");
    const headingText=create("div");
    headingText.append(create("h3","","Preparar sesión"),create("p","","Información clave y guion de trabajo para la próxima consulta."));
    const headingActions=create("div","clinic-preparation-dashboard-actions");
    headingActions.append(action("Consultar sesiones",()=>navigate("sesiones")));
    if(upcoming)headingActions.append(action("Abrir sesión",()=>openSession(patient,upcoming),true));
    heading.append(headingText,headingActions);wrapper.append(heading);
    const stats=create("div","clinic-preparation-stats");
    const stat=(label,value,link,callback)=>{
      const card=create("div","clinic-preparation-stat");
      card.append(create("span","",label),create("strong","",value));
      if(link)card.append(action(link,callback));
      stats.append(card);
    };
    stat("Próxima consulta",upcoming?date(upcoming.starts_at)+" · "+timeFormat.format(new Date(upcoming.starts_at)):"No programada",upcoming?"Abrir sesión":"Ver agenda",()=>upcoming?openSession(patient,upcoming):navigate("sesiones"));
    stat("Última sesión",last?date(last.session_date):"Sin registro","Consultar",()=>navigate("sesiones"));
    stat("Objetivos activos",String(goals.length),"Ver tratamiento",()=>navigate("tratamiento"));
    stat("Ejercicios pendientes",String(pendingExercises.length),"Revisar",()=>navigate("tratamiento"));
    stat("Informes borrador",String(openReports.length),"Ver informes",()=>navigate("documentos"));
    wrapper.append(stats);
    const columns=create("div","clinic-preparation-columns");
    const left=create("section","clinic-preparation-workbook");
    left.append(create("h4","","Guion de la próxima sesión"));
    const focus=String(patient.next_session_focus||last?.next_session_note||"").trim();
    const focusLines=focus.split(/\n+/).map(v=>v.replace(/^[-•*\s]+/,"").trim()).filter(Boolean);
    const priorities=[
      focusLines[0]||"Definir el foco clínico de la sesión",
      ...goals.filter(g=>g.status==="review").slice(0,2).map(g=>"Revisar objetivo: "+g.title),
      ...(pendingExercises.length?["Revisar trabajo entre sesiones"]:[]),
      ...(profile.risk_safety?["Revisar la vigencia de los datos de seguridad"]:[])
    ].slice(0,5);
    const questions=[
      "¿Qué ha cambiado desde la última consulta?",
      "¿Qué repercusión ha tenido sobre el funcionamiento cotidiano?",
      ...(last?.homework_note?["¿Qué dificultades surgieron con la tarea acordada?"]:[]),
      ...(goals.length?["¿Cómo han evolucionado los objetivos actuales?"]:[])
    ];
    const checklist=(title,items)=>{
      const section=create("section","clinic-preparation-workblock");
      section.append(create("h5","",title));
      items.forEach(value=>{
        const row=create("label","clinic-preparation-check");
        const input=document.createElement("input");input.type="checkbox";
        row.append(input,create("span","",value));section.append(row);
      });
      left.append(section);
    };
    checklist("Prioridades para abordar",priorities);
    checklist("Preguntas clave de seguimiento",questions);
    const pending=[
      ...pendingExercises.slice(0,3).map(item=>"Revisar: "+(item.title||"Material asignado")),
      ...goals.filter(g=>g.status==="review").slice(0,2).map(g=>"Objetivo pendiente: "+g.title),
      ...(openReports.length?["Revisar "+openReports.length+" informe(s) en borrador"]:[])
    ];
    checklist("Pendientes documentados",pending.length?pending:["No constan tareas documentadas pendientes"]);
    left.append(create("p","clinic-preparation-note","Las casillas son temporales y no modifican la historia validada."));
    const right=create("div","clinic-preparation-side");
    const panel=title=>{const p=create("section","clinic-preparation-side-card");p.append(create("h4","",title));right.append(p);return p;};
    const detail=(holder,label,value)=>{
      if(!value)return;
      const p=create("p","clinic-preparation-detail-line");
      p.append(create("strong","",label+": "),document.createTextNode(String(value)));
      holder.append(p);
    };
    const preview=(holder,value)=>{
      const text=String(value||"");
      if(!text){holder.append(create("p","clinic-preparation-muted","Sin información documentada."));return;}
      const lines=text.split(/\n+/).map(v=>v.trim()).filter(Boolean);
      const brief=lines.slice(0,3).join(" · ").slice(0,260);
      holder.append(create("p","clinic-preparation-summary",brief+(text.length>brief.length?"…":"")));
      if(text.length>brief.length){
        const details=document.createElement("details");
        details.className="clinic-preparation-expand";
        details.append(create("summary","","Ver información completa"),create("p","",text));
        holder.append(details);
      }
    };
    // The clinician sees active goal titles here; patient sharing is always a separate action.
    if (goals.length) {
      const goalsPanel = panel("Objetivos clínicos activos");
      goals.slice(0, 5).forEach(goal => detail(
        goalsPanel,
        goal.status === "review" ? "Pendiente de revisión" : "En trabajo",
        goal.title,
      ));
      goalsPanel.append(action("Revisar y compartir objetivos", () => navigate("tratamiento")));
    }
    const focusPanel=panel("Foco clínico documentado");
    preview(focusPanel,focus);
    detail(focusPanel,"Origen",patient.next_session_focus?"Ficha clínica":last?.next_session_note?"Última sesión aprobada":"Sin registrar");
    focusPanel.append(action("Abrir historia",()=>navigate("historia")));
    const lastPanel=panel("Última sesión"+(last?" · "+date(last.session_date):""));
    if(last){
      detail(lastPanel,"Evolución",String(last.evolution_note||"").slice(0,160));
      detail(lastPanel,"Intervención",String(last.intervention_note||"").slice(0,160));
      detail(lastPanel,"Acuerdos",String(last.agreements_note||"").slice(0,160));
      detail(lastPanel,"Tarea",String(last.homework_note||"").slice(0,160));
      const extra=[last.evolution_note,last.intervention_note,last.agreements_note,last.homework_note].filter(Boolean).join("\n\n");
      if(extra.length>640){
        const details=document.createElement("details");details.className="clinic-preparation-expand";
        details.append(create("summary","","Consultar texto íntegro"),create("p","",extra));lastPanel.append(details);
      }
    }else lastPanel.append(create("p","clinic-preparation-muted","No constan sesiones aprobadas."));
    lastPanel.append(action("Consultar sesiones",()=>navigate("sesiones")));
    if(profile.risk_safety){
      const safety=panel("Seguridad y coordinación · información registrada");
      safety.classList.add("clinic-preparation-safety");
      preview(safety,profile.risk_safety);
      safety.append(create("p","clinic-preparation-note","Verificar actualidad y contexto. No constituye una nueva valoración del riesgo."));
      safety.append(action("Abrir historia",()=>navigate("historia")));
    }
    if(latestMeasure){
      const measures=panel("Última evaluación");
      detail(measures,latestMeasure.instrument||"Instrumento",date(latestMeasure.measured_at));
      measures.append(action("Ver evaluación",()=>navigate("evaluacion")));
    }
    columns.append(left,right);wrapper.append(columns);
    wrapper.append(create("p","clinic-preparation-footnote","Resumen de datos documentados. Las preguntas son orientativas y requieren revisión profesional."));
    els.preparation.append(wrapper);
  }

  function renderSessionBrief(patient,appointment) {
    const host = document.querySelector("#clinic-session-brief");
    if(!host) return;
    host.replaceChildren();
    const heading = create("h3","","Antes de comenzar");
    host.append(heading);
    const earlier = patientSessions(patient.id).filter(item =>
      item.status === "approved" && new Date(item.session_date) < new Date(appointment.starts_at)
    )[0];
    const goals = patientGoals(patient.id);
    const assignment = patientExercises(patient.id).find(item =>
      item.patient_response_status === "shared" || ["sent","assigned","prepared"].includes(item.status)
    );
    const scale = scaleMeasurements.filter(item => item.patient_id === patient.id && new Date(item.measured_at) <= new Date(appointment.starts_at))
      .sort((a,b) => new Date(b.measured_at) - new Date(a.measured_at))[0];
    const profile = clinicalProfile(patient);
    const rows = [
      ["Foco documentado",patient.next_session_focus || earlier?.next_session_note || "No consta un foco previamente registrado"],
      ["Última sesión aprobada",earlier
        ? dateShort.format(new Date(earlier.session_date)) + " · " + (earlier.evolution_note || earlier.intervention_note || "Sin síntesis narrativa")
        : "No constan sesiones anteriores aprobadas"],
      ["Objetivos activos",goals.length ? goals.slice(0,4).map(item => item.title).join("; ") : "No constan objetivos activos"],
      ["Trabajo entre sesiones",assignment
        ? (assignment.title || "Material asignado") + (assignment.patient_response_status === "shared" ? " · respuesta compartida pendiente de revisión" : " · estado: " + assignment.status)
        : "No constan actividades pendientes"],
      ["Última medición",scale ? (scale.instrument || "Escala") + (scale.total_score === null || scale.total_score === undefined ? "" : ": " + scale.total_score) + " · " + String(scale.measured_at).slice(0,10) : "Sin mediciones registradas"]
    ];
    if(profile.risk_safety) rows.push(["Seguridad: registro previo",profile.risk_safety]);
    for (const [label,value] of rows) {
      const row = create("p","clinic-session-brief-row");
      row.append(create("strong","",label + ": "),document.createTextNode(String(value)));
      host.append(row);
    }
    host.append(create("p","clinic-session-brief-note","Resumen documental para revisar en consulta. No actualiza por sí mismo la valoración clínica."));
  }
  function openSession(patient, appointment) {
    currentPatient = patient;
    currentAppointment = appointment;
    const existing = clinicalSessions.find((item) => item.appointment_id === appointment.id) || null;
    const number = patientSessions(patient.id).length + (existing ? 0 : 1);
    els.sessionId.value = existing?.id || "";
    els.sessionPatientId.value = patient.id;
    els.sessionAppointmentId.value = appointment.id;
    els.sessionTitle.textContent = `${patient.full_name} · sesión ${existing?.session_number || number}`;
    els.workNotes.value = existing?.work_notes || "";
    els.evolutionNote.value = existing?.evolution_note || "";
    els.interventionNote.value = existing?.intervention_note || "";
    els.responseNote.value = existing?.response_note || "";
    els.agreementsNote.value = existing?.agreements_note || "";
    els.homeworkNote.value = existing?.homework_note || "";
    els.nextSessionNote.value = existing?.next_session_note || patient.next_session_focus || "";
    setMarkerValues(els.processMarkers, existing?.process_markers || []);
    setMarkerValues(els.interventionMarkers, existing?.intervention_markers || []);
    setEvolutionValues(existing?.evolution_markers || {});
    renderSessionGoals(patient.id, existing?.worked_goal_ids || []);
    els.sessionMessage.textContent = "";
    renderSessionBrief(patient,appointment);
    const approved = existing?.status === "approved";
    els.sessionState.textContent = approved
      ? `Registro aprobado el ${dateShort.format(new Date(existing.approved_at))}. No puede sobrescribirse.`
      : "Las notas de trabajo permanecen separadas del registro clínico hasta que pulses «Aprobar y cerrar».";
    [els.workNotes, els.evolutionNote, els.interventionNote, els.responseNote, els.agreementsNote, els.homeworkNote, els.nextSessionNote]
      .forEach((field) => { field.disabled = approved; });
    els.saveDraft.disabled = approved;
    els.approveSession.disabled = approved;
    els.dictate.disabled = approved;
    els.sessionDialog.showModal();
    markSessionSaved();
  }

  // One chronology for every patient, regardless of when the record was created
  // or which source supplied the appointment. This is presentation-only.
  // Clinical profile text and approved session notes are never rewritten.
  function renderHistory(patient) {
    els.patientHistory.replaceChildren();
    const bookings = patientAppointments(patient.id);
    const visits = patientExternalVisits(patient.id);
    const attendance = patientAttendance(patient.id);
    const sessions = patientSessions(patient.id);
    const bookingIds = new Set(bookings.map((item) => item.id));
    const events = [];

    bookings.forEach((appointment) => {
      const existing = sessions.find((item) => item.appointment_id === appointment.id);
      events.push({
        date: appointment.starts_at,
        type: "Cita",
        title: "Consulta propia",
        detail: timeFormat.format(new Date(appointment.starts_at)) + " · " + statusLabel(appointment.status) +
          (existing ? " · Registro " + (existing.status === "approved" ? "aprobado" : "en borrador") : ""),
        action: () => openSession(patient, appointment),
        actionLabel: existing ? (existing.status === "approved" ? "Ver registro" : "Continuar sesión") : "Preparar sesión",
        actionClass: existing?.status === "approved" ? "clinic-secondary" : "clinic-primary"
      });
    });
    attendance.forEach((entry) => events.push({
      date: entry.visit_date + "T" + (entry.visit_time || "12:00:00"),
      type: "Asistencia",
      title: "Creu Blava",
      detail: attendanceLabel(entry.attendance_status) + (entry.attendance_note ? " · " + entry.attendance_note : "")
    }));
    visits.forEach((visit) => events.push({
      date: visit.visit_date ? visit.visit_date + "T" + (visit.visit_time || "12:00:00") : null,
      type: "Visita externa",
      title: visit.external_provider || "Centro externo",
      detail: externalCenterLabel(visit.center) + (visit.insurance_provider ? " · " + visit.insurance_provider : "")
    }));
    // Older or imported sessions may not be linked to a booking. Keep them
    // visible rather than allowing the appointment-only history to hide them.
    sessions.filter((item) => !item.appointment_id || !bookingIds.has(item.appointment_id)).forEach((item) => events.push({
      date: item.session_date,
      type: "Sesión",
      title: "Sesión " + (item.session_number || "sin número"),
      detail: item.status === "approved" ? "Registro clínico aprobado sin cita vinculada" : "Borrador sin cita vinculada"
    }));
    events.sort((a, b) => {
      const t = (entry) => {
        const n = new Date(entry.date || "").getTime();
        return Number.isFinite(n) ? n : 0;
      };
      return t(b) - t(a);
    });

    if (!events.length) {
      const profile = clinicalProfile(patient);
      const structured = clinicalProfileSchema.some((field) => String(profile[field.key] || "").trim());
      const narrative = String(patient.clinical_summary || "").trim();
      els.patientHistory.append(create("p", "clinic-empty-inline",
        "No constan citas, visitas ni sesiones vinculadas a esta ficha." +
        (structured || narrative ? " La documentación clínica anterior sigue disponible en los apartados de la ficha." : "")));
      if (structured || narrative) {
        const goToHistory = create("button", "clinic-secondary", "Consultar información clínica");
        goToHistory.type = "button";
        goToHistory.addEventListener("click", () => window.ClinicPatientWorkspace?.activate(structured ? "historia" : "resumen"));
        els.patientHistory.append(goToHistory);
      }
      return;
    }

    events.forEach((entry) => {
      const row = create("article", "clinic-history-record");
      const info = create("div");
      const when = entry.date ? new Date(entry.date) : null;
      const date = when && !Number.isNaN(when.getTime()) ? dateShort.format(when) : "Fecha no indicada";
      info.append(create("strong", "", date + " · " + entry.title), create("span", "", entry.detail));
      const right = entry.action
        ? create("button", entry.actionClass, entry.actionLabel)
        : create("span", "clinic-status-pill", entry.type);
      if (entry.action) {
        right.type = "button";
        right.addEventListener("click", entry.action);
      }
      row.append(info, right);
      els.patientHistory.append(row);
    });
  }

  function patientAge(birthDate) {
    if (!birthDate) return "";
    const birth = new Date(birthDate + "T00:00:00");
    if (Number.isNaN(birth.getTime())) return "";
    const now = new Date();
    let age = now.getFullYear() - birth.getFullYear();
    const beforeBirthday = now.getMonth() < birth.getMonth() || (now.getMonth() === birth.getMonth() && now.getDate() < birth.getDate());
    if (beforeBirthday) age -= 1;
    return age >= 0 ? String(age) : "";
  }

  function fillPatientPersonalData(patient) {
    els.personalFullName.value = patient.full_name || "";
    const paymentField = $("#clinic-personal-payment-methods");
    if (paymentField) paymentField.value = clinicalProfile(patient).administrative_payment_methods || "";
    els.personalBirthDate.value = patient.birth_date || "";
    els.personalAge.value = patientAge(patient.birth_date);
    els.personalNationalId.value = patient.national_id || "";
    els.personalPhone.value = patient.phone || "";
    els.personalEmail.value = patient.email || "";
    els.personalAddress.value = patient.address || "";
    els.personalOccupation.value = patient.occupation || "";
    els.personalMaritalStatus.value = patient.marital_status || "";
    els.personalEmergencyName.value = patient.emergency_contact_name || "";
    els.personalEmergencyPhone.value = patient.emergency_contact_phone || "";
    els.personalReferringProfessional.value = patient.referring_professional || "";
    els.personalInsurance.value = patient.insurance_provider || "";
    els.personalCareContext.value = patient.care_context || "private_practice";
    els.personalExternalProvider.value = patient.external_provider || "";
    els.personalAdminNotes.value = patient.administrative_notes || "";
  }

  function renderPatientIdentityHeader(patient) {
    els.patientName.textContent = `${patient.public_code} · ${patient.full_name}`;
    els.patientContact.replaceChildren();
    if (patient.email) els.patientContact.append(create("span", "", patient.email));
    if (patient.phone) els.patientContact.append(create("span", "", patient.phone));
    if (patient.birth_date) {
      const age = patientAge(patient.birth_date);
      els.patientContact.append(create("span", "", age ? `${dateShort.format(new Date(patient.birth_date + "T00:00:00"))} · ${age} años` : dateShort.format(new Date(patient.birth_date + "T00:00:00"))));
    }
    const latestExternalVisit = patientExternalVisits(patient.id)[0];
    if (latestExternalVisit) {
      els.patientContact.append(create("span", "", `${latestExternalVisit.external_provider} · ${externalCenterLabel(latestExternalVisit.center)} · ${latestExternalVisit.insurance_provider}`));
      els.patientContact.append(create("span", "", externalVisitWhen(latestExternalVisit)));
    }
    if (patient.care_context === "combined") els.patientContact.append(create("span", "", "Consulta propia + centro externo"));
  }

  function openPatient(patient) {
    if (patientSaveInProgress) return;
    if (followupEntry) followupEntry.value = "";
    if (followupStatus) followupStatus.textContent = "";
    currentPatient = patient;
    els.patientId.value = patient.id;
    window.dispatchEvent(new CustomEvent("clinic-patient-opened",{detail:{id:patient.id}}));
    fillPatientPersonalData(patient);
    renderPatientIdentityHeader(patient);
    els.summaryNote.value = patient.clinical_summary || "";
    els.nextFocus.value = patient.next_session_focus || "";
    els.medication.value = patient.medication_notes || "";
    fillClinicalProfile(patient);
    els.patientMessage.textContent = "";
    els.patientName.textContent = `${patient.public_code} · ${patient.full_name}`;
    updatePatientRecordActions(patient);
    renderPreparation(patient);
    renderTimeline(patient);
    renderDocuments(patient);
    renderScales(patient);
    renderExercises(patient);
    renderReports(patient);
    renderHistory(patient);
    showPatientPage();
    window.dispatchEvent(new CustomEvent("clinical:patient-opened", { detail: { patientId: patient.id } }));
    window.setTimeout(() => { patientFormBaseline = patientFormSnapshot(); }, 0);
  }

  function appointmentCard(appointment) {
    const patient = patientById(appointment.clinical_patient_id);
    const card = create("article", "clinic-appointment");
    card.append(create("time", "clinic-time", timeFormat.format(new Date(appointment.starts_at))));
    const body = create("div");
    body.append(
      create("h3", "", patient?.public_code || "Paciente sin código"),
      create("p", "", `${appointment.service_code === "neuropsicologia" ? "Neuropsicología" : "Psicología"} · ${appointment.patient_type === "new" ? "Primera visita" : "Seguimiento"}`)
    );
    card.append(body, create("span", `clinic-status-pill ${statusClass(appointment.status)}`, statusLabel(appointment.status)));
    const button = create("button", "clinic-open-patient", patient ? "Abrir ficha" : "Sin ficha");
    button.type = "button";
    button.disabled = !patient;
    if (patient) button.addEventListener("click", () => openPatient(patient));
    card.append(button);
    return card;
  }

  function renderToday() {
    const active = appointments.filter((item) => item.patient_email !== "bloqueo@agenda.interno" && localDateKey(item.starts_at) === todayKey());
    els.totalToday.textContent = String(active.length);
    els.confirmedToday.textContent = String(active.filter((item) => item.status === "confirmed").length);
    els.pendingToday.textContent = String(active.filter((item) => item.status === "pending").length);
    els.finishedToday.textContent = String(active.filter((item) => item.status === "completed").length);
    els.todayList.replaceChildren();
    if (!active.length) {
      els.todayList.append(create("div", "clinic-empty", "No hay consultas registradas para hoy."));
      return;
    }
    active.forEach((item) => els.todayList.append(appointmentCard(item)));
  }

  function renderDirectoryMetrics() {
    const updateDirectoryMetric = (id, value) => { const node = $(id); if (node) node.textContent = String(value); };
    const now = Date.now(), limit = now + 7 * 86400000;
    const upcoming = appointments.filter(item => item.patient_email !== "bloqueo@agenda.interno" && ["confirmed","pending"].includes(item.status) && Date.parse(item.starts_at) >= now && Date.parse(item.starts_at) < limit);
    updateDirectoryMetric("#clinic-directory-active", patients.filter(p=>p.status!=="archived").length);
    updateDirectoryMetric("#clinic-directory-upcoming", upcoming.length);
    updateDirectoryMetric("#clinic-directory-pending", upcoming.filter(item=>item.status==="pending").length);
    updateDirectoryMetric("#clinic-directory-archived", patients.filter(p=>p.status==="archived").length);
  }

  function renderPatients(query = "") {
    renderDirectoryMetrics();
    const term = String(query || "").trim().toLowerCase();
    // Privacy by default: never expose the full patient directory on entry.
    // Require a meaningful search before revealing any patient record.
    els.patientList.replaceChildren();
    const showDirectory = Boolean($("#clinic-show-directory")?.checked);
    if (term.length < 2) {
      if (!showDirectory) {
      els.patientList.append(create("div", "clinic-empty clinic-private-search-empty",
        "Escribe al menos 2 caracteres del nombre, código de ficha, teléfono o correo para buscar un paciente. El listado permanece oculto por privacidad."));
      return;
      }
    }
    const includeArchived = Boolean(els.showArchived?.checked);
    const filtered = patients.filter((patient) => {
      if (patient.status === "archived" && !includeArchived) return false;
      if (showDirectory && term.length < 2) return true;
      const externalText = patientExternalVisits(patient.id)
        .map((item) => `${item.insurance_provider} ${item.external_provider} ${externalCenterLabel(item.center)} ${item.visit_date || ""} ${item.visit_time || ""}`)
        .join(" ");
      return [patient.public_code, patient.full_name, patient.email, patient.phone, patient.national_id, patient.insurance_provider, patient.occupation, patient.referring_professional, externalText]
        .some((value) => (value || "").toLowerCase().includes(term));
    });
    els.patientList.replaceChildren();
    if (!filtered.length) {
      els.patientList.append(create("div", "clinic-empty", "No se han encontrado pacientes."));
      return;
    }
    filtered.forEach((patient) => {
      const bookings = patientAppointments(patient.id);
      const visits = patientExternalVisits(patient.id);
      const card = create("article", "clinic-patient-card" + (patient.status === "archived" ? " is-archived" : ""));
      const body = create("div");
      body.append(create("h3", "", patient.full_name || patient.public_code), create("p", "", patient.public_code));
      const data = create("div", "clinic-directory-data");
      const next = bookings.filter(b => ["confirmed","pending"].includes(b.status) && Date.parse(b.starts_at) > Date.now()).sort((a,b)=>Date.parse(a.starts_at)-Date.parse(b.starts_at))[0];
      const last = patientSessions(patient.id).filter(s=>s.status==="approved" && s.session_date).sort((a,b)=>String(b.session_date).localeCompare(String(a.session_date)))[0];
      const values = [
        ["Próxima cita propia", next ? dateShort.format(new Date(next.starts_at))+" · "+timeFormat.format(new Date(next.starts_at)) : "Sin próxima cita"],
        ["Estado", patient.status === "archived" ? "Archivado" : "Activo"],
        ["Última sesión", last ? dateShort.format(new Date(String(last.session_date).slice(0,10)+"T12:00:00")) : "No consta"]
      ];
      for (const [label,value] of values) {
        const cell = create("div");
        cell.append(create("span","clinic-directory-label",label),create("span","clinic-directory-value",value));
        data.append(cell);
      }
      const button = create("button", "clinic-secondary", "Abrir ficha");
      button.type = "button";
      button.addEventListener("click", () => openPatient(patient));
      card.classList.add("clinic-directory-card");
      card.append(body, data, button);
      els.patientList.append(card);
    });
  }

  async function loadData() {
    setMessage("Cargando información clínica…");
    const [bookingRows, patientRows, externalVisitRows, attendanceRows, sessionRows, goalRows, templateRows, assignmentRows, responseEventRows, reportRows, documentRows, scaleRows, noticeRows] = await Promise.all([
      rest(`appointment_bookings?select=id,patient_name,patient_email,patient_phone,patient_type,status,starts_at,ends_at,service_code,clinical_patient_id&order=starts_at.desc&limit=1000`),
      rest("clinical_patients?select=*&order=full_name.asc"),
      rest("clinical_external_visits?select=*&order=visit_date.desc.nullslast,visit_time.desc"),
      rest("clinical_external_attendance?select=*&order=visit_date.desc,visit_time.desc"),
      rest("clinical_sessions?select=*&order=session_date.desc"),
      rest("clinical_goals?select=*&order=created_at.asc"),
      rest("clinical_exercise_templates?select=*&status=eq.active&order=title.asc"),
      rest("clinical_exercise_assignments?select=*&order=created_at.desc"),
      rest("clinical_exercise_response_events?select=id,assignment_id,patient_id,title,source_document_id,response,field_definitions,shared_at&order=shared_at.desc&limit=1000"),
      rest("clinical_reports?select=*&order=created_at.desc"),
      rest("clinical_documents?select=*&order=created_at.desc"),
      rest("clinical_scale_measurements?select=*&order=measured_at.desc"),
      rest("clinical_document_email_notices?select=document_id,shared_at,status,sent_at,claimed_at,error_code&order=claimed_at.desc&limit=1000"),
    ]);
    appointments = bookingRows || [];
    patients = patientRows || [];
    externalVisits = externalVisitRows || [];
    externalAttendance = attendanceRows || [];
    clinicalSessions = sessionRows || [];
    clinicalGoals = goalRows || [];
    exerciseTemplates = templateRows || [];
    exerciseAssignments = assignmentRows || [];
    exerciseResponseEvents = responseEventRows || [];
    clinicalReports = reportRows || [];
    clinicalDocuments = documentRows || [];
    clinicalDocumentEmailNotices = noticeRows || [];
    scaleMeasurements = scaleRows || [];
    renderToday();
    renderPatients(els.patientSearch.value);
    setMessage("");
  }


  function normalizePatientPhone(value) {
    const digits = String(value || "").replace(/\D/g, "");
    return digits.length > 9 ? digits.slice(-9) : digits;
  }

  async function createManualPatient(event) {
    event.preventDefault();
    const fullName = els.newPatientName.value.trim();
    const phone = normalizePatientPhone(els.newPatientPhone.value);
    const email = els.newPatientEmail.value.trim().toLocaleLowerCase("es");
    const patientType = els.newPatientType.value || "new";
    const careContext = els.newPatientContext.value || "private_practice";

    if (!fullName) {
      els.newPatientMessage.textContent = "Indica el nombre y apellidos.";
      return;
    }
    if (phone && phone.length !== 9) {
      els.newPatientMessage.textContent = "El teléfono debe tener 9 cifras.";
      return;
    }

    els.newPatientMessage.textContent = "Comprobando si ya existe…";
    els.newPatientSave.disabled = true;

    try {
      let duplicate = null;
      if (phone) {
        const rows = await rest("clinical_patients?select=id,public_code,full_name,email,phone&phone=eq." + encodeURIComponent(phone) + "&limit=1");
        duplicate = rows?.[0] || null;
      }
      if (!duplicate && email) {
        const rows = await rest("clinical_patients?select=id,public_code,full_name,email,phone&email=eq." + encodeURIComponent(email) + "&limit=1");
        duplicate = rows?.[0] || null;
      }

      if (duplicate) {
        els.newPatientMessage.textContent = "Ya existe una ficha: " + duplicate.full_name + " · " + duplicate.public_code + ".";
        return;
      }

      const identityKey = phone
        ? "phone:" + phone
        : email
          ? "email:" + email
          : "manual:" + (globalThis.crypto?.randomUUID?.() || Date.now().toString(36) + Math.random().toString(36).slice(2));

      els.newPatientMessage.textContent = "Creando ficha…";
      const rows = await rest("clinical_patients?select=*", {
        method: "POST",
        headers: { Prefer: "return=representation" },
        body: JSON.stringify({
          identity_key: identityKey,
          full_name: fullName,
          phone: phone || null,
          email: email || null,
          patient_type: patientType,
          status: "active",
          care_context: careContext,
          external_provider: careContext === "private_practice" ? null : "Creu Blava",
          clinical_profile: {}
        })
      });

      const created = rows?.[0];
      if (!created) throw new Error("No se ha podido recuperar la ficha creada.");

      patients = [...patients, created].sort((a, b) => a.full_name.localeCompare(b.full_name, "es"));
      renderPatients(els.patientSearch.value);
      els.newPatientDialog.close();
      els.newPatientForm.reset();
      els.newPatientMessage.textContent = "";
      currentPatient = created;
      openPatient(created);
    } catch (error) {
      els.newPatientMessage.textContent = error?.message || "No se ha podido crear la ficha.";
    } finally {
      els.newPatientSave.disabled = false;
    }
  }

  async function savePatient(event) {
    event.preventDefault();
    if (patientSaveInProgress || !currentPatient) return;
    patientSaveInProgress = true;
    if (followupSave) followupSave.disabled = true;
    const text = followupEntry?.value.trim() || "";
    const pendingFollowup = text ? {id: crypto.randomUUID(), created_at: new Date().toISOString(), text} : null;
    if (followupEntry) followupEntry.readOnly = true;
    if (followupStatus) followupStatus.textContent = pendingFollowup ? "Guardando entrada…" : "";
    els.patientMessage.textContent = "Guardando…";
    try {
    const revision = currentPatient.updated_at ? "&updated_at=eq." + encodeURIComponent(currentPatient.updated_at) : "";
    const rows = await rest(`clinical_patients?id=eq.${encodeURIComponent(els.patientId.value)}${revision}&select=*`, {
      method: "PATCH",
      headers: { Prefer: "return=representation" },
      body: JSON.stringify({
        full_name: els.personalFullName.value.trim(),
        birth_date: els.personalBirthDate.value || null,
        national_id: els.personalNationalId.value.trim() || null,
        phone: normalizePatientPhone(els.personalPhone.value) || null,
        email: els.personalEmail.value.trim().toLocaleLowerCase("es") || null,
        address: els.personalAddress.value.trim() || null,
        occupation: els.personalOccupation.value.trim() || null,
        marital_status: els.personalMaritalStatus.value.trim() || null,
        emergency_contact_name: els.personalEmergencyName.value.trim() || null,
        emergency_contact_phone: els.personalEmergencyPhone.value.trim() || null,
        referring_professional: els.personalReferringProfessional.value.trim() || null,
        insurance_provider: els.personalInsurance.value.trim() || null,
        care_context: els.personalCareContext.value || "private_practice",
        external_provider: els.personalExternalProvider.value.trim() || null,
        administrative_notes: els.personalAdminNotes.value.trim() || null,
        clinical_summary: els.summaryNote.value.trim() || null,
        next_session_focus: els.nextFocus.value.trim() || null,
        medication_notes: els.medication.value.trim() || null,
        clinical_profile: clinicalProfilePayload(pendingFollowup),
        updated_at: new Date().toISOString(),
      }),
    });
    const updated = rows?.[0];
    if (!updated) throw new Error("La ficha ha cambiado desde que se abrió. Copia las notas pendientes antes de volver a abrirla y comprueba los cambios.");
    if (updated) {
      if (pendingFollowup && followupEntry) followupEntry.value = "";
      if (pendingFollowup && followupStatus) followupStatus.textContent = "Entrada guardada.";
      patients = patients.map((patient) => patient.id === updated.id ? updated : patient);
      currentPatient = updated;
      fillPatientPersonalData(updated);
      renderPatientIdentityHeader(updated);
      updatePatientRecordActions(updated);
      fillClinicalProfile(updated);
      renderPreparation(updated);
      renderTimeline(updated);
      renderPatients(els.patientSearch.value);
    }
    els.patientMessage.textContent = "Ficha completa guardada.";
    patientFormBaseline = patientFormSnapshot();
    updatePatientSaveState();
    } catch (error) {
      if (followupStatus && pendingFollowup) followupStatus.textContent = error.message;
      throw error;
    } finally {
      patientSaveInProgress = false;
      if (followupSave) followupSave.disabled = false;
      if (followupEntry) followupEntry.readOnly = false;
    }
  }

  async function togglePatientPortalAccess() {
    if (!currentPatient || currentPatient.status === "archived") return;
    const patientId = currentPatient.id;
    const enabled = currentPatient.portal_access_enabled !== false;
    const question = enabled
      ? "¿Desactivar Entre Sesiones para este paciente? Se cerrarán sus sesiones y no podrá volver a entrar. El historial clínico y los materiales se conservan."
      : "¿Reactivar Entre Sesiones para este paciente? Podrá volver a acceder con sus credenciales.";
    const dialog = document.createElement("dialog");
    dialog.setAttribute("aria-label", "Confirmar cambio de acceso");
    dialog.style.cssText = "box-sizing:border-box;width:min(480px,calc(100vw - 32px));max-width:480px;padding:24px;border:1px solid #cbd5dc;border-radius:16px;background:#fff;color:#233746;box-shadow:0 12px 48px #0003;";
    const message = document.createElement("p");
    message.textContent = question;
    const accept = document.createElement("button");
    accept.type = "button";
    accept.className = "clinic-secondary";
    accept.style.cssText = "background:#173a5e;color:#fff;border:1px solid #173a5e;padding:12px 16px;border-radius:8px;font-weight:600;cursor:pointer;";
    accept.textContent = enabled ? "Confirmar desactivación" : "Confirmar reactivación";
    const cancel = document.createElement("button");
    cancel.type = "button";
    cancel.className = "clinic-secondary";
    cancel.textContent = "Cancelar";
    const actions = document.createElement("div");
    actions.style.cssText = "display:flex;flex-wrap:wrap;gap:12px;justify-content:flex-end;margin-top:20px;";
    actions.append(cancel, accept);
    dialog.append(message, actions);
    document.body.append(dialog);
    els.portalAccessToggle.disabled = true;
    const confirmed = await new Promise(resolve => {
      accept.addEventListener("click", () => dialog.close("yes"), { once: true });
      cancel.addEventListener("click", () => dialog.close("no"), { once: true });
      dialog.addEventListener("close", () => resolve(dialog.returnValue === "yes"), { once: true });
      try { dialog.showModal(); } catch { resolve(false); }
    });
    dialog.remove();
    if (!confirmed || currentPatient?.id !== patientId) {
      if (currentPatient?.id === patientId) updatePatientRecordActions(currentPatient);
      return;
    }
    const feedback = document.getElementById("clinic-portal-access-feedback");
    if (feedback) feedback.textContent = "Actualizando acceso…";
    els.portalAccessToggle.disabled = true;
    els.patientMessage.textContent = enabled ? "Desactivando acceso en el servidor…" : "Reactivando acceso en el servidor…";
    try {
      const response = await fetch("/api/admin/patient-portal-access", {
        method: "POST", cache: "no-store", credentials: "same-origin",
        headers: { "Authorization": "Bearer " + session.access_token, "Content-Type": "application/json" },
        body: JSON.stringify({ patient_id: patientId, enabled: !enabled }),
      });
      const result = await response.json().catch(() => null);
      if (!response.ok || !result?.ok || typeof result.enabled !== "boolean") {
        throw new Error(result?.error || "No se ha confirmado el cambio de acceso.");
      }
      const updated = {
        ...currentPatient,
        portal_access_enabled: result.enabled,
        portal_access_changed_at: result.changed_at || currentPatient.portal_access_changed_at,
        portal_access_disabled_at: result.enabled ? null : result.changed_at,
      };
      patients = patients.map((patient) => patient.id === patientId ? { ...patient, portal_access_enabled: result.enabled, portal_access_changed_at: result.changed_at, portal_access_disabled_at: result.enabled ? null : result.changed_at } : patient);
      if (currentPatient?.id !== patientId) return;
      currentPatient = updated;
      updatePatientRecordActions(updated);
      if (feedback) feedback.textContent = result.enabled ? "Acceso reactivado." : "Acceso desactivado.";
      els.patientMessage.textContent = result.enabled
        ? "Acceso a Entre Sesiones reactivado y confirmado."
        : "Acceso desactivado. Se han revocado las sesiones y los códigos pendientes.";
    } catch (error) {
      if (feedback && currentPatient?.id === patientId) feedback.textContent = error?.message || "No se ha podido actualizar el acceso.";
      els.patientMessage.textContent = (error?.message || "No se ha podido actualizar el acceso.") +
        " Comprueba el estado antes de intentarlo de nuevo.";
    } finally {
      if (currentPatient?.id === patientId) updatePatientRecordActions(currentPatient);
    }
  }

  async function togglePatientArchive() {
    if (!currentPatient) return;
    const archived = currentPatient.status === "archived";
    const nextStatus = archived ? "active" : "archived";
    if (!archived && !window.confirm("¿Archivar esta ficha? El historial se conservará y dejará de aparecer en la lista activa.")) return;
    els.patientMessage.textContent = archived ? "Restaurando ficha…" : "Archivando ficha…";
    const rows = await rest(`clinical_patients?id=eq.${encodeURIComponent(currentPatient.id)}&select=*`, {
      method: "PATCH",
      headers: { Prefer: "return=representation" },
      body: JSON.stringify({ status: nextStatus, updated_at: new Date().toISOString() })
    });
    const updated = rows?.[0];
    if (!updated) throw new Error("No se ha podido actualizar el estado de la ficha.");
    patients = patients.map((patient) => patient.id === updated.id ? updated : patient);
    currentPatient = updated;
    updatePatientRecordActions(updated);
    renderPatients(els.patientSearch.value);
    els.patientMessage.textContent = archived ? "Ficha restaurada." : "Ficha archivada.";
    if (!archived && !els.showArchived?.checked) window.setTimeout(() => closePatientPage({ force: true }), 350);
  }

  async function deletePatientCreatedByError() {
    if (!currentPatient) return;
    if (patientHasClinicalActivity(currentPatient)) {
      throw new Error("Esta ficha ya contiene información clínica y no puede eliminarse. Puedes archivarla.");
    }
    els.patientMessage.textContent = "Comprobando que la ficha esté vacía…";
    const patientId = encodeURIComponent(currentPatient.id);
    const [consents, tasks, mergeArchive] = await Promise.all([
      rest(`clinical_patient_consents?patient_id=eq.${patientId}&select=id&limit=1`),
      rest(`clinical_admin_tasks?patient_id=eq.${patientId}&select=id&limit=1`),
      rest(`clinical_patient_merge_archive?kept_patient_id=eq.${patientId}&select=id&limit=1`)
    ]);
    if (consents?.length || tasks?.length || mergeArchive?.length) {
      throw new Error("Esta ficha tiene información relacionada y no puede eliminarse. Puedes archivarla.");
    }
    const confirmation = window.prompt("Esta acción elimina definitivamente la ficha. Escribe ELIMINAR para confirmar.");
    if (confirmation !== "ELIMINAR") {
      els.patientMessage.textContent = "Eliminación cancelada.";
      return;
    }
    els.patientMessage.textContent = "Eliminando ficha…";
    try {
      await rest(`clinical_patients?id=eq.${encodeURIComponent(currentPatient.id)}`, { method: "DELETE" });
    } catch (error) {
      throw new Error("No se ha podido eliminar la ficha. Si tiene actividad clínica relacionada, archívala en su lugar.");
    }
    const deletedId = currentPatient.id;
    patients = patients.filter((patient) => patient.id !== deletedId);
    currentPatient = null;
    closePatientPage({ force: true });
    renderPatients(els.patientSearch.value);
    setMessage("Ficha creada por error eliminada.");
  }

  function generateStructuredDraft() {
    const notes = els.workNotes.value.trim();
    const processes = markerValues(els.processMarkers);
    const interventions = markerValues(els.interventionMarkers);
    const evolution = evolutionValues();
    const evolutionLabels = { better: "mejor", similar: "similar", worse: "peor", fluctuating: "fluctuante" };
    const assessed = Object.entries(evolution)
      .filter(([, value]) => value !== "not_assessed")
      .map(([area, value]) => `${area}: ${evolutionLabels[value] || value}`);

    if (!notes && !processes.length && !interventions.length && !assessed.length) {
      els.sessionMessage.textContent = "Añade primero alguna nota o marcador.";
      return;
    }
    if (!els.evolutionNote.value.trim()) {
      const parts = [];
      if (notes) parts.push(notes);
      if (processes.length) parts.push(`Procesos registrados: ${processes.join(", ")}.`);
      if (assessed.length) parts.push(`Evolución referida u observada: ${assessed.join("; ")}.`);
      els.evolutionNote.value = parts.join("\n\n");
    }
    if (!els.interventionNote.value.trim() && interventions.length) {
      els.interventionNote.value = `Intervenciones realizadas: ${interventions.join(", ")}.`;
    }
    els.sessionMessage.textContent = "Borrador generado. Revísalo antes de aprobar.";
  }

  function sessionPayload(status) {
    const patientId = els.sessionPatientId.value;
    const existing = clinicalSessions.find((item) => item.id === els.sessionId.value);
    return {
      patient_id: patientId,
      appointment_id: els.sessionAppointmentId.value,
      session_date: currentAppointment?.starts_at || new Date().toISOString(),
      session_number: existing?.session_number || patientSessions(patientId).length + 1,
      status,
      work_notes: els.workNotes.value.trim() || null,
      evolution_note: els.evolutionNote.value.trim() || null,
      intervention_note: els.interventionNote.value.trim() || null,
      response_note: els.responseNote.value.trim() || null,
      agreements_note: els.agreementsNote.value.trim() || null,
      homework_note: els.homeworkNote.value.trim() || null,
      next_session_note: els.nextSessionNote.value.trim() || null,
      process_markers: markerValues(els.processMarkers),
      intervention_markers: markerValues(els.interventionMarkers),
      evolution_markers: evolutionValues(),
      worked_goal_ids: markerValues(els.sessionGoals),
      approved_at: status === "approved" ? new Date().toISOString() : null,
      updated_at: new Date().toISOString(),
    };
  }

  async function persistClinicalSession(status, { auto = false } = {}) {
    if (sessionSaveActive) { sessionSavePending = true; if (!auto) throw new Error("Se está guardando el borrador; inténtalo de nuevo en unos segundos."); return; }
    if (auto && (!els.sessionDialog.open || els.saveDraft.disabled || sessionFormSnapshot() === sessionFormBaseline)) return;
    const savingSnapshot = sessionFormSnapshot();
    sessionSaveActive = true;
    let savedSuccessfully = false;
    try {
    if (status === "approved" && !els.evolutionNote.value.trim() && !els.interventionNote.value.trim()) {
      throw new Error("Añade al menos la evolución o la intervención antes de aprobar.");
    }
    els.sessionMessage.textContent = status === "approved" ? "Aprobando registro…" : "Guardando borrador…";
    const payload = sessionPayload(status);
    let rows;
    if (els.sessionId.value) {
      rows = await rest(`clinical_sessions?id=eq.${encodeURIComponent(els.sessionId.value)}&select=*`, {
        method: "PATCH", headers: { Prefer: "return=representation" }, body: JSON.stringify(payload),
      });
    } else {
      rows = await rest("clinical_sessions?select=*", {
        method: "POST", headers: { Prefer: "return=representation" }, body: JSON.stringify(payload),
      });
    }
    const saved = rows?.[0];
    if (!saved) throw new Error("No se ha podido recuperar el registro guardado.");
    savedSuccessfully = true;
    clinicalSessions = [...clinicalSessions.filter((item) => item.id !== saved.id), saved];
    els.sessionId.value = saved.id;
    els.sessionMessage.textContent = status === "approved" ? "Registro aprobado y cerrado." : (auto ? "" : "Borrador guardado.");
    if (sessionFormSnapshot() === savingSnapshot) markSessionSaved();
    if (status === "approved") {
      if (currentPatient && els.nextSessionNote.value.trim()) {
        const updatedPatients = await rest(`clinical_patients?id=eq.${encodeURIComponent(currentPatient.id)}&select=*`, {
          method: "PATCH",
          headers: { Prefer: "return=representation" },
          body: JSON.stringify({
            next_session_focus: els.nextSessionNote.value.trim(),
            updated_at: new Date().toISOString(),
          }),
        });
        if (updatedPatients?.[0]) {
          currentPatient = updatedPatients[0];
          patients = patients.map((patient) => patient.id === currentPatient.id ? currentPatient : patient);
        }
      }
      els.sessionDialog.close();
      if (currentPatient) {
        renderPreparation(currentPatient);
        renderHistory(currentPatient);
      }
    }
    renderToday();
    renderPatients(els.patientSearch.value);
    } finally {
      sessionSaveActive = false;
      const needsSaving = savedSuccessfully && (sessionSavePending || (auto && els.sessionDialog.open && sessionFormSnapshot() !== sessionFormBaseline));
      sessionSavePending = false;
      if (needsSaving && els.sessionDialog.open && !els.saveDraft.disabled) scheduleSessionAutoSave();
    }
  }

  function setView(name) {
    els.todayView.hidden = name !== "today";
    els.patientsView.hidden = name !== "patients";
    els.viewToday.classList.toggle("active", name === "today");
    els.viewPatients.classList.toggle("active", name === "patients");
    [[els.viewToday, "today"], [els.viewPatients, "patients"]].forEach(([button, key]) => {
      if (name === key) button?.setAttribute("aria-current", "page");
      else button?.removeAttribute("aria-current");
    });
    document.querySelector(".clinic-more-menu")?.removeAttribute("open");
    if (name === "patients") els.patientSearch.focus();
  }

  els.logout.addEventListener("click", () => { saveSession(null); window.location.assign("/admin/clinica/acceso/?next=%2Fadmin%2F"); });
  els.refresh.addEventListener("click", () => loadData().catch((error) => setMessage(error.message)));
  els.viewToday.addEventListener("click", () => setView("today"));
  els.viewPatients.addEventListener("click", () => setView("patients"));
  els.patientSearch.addEventListener("input", () => renderPatients(els.patientSearch.value));
  $("#clinic-show-directory")?.addEventListener("change", () => renderPatients(els.patientSearch.value));
  els.newPatient?.addEventListener("click", () => {
    els.newPatientForm.reset();
    els.newPatientMessage.textContent = "";
    els.newPatientDialog.showModal();
    setTimeout(() => els.newPatientName?.focus(), 0);
  });
  els.newPatientClose?.addEventListener("click", () => els.newPatientDialog.close());
  els.newPatientCancel?.addEventListener("click", () => els.newPatientDialog.close());
  els.newPatientForm?.addEventListener("submit", (event) => createManualPatient(event));

  window.addEventListener("clinical:patient-updated", (event) => {
    const updated = event?.detail?.patient;
    if (!updated?.id) return;
    patients = patients.map((patient) => patient.id === updated.id ? updated : patient);
    if (currentPatient?.id === updated.id) {
      currentPatient = updated;
      window.setTimeout(() => { patientFormBaseline = patientFormSnapshot(); }, 0);
    }
    renderPatients(els.patientSearch.value);
  });

  els.showArchived?.addEventListener("change", () => renderPatients(els.patientSearch.value));
  els.archivePatient?.addEventListener("click", () => togglePatientArchive().catch((error) => { els.patientMessage.textContent = error.message; }));
  els.portalAccessToggle?.addEventListener("click", () => togglePatientPortalAccess());
  els.deletePatient?.addEventListener("click", () => deletePatientCreatedByError().catch((error) => { els.patientMessage.textContent = error.message; }));
  els.patientClose.addEventListener("click", () => closePatientPage());
  els.personalBirthDate?.addEventListener("change", () => { els.personalAge.value = patientAge(els.personalBirthDate.value); });
  followupSave?.addEventListener("click", () => {
    if (!followupEntry?.value.trim()) {
      if (followupStatus) followupStatus.textContent = "Escribe una anotación antes de guardarla.";
      followupEntry?.focus();
      return;
    }
    els.patientForm.requestSubmit();
  });
  els.patientForm.addEventListener("submit", (event) => savePatient(event).catch((error) => { els.patientMessage.textContent = error.message; }));
  els.patientForm.addEventListener("input", updatePatientSaveState);
  els.patientForm.addEventListener("change", updatePatientSaveState);
  window.addEventListener("beforeunload", event => {
    const patientUnsaved = !els.patientDialog.hidden && patientFormBaseline && patientFormSnapshot() !== patientFormBaseline;
    const reportUnsaved = els.reportDialog.open && (reportDirty || reportSaveActive);
    const sessionUnsaved = els.sessionDialog.open && (sessionSaveActive || sessionFormBaseline && sessionFormSnapshot() !== sessionFormBaseline);
    if (patientUnsaved || reportUnsaved || sessionUnsaved || documentUploadActive) { event.preventDefault(); event.returnValue = ""; }
  });
  els.sessionClose.addEventListener("click", () => closeSessionEditor());
  els.sessionDialog.addEventListener("cancel", event => { event.preventDefault(); closeSessionEditor(); });
  els.refreshTimeline.addEventListener("click", () => currentPatient && renderTimeline(currentPatient));
  els.addDocument.addEventListener("click", () => { if (!currentPatient) return; els.documentForm.reset(); els.documentDate.value = todayKey(); els.documentMessage.textContent = ""; els.documentDialog.showModal(); });
  els.documentClose.addEventListener("click", () => { if (!documentUploadActive) els.documentDialog.close(); });
  els.documentDialog.addEventListener("cancel", event => { if (documentUploadActive) event.preventDefault(); });
  els.documentForm.addEventListener("submit", (event) => uploadDocument(event).catch((error) => { els.documentMessage.textContent = error.message; }));
  els.addScale.addEventListener("click", () => { if (!currentPatient) return; els.scaleForm.reset(); els.scaleDate.value = todayKey(); els.scaleMessage.textContent = ""; els.scaleDialog.showModal(); });
  els.scaleClose.addEventListener("click", () => els.scaleDialog.close());
  els.scaleForm.addEventListener("submit", (event) => saveScale(event).catch((error) => { els.scaleMessage.textContent = error.message; }));
  els.dictate.addEventListener("click", toggleDictation);
  els.printHistory.addEventListener("click", () => { try { printClinicalHistory(); } catch (error) { els.patientMessage.textContent = error.message; } });
  els.newReport.addEventListener("click", () => openReport());
  els.reportClose.addEventListener("click", () => closeReportEditor());
  els.reportDialog.addEventListener("cancel", event => { event.preventDefault(); closeReportEditor(); });
  els.reportForm.addEventListener("input", (event) => { if (event.target.matches("input,textarea,select")) scheduleReportAutoSave(); });
  els.reportForm.addEventListener("change", (event) => { if (event.target.matches("input,textarea,select")) scheduleReportAutoSave(); });
  els.reportType.addEventListener("change", () => { els.reportTitlePreview.textContent = els.reportType.value === "free" ? (document.querySelector("#clinic-free-report-title").value.trim() || "Informe clínico") : reportTypeLabel(els.reportType.value); healthReportInputs(); healthReportSelected(); scheduleReportAutoSave(); });
  // Separate data refresh from export: downloading must never silently overwrite clinician edits.
  const refreshReportButton = document.createElement("button");
  refreshReportButton.type = "button";
  refreshReportButton.id = "clinic-refresh-report-from-history";
  refreshReportButton.className = "clinic-secondary";
  refreshReportButton.textContent = "Actualizar desde historia clínica";
  els.generateReport.before(refreshReportButton);
  refreshReportButton.addEventListener("click", () => {
    if (!currentPatient || els.saveReport.disabled) return;
    if (reportHasContent() && !window.confirm("Se reemplazará el texto actual de los apartados por los registros clínicos disponibles. Los cambios manuales sin guardar se perderán. ¿Continuar?")) return;
    generateReportDraft();
    scheduleReportAutoSave();
  });
  document.querySelector("#clinic-free-report-title").addEventListener("input", (event) => { if (els.reportType.value === "free") els.reportTitlePreview.textContent = event.target.value.trim() || "Informe clínico"; });
  els.generateReport.addEventListener("click", () => { try { downloadHealthReportWord(); } catch (error) { els.reportMessage.textContent = error.message; } });
  els.saveReport.addEventListener("click", () => { if (reportSaveActive) { els.reportMessage.textContent = "Se está guardando el informe. Espera a la confirmación."; return; } if (healthReportSelected() && !reportHasContent()) generateReportDraft(); if (healthReportSelected() && !els.reportPurpose.value.trim()) { els.reportMessage.textContent = "Indica la finalidad del informe antes de guardarlo."; return; } persistReport("draft").then(() => { if (healthReportSelected()) els.reportMessage.textContent = "Borrador guardado en la historia clínica. La edición posterior del Word descargado no se sincroniza automáticamente."; }).catch((error) => { els.reportMessage.textContent = error.message; }); });
  els.approveReport.addEventListener("click", () => persistReport("approved").catch((error) => { els.reportMessage.textContent = error.message; }));
  $("#clinic-upload-revised-word")?.addEventListener("click", () => {
    if (!currentPatient) return;
    if (!closeReportEditor()) return;
    els.documentForm.reset();
    els.documentCategory.value = "other";
    els.documentDate.value = todayKey();
    els.documentNotes.value = "Versión Word revisada externamente. Comprobar identificación, contenido clínico y estado de firma antes de su uso.";
    els.documentMessage.textContent = "Selecciona el archivo .docx revisado. Se guardará en el almacenamiento privado de este paciente.";
    els.documentDialog.showModal();
  });

  window.ClinicReportPreparePrint = () => { if (els.reportType.value !== "free" && !els.reportId.value && !reportHasContent()) generateReportDraft(); };
  document.querySelector("#clinic-download-pdf").addEventListener("click", () => {
    try {
      if (!currentPatient || !window.ClinicPdfExport?.download) throw new Error("No se ha cargado el exportador PDF. Recarga la página.");
      const free = els.reportType.value === "free";
      const title = free ? (document.querySelector("#clinic-free-report-title").value.trim() || "Informe clínico") : els.reportTitlePreview.textContent;
      const sections = free ? [{ title: "", text: document.querySelector("#clinic-free-report-body").value }] : [
        { title: "Motivo y contexto", text: els.reportContext.value },
        { title: "Evolución clínica", text: els.reportEvolution.value },
        { title: "Intervenciones realizadas", text: els.reportInterventions.value },
        { title: healthReportSelected() ? "Estado actual y objetivos pendientes" : "Situación actual y recomendaciones", text: els.reportCurrent.value },
        ...(healthReportSelected() ? healthReportFields.map(([key,label]) => ({ title: label, text: healthReportInputs()[key].value })) : [])
      ];
      if (!sections.some(item => item.text?.trim())) throw new Error("Redacta el informe antes de descargarlo.");
      window.ClinicPdfExport.download({ title, patient: currentPatient.full_name, code: currentPatient.public_code, recipient: els.reportRecipient.value, purpose: els.reportPurpose.value, date: dateShort.format(new Date()), sections });
      els.reportMessage.textContent = "PDF descargado. Comprueba el documento antes de entregarlo.";
    } catch (error) { els.reportMessage.textContent = error.message; }
  });
  els.printReport.addEventListener("click", () => { try { window.ClinicReportPreparePrint(); printCurrentReport(); } catch (error) { els.reportMessage.textContent = error.message; } });
  els.newExercise.addEventListener("click", () => openExercise());
  els.exerciseLibrary?.addEventListener("change", () => {
    const template = exerciseTemplates.find((item) => item.id === els.exerciseLibrary.value) || null;
    applyExerciseTemplate(template);
    if (template) {
      els.exerciseRationale.value = template.summary || "";
      const document = normalizedPatientDocument(template);
      if (!document.example) {
        els.exerciseMessage.textContent = "Este material todavía no tiene un ejemplo trabajado. Puedes redactar un ejemplo manualmente, revisarlo y actualizar la biblioteca.";
      } else {
        els.exerciseMessage.textContent = "";
      }
    }
  });
  window.addEventListener("clinic-neuro-load-starter", (event) => {
    const draft = event.detail || {};
    if (!currentPatient) {
      if (els.exerciseMessage) els.exerciseMessage.textContent = "Selecciona primero un paciente para preparar el material.";
      return;
    }
    if (!draft.patient_document || !draft.title || !draft.domain) return;
    if (!els.exerciseDialog.open) openExercise();
    pendingAiMaterial = null;
    applyExerciseTemplate(null);
    const doc = { ...draft.patient_document, visual_blocks: Array.isArray(draft.patient_document.visual_blocks) ? draft.patient_document.visual_blocks : [] };
    if (els.materialType) els.materialType.value = "exercise";
    els.exerciseTemplateId.value = "";
    els.exerciseTitle.value = draft.title;
    els.exerciseContent.value = doc.instructions || "";
    fillPatientDocument(doc);
    const process = draft.domain;
    populateMaterialProcessOptions(process);
    if (els.materialProcess && !Array.from(els.materialProcess.options).some(option => option.value === process)) {
      const option = document.createElement("option");
      option.value = process;
      option.textContent = "Neuropsicología · " + process.replaceAll("_", " ");
      els.materialProcess.append(option);
      els.materialProcess.value = process;
    }
    els.exerciseRationale.value = "Borrador inicial " + (draft.code || "") +
      ". Revisión profesional: " + (draft.caution || "Comprobar adecuación y estímulos.") +
      " Registro: " + (draft.record || "") +
      (draft.professional_answer_key ? "\n\nUSO PROFESIONAL EXCLUSIVO · SOLUCIONES Y CRITERIOS (NO EN EL CUADERNO DEL PACIENTE)\n" + String(draft.professional_answer_key).slice(0,16000) : "");
    if (els.materialSearch) els.materialSearch.value = "";
    els.exerciseMessage.textContent = "Propuesta cargada. Antes de enviar revisa materiales, fechas, consignas, nivel de ayuda y el objetivo funcional. No está validada ni prescrita.";
  });

  els.materialSearch?.addEventListener("input", () => {
    populateExerciseLibrary("", els.materialSearch.value);
    if(els.materialAiCreate)els.materialAiCreate.disabled=!els.materialSearch.value.trim();
  });
  els.materialUseSearch?.addEventListener("click", () => {
    const value = els.materialSearch?.value?.trim() || "";
    if (!value) return;
    pendingAiMaterial = null;
    applyExerciseTemplate(null);
    els.exerciseTitle.value = value;
    els.exerciseContent.focus();
  });
  els.materialAiCreate?.addEventListener("click", async () => {
    const query = els.materialSearch?.value?.trim() || "";
    if (!query) return;

    const value = getSession();
    if (!value?.access_token) {
      els.exerciseMessage.textContent = "La sesión ha caducado. Vuelve a entrar en Gestión clínica.";
      return;
    }

    els.exerciseMessage.textContent = "Comprobando la biblioteca y preparando una propuesta…";
    els.materialAiCreate.disabled = true;

    try {
      const catalog = exerciseTemplates.map((template) => ({
        id: template.id,
        title: template.title,
        summary: template.summary || "",
        process_tags: template.process_tags || [],
        material_type: template.material_type || "exercise"
      }));

      const response = await fetch("/api/clinical/material-draft", {
        method: "POST",
        headers: {
          Authorization: "Bearer " + value.access_token,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          query,
          case_context: els.exerciseRationale.value.trim(),
          preferred_type: els.materialType?.value || "",
          preferred_process: els.materialProcess?.value || "",
          clinical_area: window.ClinicNeuroMaterials?.read?.().clinical_area || "psychology",
          neuro_profile: window.ClinicNeuroMaterials?.read?.().neuro_profile || null,
          catalog
        })
      });

      const body = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(body.error || "No se ha podido comprobar la biblioteca.");

      if (body.status === "existing" && body.existing_id) {
        const existing = exerciseTemplates.find((template) => template.id === body.existing_id);
        if (existing) {
          if (els.materialSearch) els.materialSearch.value = "";
          populateExerciseLibrary(existing.id);
          populateMaterialProcessOptions((existing.process_tags || [])[0] || "");
          if (els.materialType) els.materialType.value = existing.material_type || "exercise";
          applyExerciseTemplate(existing);
          els.exerciseRationale.value = existing.summary || body.reason || "";
          els.exerciseMessage.textContent = "Ya existe un material equivalente: " + existing.title;
          return;
        }
      }

      const material = body.material || {};
      pendingAiMaterial = material;
      els.exerciseTitle.value = material.title || query;
      if (els.materialType) els.materialType.value = material.material_type || "exercise";
      const aiPatientDocument = material.patient_document && typeof material.patient_document === "object" && !Array.isArray(material.patient_document)
        ? { ...materialPatientDefaults(material.material_type || "exercise", material.summary || "", material.instructions || "", material.duration_minutes), ...material.patient_document, frequency: material.patient_document.frequency || materialPatientDefaults(material.material_type || "exercise", material.summary || "", material.instructions || "", material.duration_minutes).frequency, instructions: material.patient_document.instructions || material.instructions || "" }
        : materialPatientDefaults(material.material_type || "exercise", material.summary || "", material.instructions || "", material.duration_minutes);
      els.exerciseContent.value = aiPatientDocument.instructions || material.instructions || "";
      fillPatientDocument(aiPatientDocument);
      els.exerciseRationale.value = material.summary || body.reason || "";

      const process = (material.process_tags || [])[0] || "";
      populateMaterialProcessOptions(process);
      if (process && els.materialProcess && !Array.from(els.materialProcess.options).some((option) => option.value === process)) {
        const option = document.createElement("option");
        option.value = process;
        option.textContent = process;
        els.materialProcess.append(option);
        els.materialProcess.value = process;
      }

      els.exerciseMessage.textContent = "No estaba en la biblioteca. La IA ha preparado una propuesta. Revísala y pulsa «Añadir a la biblioteca» para incorporarla.";
      els.exerciseContent.focus();
    } catch (error) {
      els.exerciseMessage.textContent = error?.message || "No se ha podido generar la propuesta.";
    } finally {
      els.materialAiCreate.disabled = false;
    }
  });
  [els.exerciseDuration, els.exerciseFrequency, els.exerciseIntroduction, els.exerciseWhy, els.exerciseObjective, els.exerciseContent, els.exerciseExample, els.exerciseRecord, els.exerciseSafety, els.exerciseRemember, els.exerciseSessionQuestions]
    .filter(Boolean)
    .forEach((field) => field.addEventListener("input", () => renderPatientDocumentQuality()));

  els.materialAiEnrich?.addEventListener("click", async () => {
    const title = els.exerciseTitle.value.trim();
    if (!title || !els.exerciseContent.value.trim()) {
      els.exerciseMessage.textContent = "Selecciona o prepara un material antes de completar la ficha con IA.";
      return;
    }
    const value = getSession();
    if (!value?.access_token) {
      els.exerciseMessage.textContent = "La sesión ha caducado. Vuelve a entrar en Gestión clínica.";
      return;
    }

    const existing = exerciseTemplates.find((item) => item.id === els.exerciseTemplateId.value) || null;
    els.exerciseMessage.textContent = window.ClinicNeuroMaterials?.read?.().clinical_area === "neuropsychology"
      ? "Preparando una semana de actividades neuropsicológicas detalladas…"
      : "Preparando cuaderno personalizado para dos semanas…";
    els.materialAiEnrich.disabled = true;
    try {
      const response = await fetch("/api/clinical/material-enrich", {
        method: "POST",
        headers: {
          Authorization: "Bearer " + value.access_token,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          title,
          case_context: els.exerciseRationale.value.trim(),
          material_type: els.materialType?.value || existing?.material_type || "exercise",
          summary: existing?.summary || pendingAiMaterial?.summary || els.exerciseObjective.value.trim(),
          process_tags: els.materialProcess?.value ? [els.materialProcess.value] : (existing?.process_tags || []),
          patient_document: (() => { const { source_document_id, ...doc } = patientDocumentFromForm(els.materialType?.value || existing?.material_type || "exercise"); return { ...doc, visual_blocks: (doc.visual_blocks || []).filter(b => b.type !== "image").map(({ data, ...rest }) => rest) }; })()
        })
      });
      const body = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(body.error || "No se ha podido completar la ficha.");
      const current = patientDocumentFromForm(els.materialType?.value || "exercise");
      const document = body.patient_document || {};
      const preservedImages = (current.visual_blocks || []).filter(block => block.type === "image");
      const generatedVisuals = Array.isArray(document.visual_blocks) ? document.visual_blocks : (current.visual_blocks || []).filter(block => block.type !== "image");
      const mergedDocument = { ...current, ...document, visual_blocks: [...preservedImages, ...generatedVisuals].slice(0, 8) };
      fillPatientDocument(mergedDocument);
      els.exerciseContent.value = mergedDocument.instructions || els.exerciseContent.value;
      els.exerciseMessage.textContent = existing
        ? "Ficha completada. Revísala y pulsa «Actualizar biblioteca» si quieres conservar esta versión."
        : "Ficha completada. Revísala antes de añadirla a la biblioteca o enviarla.";
    } catch (error) {
      els.exerciseMessage.textContent = error?.message || "No se ha podido completar la ficha con IA.";
    } finally {
      els.materialAiEnrich.disabled = false;
    }
  });

  els.addMaterialLibrary?.addEventListener("click", async () => {
    const title = els.exerciseTitle.value.trim();
    const content = els.exerciseContent.value.trim();
    const process = els.materialProcess?.value || "";
    const materialType = els.materialType?.value || "exercise";
    const existing = exerciseTemplates.find((item) => item.id === els.exerciseTemplateId.value) || null;
    const neuroCheck = window.ClinicNeuroMaterials?.validate?.(patientDocumentFromForm(materialType));
    if (neuroCheck && !neuroCheck.ok) { els.exerciseMessage.textContent = "Revisa la ficha: " + neuroCheck.issues.join("; "); return; }
    if (window.ClinicNeuroMaterials?.read?.().clinical_area === "neuropsychology" && !document.getElementById("clinic-neuro-reviewed")?.checked) {
      els.exerciseMessage.textContent = "Confirma la revisión profesional antes de incorporar la actividad neuropsicológica a la biblioteca.";
      return;
    }
    if (!title || !content || !process) {
      els.exerciseMessage.textContent = "Para guardar el material indica título, contenido y categoría.";
      return;
    }
    if (!els.exerciseIntroduction.value.trim() || !els.exerciseWhy.value.trim()) {
      els.exerciseMessage.textContent = "Completa la introducción y «Por qué hacemos este ejercicio» antes de guardarlo.";
      return;
    }

    const duration = Number(els.exerciseDuration.value);
    const payload = {
      title,
      summary: existing?.summary || pendingAiMaterial?.summary || els.exerciseObjective.value.trim() || "Material de la biblioteca clínica.",
      instructions: content,
      process_tags: [process],
      duration_minutes: Number.isFinite(duration) && duration > 0 ? Math.min(180, Math.round(duration)) : existing?.duration_minutes || (materialType === "psychoeducation" ? 10 : null),
      burden: ["low", "medium", "high"].includes(pendingAiMaterial?.burden)
        ? pendingAiMaterial.burden
        : existing?.burden || "low",
      status: "active",
      material_type: materialType,
      phase: pendingAiMaterial?.phase || existing?.phase || (materialType === "psychoeducation" ? "orientation" : "practice"),
      objectives: Array.isArray(pendingAiMaterial?.objectives) && pendingAiMaterial.objectives.length
        ? pendingAiMaterial.objectives
        : els.exerciseObjective.value.trim() ? [els.exerciseObjective.value.trim()] : (existing?.objectives || []),
      cautions: Array.isArray(pendingAiMaterial?.cautions) ? pendingAiMaterial.cautions : (existing?.cautions || []),
      sequence_rank: Number.isFinite(Number(pendingAiMaterial?.sequence_rank))
        ? Number(pendingAiMaterial.sequence_rank)
        : Number(existing?.sequence_rank || 50),
      patient_document: (() => {
        // Reusable templates must NEVER retain a patient-specific document reference.
        const { source_document_id, ...documentForLibrary } = patientDocumentFromForm(materialType);
        return documentForLibrary;
      })(),
      patient_facing: true,
      updated_at: new Date().toISOString()
    };

    els.exerciseMessage.textContent = existing ? "Actualizando biblioteca…" : "Añadiendo a la biblioteca…";
    els.addMaterialLibrary.disabled = true;
    try {
      const rows = existing
        ? await rest(`clinical_exercise_templates?id=eq.${encodeURIComponent(existing.id)}&select=*`, {
            method: "PATCH",
            headers: { Prefer: "return=representation" },
            body: JSON.stringify(payload)
          })
        : await rest("clinical_exercise_templates?select=*", {
            method: "POST",
            headers: { Prefer: "return=representation" },
            body: JSON.stringify(payload)
          });
      const saved = rows?.[0];
      if (!saved) throw new Error("No se ha podido recuperar el material guardado.");
      exerciseTemplates = existing
        ? exerciseTemplates.map((item) => item.id === saved.id ? saved : item)
        : [...exerciseTemplates, saved];
      pendingAiMaterial = null;
      if (els.materialSearch) els.materialSearch.value = "";
      populateExerciseLibrary(saved.id);
      populateMaterialProcessOptions(process);
      applyExerciseTemplate(saved);
      els.exerciseMessage.textContent = existing
        ? "Biblioteca actualizada. La nueva versión queda lista para futuras asignaciones."
        : "Añadido a la biblioteca. Ya puedes asignarlo o enviarlo.";
    } catch (error) {
      els.exerciseMessage.textContent = error?.message || "No se ha podido guardar el material.";
    } finally {
      els.addMaterialLibrary.disabled = false;
    }
  });

  els.previewMaterial?.addEventListener("click", () => {
    const title = els.exerciseTitle.value.trim();
    if (!title || !els.exerciseContent.value.trim()) {
      els.exerciseMessage.textContent = "Completa al menos el título y el contenido para ver la vista del paciente.";
      return;
    }
    openPatientMaterialPreview(title, patientDocumentFromForm(els.materialType?.value || "exercise"), "html", false)
      .catch((error) => { els.exerciseMessage.textContent = error.message; });
  });

  els.previewPdf?.addEventListener("click", () => {
    const title = els.exerciseTitle.value.trim();
    if (!title || !els.exerciseContent.value.trim()) {
      els.exerciseMessage.textContent = "Completa al menos el título y el contenido para generar el PDF de prueba.";
      return;
    }
    openPatientMaterialPreview(title, patientDocumentFromForm(els.materialType?.value || "exercise"), "pdf", true)
      .catch((error) => { els.exerciseMessage.textContent = error.message; });
  });

  els.exerciseClose.addEventListener("click", () => els.exerciseDialog.close());
  els.interactiveAddField?.addEventListener("click", () => {
    if (interactiveFormFields.length >= 30) { els.exerciseMessage.textContent = "Máximo 30 preguntas por objetivo."; return; }
    interactiveFormFields.push({ id: "f_" + crypto.randomUUID().replaceAll("-", "").slice(0, 12), label: "",
      type: "long_text", help: "", options: [] });
    invalidatePdfFormReview();
    renderInteractiveFields();
    els.interactiveFormList?.lastElementChild?.querySelector("textarea")?.focus();
  });
  // The signoff is invalidated by edited text, changed options, or question types.
  // Email recipients and the review checkbox itself are not clinical content.
  for (const eventName of ["input", "change"]) {
    els.exerciseForm.addEventListener(eventName, (event) => {
      const target = event.target;
      if (!target || target.id === "clinic-form-source-reviewed" ||
          target.id === "clinic-exercise-email" || target.id === "clinic-exercise-email-secondary") return;
      invalidatePdfFormReview();
    });
  }
  document.getElementById("clinic-publish-form")?.addEventListener("click", async (event) => {
    const button = event.currentTarget;
    button.disabled = true;
    try { await saveExercise(false, true); }
    catch (error) { els.exerciseMessage.textContent = error?.message || "No se ha podido publicar el formulario."; }
    finally { button.disabled = false; }
  });
  els.saveExercise.addEventListener("click", () => saveExercise(false).catch((error) => { els.exerciseMessage.textContent = error.message; }));
  els.exerciseForm.addEventListener("submit", (event) => { event.preventDefault(); saveExercise(true).catch((error) => { els.exerciseMessage.textContent = error.message; }); });
  els.generateDraft.addEventListener("click", () => { generateStructuredDraft(); scheduleSessionAutoSave(); });
  els.addGoal.addEventListener("click", async () => {
    if (!currentPatient) return;
    const title = window.prompt("Escribe el objetivo terapéutico:");
    if (!title?.trim()) return;
    try {
      const rows = await rest("clinical_goals?select=*", {
        method: "POST", headers: { Prefer: "return=representation" },
        body: JSON.stringify({ patient_id: currentPatient.id, title: title.trim() }),
      });
      if (rows?.[0]) clinicalGoals.push(rows[0]);
      const selected = markerValues(els.sessionGoals);
      renderSessionGoals(currentPatient.id, selected);
    } catch (error) { els.sessionMessage.textContent = error.message; }
  });
  els.saveDraft.addEventListener("click", () => persistClinicalSession("draft").catch((error) => { els.sessionMessage.textContent = error.message; }));
  els.sessionForm.addEventListener("input", event => { if (event.target.matches("input,textarea,select")) scheduleSessionAutoSave(); });
  els.sessionForm.addEventListener("change", event => { if (event.target.matches("input,textarea,select")) scheduleSessionAutoSave(); });
  els.sessionForm.addEventListener("submit", (event) => {
    event.preventDefault();
    persistClinicalSession("approved").catch((error) => { els.sessionMessage.textContent = error.message; });
  });
  [els.newPatientDialog, els.exerciseDialog, els.documentDialog, els.scaleDialog].filter(Boolean).forEach((dialog) => dialog.addEventListener("click", (event) => {
    if (event.target === dialog && !(dialog === els.documentDialog && documentUploadActive)) dialog.close();
  }));

  (async function init() {
    els.date.textContent = dateLong.format(new Date());
    session = getSession();
    const user = await fetchCurrentUser();
    if (!user) {
      saveSession(null);
      window.location.replace("/admin/clinica/acceso/?next=%2Fadmin%2F");
      return;
    }
    showApp();
    const requestedView = new URL(window.location.href).searchParams.get("view");
    if (["today", "patients"].includes(requestedView)) setView(requestedView);
    loadData().catch((error) => setMessage(error.message));
  })();
})();
