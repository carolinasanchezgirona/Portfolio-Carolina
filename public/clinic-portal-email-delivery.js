(() => {
  "use strict";
  const button = document.getElementById("clinic-portal-email-delivery");
  const status = document.getElementById("clinic-portal-email-status");
  const events = document.getElementById("clinic-portal-email-events");
  const field = document.getElementById("clinic-patient-id");
  const dialog = document.getElementById("clinic-patient-dialog");
  if (!button || !status || !events || !field || !dialog) return;
  let generation = 0;
  let controller;
  const labels = {
    accepted: "Aceptado por el proveedor · entrega no confirmada",
    delivered: "Entregado al servidor destinatario",
    deferred: "Entrega aplazada o rebote temporal",
    rejected: "Rechazado o bloqueado",
    error: "Error de envío",
    unknown: "Estado no concluyente",
  };
  function reset() {
    generation++;
    if (controller) controller.abort();
    button.disabled = false;
    events.replaceChildren();
    status.textContent = "";
  }
  new MutationObserver(reset).observe(dialog, { attributes: true, attributeFilter: ["hidden"] });
  new MutationObserver(reset).observe(field, { attributes: true, attributeFilter: ["value"] });
  button.addEventListener("click", async () => {
    reset();
    const current = generation;
    const id = field.value;
    if (!id || dialog.hidden) { status.textContent = "Selecciona una ficha guardada."; return; }
    let token;
    try { token = JSON.parse(sessionStorage.getItem("dememoria_admin_session") || "null")?.access_token; } catch {}
    if (!token) { status.textContent = "Vuelve a iniciar sesión profesional."; return; }
    controller = new AbortController();
    button.disabled = true;
    status.textContent = "Consultando Brevo…";
    const valid = () => current === generation && !dialog.hidden && field.value === id;
    try {
      const response = await fetch("/api/admin/portal-email-delivery", {
        method: "POST", cache: "no-store", signal: controller.signal,
        headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" },
        body: JSON.stringify({ patient_id: id }),
      });
      const result = await response.json().catch(() => null);
      if (!valid()) return;
      if (!response.ok || !Array.isArray(result?.items)) {
        status.textContent = result?.error || "No se ha podido consultar la entrega.";
        return;
      }
      const formatter = new Intl.DateTimeFormat("es-ES", { dateStyle: "short", timeStyle: "short", timeZone: "Europe/Madrid" });
      for (const event of result.items) {
        const node = document.createElement("li");
        const date = new Date(event.date);
        if (!Number.isFinite(date.getTime())) continue;
        node.textContent = formatter.format(date) + " · " + (labels[event.status] || labels.unknown);
        events.append(node);
      }
      status.textContent = events.childElementCount
        ? "Último estado observado por mensaje. La entrega no confirma lectura ni llegada a la bandeja principal." + (result.limited ? " Resultados limitados." : "")
        : "No hay eventos de entrega verificables en los últimos 7 días para el correo guardado. No demuestra que no se haya solicitado el enlace.";
    } catch { if (valid()) status.textContent = "No se ha podido consultar la entrega."; }
    finally { if (valid()) button.disabled = false; }
  });
})();
