(() => {
  "use strict";

  const REST_URL = "https://grgyvdxkjdstdyumdfyg.supabase.co/rest/v1";
  const KEY = "sb_publishable_b2MRfP0bPti87V2FXCzHGw_Y9vvcbii";
  const ZONE = "Europe/Madrid";
  const headers = { apikey: KEY, "Content-Type": "application/json" };

  const $ = (selector) => document.querySelector(selector);
  const form = $("#booking-form");
  const statusEl = $("#slots-status");
  if (!form || !statusEl) return;

  const ca = document.querySelector(".booking-page")?.getAttribute("lang") === "ca";
  const locale = ca ? "ca-ES" : "es-ES";
  const translations = {
  "Psicología General Sanitaria": "Psicologia General Sanitària",
  "Neuropsicología": "Neuropsicologia",
  "Introduce tú el código si dispones de uno. Solo para primeras visitas de psicología. No se realiza ningún cobro al reservar.": "Introdueix el codi si en disposes. Només per a primeres visites de psicologia. No es fa cap cobrament en reservar.",
  "Código no aplicable. Solo disponible para primeras visitas de psicología.": "Codi no aplicable. Només disponible per a primeres visites de psicologia.",
  "Comprobando código…": "Comprovant el codi…",
  "No se ha podido comprobar el código.": "No s’ha pogut comprovar el codi.",
  "Código no disponible. Puedes retirarlo y reservar al precio habitual.": "Codi no disponible. Pots retirar-lo i reservar al preu habitual.",
  "Descuento de ": "Descompte de ",
  " € aplicado provisionalmente. No se realiza ningún cobro al reservar. Solo un descuento por paciente, sujeto a comprobación.": " € aplicat provisionalment. No es fa cap cobrament en reservar. Només un descompte per pacient, subjecte a comprovació.",
  "No se ha podido comprobar el código. Retíralo para reservar al precio habitual o inténtalo de nuevo.": "No s’ha pogut comprovar el codi. Retira’l per reservar al preu habitual o torna-ho a provar.",
  "No hay citas disponibles en los próximos 30 días. Puedes consultar otras opciones por correo.": "No hi ha cites disponibles durant els pròxims 30 dies. Pots consultar altres opcions per correu.",
  "Primera cita disponible": "Primera cita disponible",
  "Sin horarios": "Sense horaris",
  "Todavía no has elegido un horario.": "Encara no has triat cap horari.",
  "Consultando disponibilidad…": "Consultant disponibilitat…",
  "Elegir otra fecha": "Triar una altra data",
  "Ocultar calendario": "Amagar el calendari",
  "No hemos podido cargar los horarios. Prueba a consultar de nuevo o utiliza el correo de contacto sin enviar información de salud.": "No hem pogut carregar els horaris. Torna-ho a provar o utilitza el correu de contacte sense enviar informació de salut.",
  "Aplica el código o retíralo antes de reservar.": "Aplica el codi o retira’l abans de reservar.",
  "Selecciona primero una fecha y una hora.": "Tria primer una data i una hora.",
  "Escribe tu nombre y apellidos.": "Escriu el teu nom i cognoms.",
  "Escribe tu correo electrónico.": "Escriu el teu correu electrònic.",
  "Comprueba que el correo electrónico sea válido.": "Comprova que el correu electrònic sigui vàlid.",
  "Escribe tu número de teléfono.": "Escriu el teu número de telèfon.",
  "Registrando…": "Registrant…",
  "Ese horario acaba de reservarse. Elige otro.": "Aquest horari s’acaba de reservar. Tria’n un altre.",
  "Solicitud registrada. El horario queda reservado mientras comprobamos que eres paciente actual.": "Sol·licitud registrada. L’horari queda reservat mentre comprovem que ets pacient actual.",
  "Reserva registrada correctamente. Recibirás la confirmación por el canal indicado.": "Reserva registrada correctament. Rebràs la confirmació pel canal indicat.",
  " No se ha realizado ningún cobro online.": " No s’ha fet cap cobrament en línia.",
  "No hemos podido iniciar el calendario. Recarga la página.": "No hem pogut iniciar el calendari. Torna a carregar la pàgina."
};
  const t = value => ca ? translations[value] || value : value;
  const state = { duration: 60, slots: [], selected: null, month: null, selectedDate: null };
  let appliedPromo = null;
  let promoRequest = 0;
  const promoInput = $("#booking-promo-code");
  const promoStatus = $("#booking-promo-status");
  const promoButton = $("#booking-promo-apply");
  const SERVICES = {
    psicologia_general_sanitaria: {
      label: t("Psicología General Sanitaria"),
      price: 60,
    },
    neuropsicologia: {
      label: t("Neuropsicología"),
      price: 75,
    },
  };

  const els = {
    status: statusEl,
    retry: $("#retry-availability"),
    first: $("#first-available"),
    toggle: $("#toggle-calendar"),
    calendar: $("#calendar-section"),
    title: $("#calendar-title"),
    grid: $("#calendar-grid"),
    times: $("#day-times"),
    prev: $("#calendar-prev"),
    next: $("#calendar-next"),
    selected: $("#selected-slot"),
    summary: $("#selection-summary"),
    submit: $("#booking-submit"),
    message: $("#form-message"),
    selectedServiceName: $("#selected-service-name"),
    selectedServicePrice: $("#selected-service-price"),
  };

  const dateFmt = new Intl.DateTimeFormat(locale, {
    weekday: "long", day: "numeric", month: "long", timeZone: ZONE,
  });
  const timeFmt = new Intl.DateTimeFormat(locale, {
    hour: "2-digit", minute: "2-digit", hour12: false, timeZone: ZONE,
  });
  const monthFmt = new Intl.DateTimeFormat(locale, {
    month: "long", year: "numeric", timeZone: "UTC",
  });

  const sentenceCase = (value) => value.charAt(0).toUpperCase() + value.slice(1);

  function patientTypeValue() {
    const field = form.elements.namedItem("patient_type");
    return field && typeof field.value === "string" ? field.value : "new";
  }

  function serviceCodeValue() {
    const field = form.elements.namedItem("service_code");
    const value = field && typeof field.value === "string" ? field.value : "psicologia_general_sanitaria";
    return SERVICES[value] ? value : "psicologia_general_sanitaria";
  }

  function dateKey(iso) {
    const parts = new Intl.DateTimeFormat("en-CA", {
      year: "numeric", month: "2-digit", day: "2-digit", timeZone: ZONE,
    }).formatToParts(new Date(iso));
    const values = Object.fromEntries(parts.map((part) => [part.type, part.value]));
    return `${values.year}-${values.month}-${values.day}`;
  }

  function formatSlot(slot) {
    return `${sentenceCase(dateFmt.format(new Date(slot.starts_at)))}, ${timeFmt.format(new Date(slot.starts_at))}–${timeFmt.format(new Date(slot.ends_at))}`;
  }

  function showMessage(text, type = "") {
    if (!els.message) return;
    els.message.textContent = text;
    els.message.className = `form-message${type ? ` form-message-${type}` : ""}`;
    if (type === "error") window.gtag?.("event", "booking_form_error");
  }

  async function rpc(path, body) {
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 12000);
    try {
      return await fetch(`${REST_URL}/rpc/${path}`, {
        method: "POST",
        headers,
        body: JSON.stringify(body),
        signal: controller.signal,
        cache: "no-store",
      });
    } finally {
      window.clearTimeout(timeout);
    }
  }

  function promoCode() { return (promoInput?.value || "").trim().toUpperCase(); }
  function displayPrice() {
    const base = SERVICES[serviceCodeValue()].price;
    return appliedPromo && appliedPromo.code === promoCode() && serviceCodeValue() === "psicologia_general_sanitaria" && patientTypeValue() === "new"
      ? base - appliedPromo.discount : base;
  }
  function resetPromo() {
    promoRequest++;
    appliedPromo = null;
    if (promoButton) promoButton.disabled = false;
    if (promoStatus) promoStatus.textContent = t("Introduce tú el código si dispones de uno. Solo para primeras visitas de psicología. No se realiza ningún cobro al reservar.");
    updateServiceChoice();
  }
  async function applyPromo() {
    resetPromo();
    const code = promoCode();
    if (!code) return;
    if (!/^[A-Z0-9_-]{3,32}$/.test(code) || serviceCodeValue() !== "psicologia_general_sanitaria" || patientTypeValue() !== "new") {
      if (promoStatus) promoStatus.textContent = t("Código no aplicable. Solo disponible para primeras visitas de psicología.");
      return;
    }
    const request = ++promoRequest;
    if (promoButton) promoButton.disabled = true;
    if (promoStatus) promoStatus.textContent = t("Comprobando código…");
    try {
      const response = await rpc("quote_booking_promo", {p_code: code, p_service_code:serviceCodeValue(), p_patient_type:patientTypeValue()});
      if (!response.ok) throw new Error(t("No se ha podido comprobar el código."));
      const discount = await response.json();
      if (request !== promoRequest) return;
      if (typeof discount !== "number" || !Number.isFinite(discount) || discount <= 0 || discount >= 60) {
        if (promoStatus) promoStatus.textContent = t("Código no disponible. Puedes retirarlo y reservar al precio habitual.");
        return;
      }
      appliedPromo = {code,discount};
      if (promoStatus) promoStatus.textContent = t("Descuento de ") + discount.toLocaleString(locale) + t(" € aplicado provisionalmente. No se realiza ningún cobro al reservar. Solo un descuento por paciente, sujeto a comprobación.");
      updateServiceChoice();
    } catch {
      if (request === promoRequest && promoStatus) promoStatus.textContent = t("No se ha podido comprobar el código. Retíralo para reservar al precio habitual o inténtalo de nuevo.");
    } finally {
      if (request === promoRequest && promoButton) promoButton.disabled = false;
    }
  }
  promoButton?.addEventListener("click", applyPromo);
  promoInput?.addEventListener("input", resetPromo);
  promoInput?.addEventListener("keydown", event => { if (event.key === "Enter") { event.preventDefault(); void applyPromo(); } });
  function updateSelectionSummary() {
    if (!state.selected || !els.summary) return;
    const service = SERVICES[serviceCodeValue()];
    els.summary.innerHTML = `<strong>${formatSlot(state.selected)}</strong><span>${service.label} · ${state.duration} ${ca ? "minuts" : "minutos"} · ${displayPrice().toLocaleString(locale)} €</span>`;
  }

  function updateServiceChoice() {
    const service = SERVICES[serviceCodeValue()];
    if (els.selectedServiceName) els.selectedServiceName.textContent = service.label;
    if (els.selectedServicePrice) els.selectedServicePrice.textContent = `${displayPrice().toLocaleString(locale)} €`;
    const firstPrice = els.first?.querySelector(".first-slot-price");
    if (firstPrice) firstPrice.textContent = `${state.duration} ${ca ? "minuts" : "minutos"} · ${displayPrice().toLocaleString(locale)} €`;
    updateSelectionSummary();
  }

  function selectSlot(slot) {
    state.selected = slot;
    if (els.selected) els.selected.value = slot.starts_at;
    updateSelectionSummary();
    if (els.submit) els.submit.disabled = false;
    showMessage("");
    window.gtag?.("event", "booking_slot_selected");
    if (window.matchMedia("(max-width: 760px)").matches) {
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.setTimeout(() => form.scrollIntoView({ behavior: reduce ? "instant" : "smooth", block: "start" }), 180);
    }
    document.querySelectorAll(".time-option, .first-slot-button").forEach((button) => {
      const selected = button.dataset.startsAt === slot.starts_at;
      button.classList.toggle("is-selected", selected);
      button.setAttribute("aria-pressed", String(selected));
    });
  }

  function slotButton(slot, className) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = className;
    button.dataset.startsAt = slot.starts_at;
    button.setAttribute("aria-pressed", "false");
    button.textContent = className === "time-option" ? timeFmt.format(new Date(slot.starts_at)) : formatSlot(slot);
    button.addEventListener("click", () => selectSlot(slot));
    return button;
  }

  function slotsByDate() {
    return state.slots.reduce((map, slot) => {
      const key = dateKey(slot.starts_at);
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(slot);
      return map;
    }, new Map());
  }

  function renderFirst() {
    els.first?.replaceChildren();
    if (!state.slots.length) {
      els.status.textContent = t("No hay citas disponibles en los próximos 30 días. Puedes consultar otras opciones por correo.");
      if (els.retry) els.retry.hidden = false;
      window.gtag?.("event", "booking_no_slots");
      if (els.first) els.first.hidden = true;
      if (els.toggle) els.toggle.hidden = true;
      if (els.calendar) els.calendar.hidden = true;
      return;
    }
    els.status.textContent = "Primera cita disponible";
    const label = document.createElement("span");
    label.className = "first-slot-price";
    label.textContent = `${state.duration} ${ca ? "minuts" : "minutos"} · ${displayPrice().toLocaleString(locale)} €`;
    els.first?.append(slotButton(state.slots[0], "first-slot-button"), label);
    if (els.first) els.first.hidden = false;
    if (els.toggle) els.toggle.hidden = false;
  }

  function renderTimes(key, restoreFocus = false) {
    state.selectedDate = key;
    const daySlots = slotsByDate().get(key) || [];
    els.times?.replaceChildren();
    const heading = document.createElement("h4");
    heading.textContent = daySlots.length ? sentenceCase(dateFmt.format(new Date(daySlots[0].starts_at))) : t("Sin horarios");
    const options = document.createElement("div");
    options.className = "time-options";
    daySlots.forEach((slot) => options.append(slotButton(slot, "time-option")));
    els.times?.append(heading, options);
    renderCalendar();
    if (restoreFocus) els.grid?.querySelector(`button[data-date="${key}"]`)?.focus();
  }

  function renderCalendar() {
    if (!state.month || !state.slots.length || !els.grid || !els.title) return;
    const available = slotsByDate();
    const year = state.month.getUTCFullYear();
    const month = state.month.getUTCMonth();
    const firstWeekday = (new Date(Date.UTC(year, month, 1)).getUTCDay() + 6) % 7;
    const totalDays = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
    els.title.textContent = sentenceCase(monthFmt.format(state.month));
    els.grid.replaceChildren();

    for (let i = 0; i < firstWeekday; i += 1) {
      const empty = document.createElement("span");
      empty.className = "calendar-empty";
      els.grid.append(empty);
    }
    for (let day = 1; day <= totalDays; day += 1) {
      const key = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
      const button = document.createElement("button");
      button.type = "button";
      button.className = "calendar-day";
      button.dataset.date = key;
      button.setAttribute("aria-pressed", String(state.selectedDate === key));
      button.textContent = String(day);
      button.disabled = !available.has(key);
      button.classList.toggle("has-slots", available.has(key));
      button.classList.toggle("is-selected", state.selectedDate === key);
      button.setAttribute("aria-label", available.has(key) ? `${day}, ${ca ? "amb cites disponibles" : "con citas disponibles"}` : `${day}, ${ca ? "sense disponibilitat" : "sin disponibilidad"}`);
      if (available.has(key)) button.addEventListener("click", () => renderTimes(key, true));
      els.grid.append(button);
    }

    const firstDate = new Date(state.slots[0].starts_at);
    const lastDate = new Date(state.slots[state.slots.length - 1].starts_at);
    const firstMonth = new Date(Date.UTC(firstDate.getFullYear(), firstDate.getMonth(), 1));
    const lastMonth = new Date(Date.UTC(lastDate.getFullYear(), lastDate.getMonth(), 1));
    if (els.prev) els.prev.disabled = state.month <= firstMonth;
    if (els.next) els.next.disabled = state.month >= lastMonth;
  }

  async function loadSlots() {
    state.selected = null;
    state.selectedDate = null;
    if (els.selected) els.selected.value = "";
    if (els.submit) els.submit.disabled = true;
    if (els.summary) els.summary.textContent = t("Todavía no has elegido un horario.");
    els.status.textContent = t("Consultando disponibilidad…");
    if (els.retry) els.retry.hidden = true;
    if (els.first) els.first.hidden = true;
    if (els.toggle) {
      els.toggle.hidden = true;
      els.toggle.setAttribute("aria-expanded", "false");
      els.toggle.textContent = t("Elegir otra fecha");
    }
    if (els.calendar) els.calendar.hidden = true;
    els.times?.replaceChildren();

    try {
      const response = await rpc("get_public_appointment_starts", {});
      if (!response.ok) {
        const detail = await response.text().catch(() => "");
        throw new Error(`HTTP ${response.status}${detail ? ` · ${detail}` : ""}`);
      }
      const data = await response.json();
      if (!Array.isArray(data)) throw new Error("Respuesta de disponibilidad no válida");
      state.slots = data;
      if (state.slots.length) {
        const first = new Date(state.slots[0].starts_at);
        state.month = new Date(Date.UTC(first.getFullYear(), first.getMonth(), 1));
      }
      renderFirst();
    } catch (error) {
      console.error("[booking] Error al cargar disponibilidad", error);
      els.status.textContent = t("No hemos podido cargar los horarios. Prueba a consultar de nuevo o utiliza el correo de contacto sin enviar información de salud.");
      if (els.retry) els.retry.hidden = false;
      window.gtag?.("event", "booking_availability_error");
    }
  }

  els.retry?.addEventListener("click", () => loadSlots());

  els.toggle?.addEventListener("click", () => {
    if (!els.calendar) return;
    els.calendar.hidden = !els.calendar.hidden;
    els.toggle.setAttribute("aria-expanded", String(!els.calendar.hidden));
    els.toggle.textContent = els.calendar.hidden ? t("Elegir otra fecha") : t("Ocultar calendario");
    if (!els.calendar.hidden) renderCalendar();
  });
  els.prev?.addEventListener("click", () => {
    if (!state.month) return;
    state.month = new Date(Date.UTC(state.month.getUTCFullYear(), state.month.getUTCMonth() - 1, 1));
    renderCalendar();
  });
  els.next?.addEventListener("click", () => {
    if (!state.month) return;
    state.month = new Date(Date.UTC(state.month.getUTCFullYear(), state.month.getUTCMonth() + 1, 1));
    renderCalendar();
  });
  document.querySelectorAll('input[name="service_code"]').forEach((input) => input.addEventListener("change", resetPromo));
  document.querySelectorAll('input[name="patient_type"]').forEach(input => input.addEventListener("change", resetPromo));

  // Al llegar desde las páginas de evaluación, se selecciona neuropsicología.
  // El fragmento de URL no se transmite al servidor ni añade datos clínicos a la reserva.
  if (window.location.hash === "#neuropsicologia") {
    const choice = document.querySelector('input[name="service_code"][value="neuropsicologia"]');
    if (choice) choice.checked = true;
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const name = String(data.get("patient_name") || "").trim();
    const email = String(data.get("patient_email") || "").trim();
    const phone = String(data.get("patient_phone") || "").trim();
    const patientType = String(data.get("patient_type") || "new");
    const serviceCode = serviceCodeValue();
    const isExisting = patientType === "existing";

    if (promoCode() && (!appliedPromo || appliedPromo.code !== promoCode())) return showMessage(t("Aplica el código o retíralo antes de reservar."), "error");
    if (!state.selected) return showMessage(t("Selecciona primero una fecha y una hora."), "error");
    if (!name) return showMessage(t("Escribe tu nombre y apellidos."), "error");
    if (!email) return showMessage(t("Escribe tu correo electrónico."), "error");
    if (!form.elements.patient_email.checkValidity()) return showMessage(t("Comprueba que el correo electrónico sea válido."), "error");
    if (!phone) return showMessage(t("Escribe tu número de teléfono."), "error");
    window.gtag?.("event", "booking_submit");
    els.submit.disabled = true;
    els.submit.textContent = t("Registrando…");
    try {
      const response = await rpc("create_public_booking_quick", {
        p_starts_at: state.selected.starts_at,
        p_duration_minutes: state.duration,
        p_patient_name: name,
        p_patient_email: email,
        p_patient_phone: phone,
        p_patient_type: patientType,
        p_service_code: serviceCode,
        ...(appliedPromo ? {p_promo_code: appliedPromo.code} : {}),
      });
      if (!response.ok) {
        const body = await response.json().catch(() => ({}));
        const message = String(body.message || body.details || body.hint || "");
        if (message.includes("ya no está disponible")) {
          throw new Error(t("Ese horario acaba de reservarse. Elige otro."));
        }
        throw new Error(message ? `No se ha podido registrar la reserva: ${message}` : `No se ha podido registrar la reserva (HTTP ${response.status}).`);
      }

      const existingMessage = t("Solicitud registrada. El horario queda reservado mientras comprobamos que eres paciente actual.");
      const newMessage = t("Reserva registrada correctamente. Recibirás la confirmación por el canal indicado.");
      form.reset();
      resetPromo();
      state.duration = 60;
      showMessage((isExisting ? existingMessage : newMessage) + t(" No se ha realizado ningún cobro online."), "success");
      updateServiceChoice();
      await loadSlots();
    } catch (error) {
      console.error("[booking] Error al registrar", error);
      showMessage(ca ? "No s’ha pogut registrar la reserva. Torna-ho a provar d’aquí a uns minuts o consulta un altre horari." : `${error.message} Inténtalo de nuevo dentro de unos minutos.`, "error");
      els.submit.disabled = false;
    } finally {
      els.submit.innerHTML = 'Confirmar reserva <span aria-hidden="true">→</span>';
    }
  });

  try {
    updateServiceChoice();
    loadSlots();
  } catch (error) {
    console.error("[booking] Error de inicialización", error);
    els.status.textContent = t("No hemos podido iniciar el calendario. Recarga la página.");
  }
})();