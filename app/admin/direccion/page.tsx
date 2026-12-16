import Script from "next/script";
import type { Metadata } from "next";
import AdminWorkspaceNav from "../workspace-nav";
import "./direccion.css";

export const metadata: Metadata = {
  title: "Dirección de consulta | Carolina Sánchez Girona",
  robots: { index: false, follow: false, nocache: true },
};

const cards = [
  ["bookedCash", "Cobros registrados"], ["billed", "Facturación emitida"], ["expenses", "Gastos registrados"],
  ["cashBalance", "Saldo de cobros − gastos"], ["completed", "Citas realizadas"], ["newBooked", "Reservas de primera visita"],
  ["newCompleted", "Primeras visitas realizadas"], ["newCancelled", "Primeras visitas canceladas o no presentadas"],
] as const;
const seo = [["clicks","Clics de Google"],["impressions","Impresiones"],["ctr","CTR"],["position","Posición media"]] as const;

export default function DirectionPage() {
  return (
    <main id="admin-main-content" className="direction-page">
      <header className="direction-header">
        <a href="/admin/" className="direction-back">← Administración</a>
        <h1>Dirección de consulta</h1>
        <p>Economía, actividad y captación en un único lugar.</p>
      </header>
      <p id="direction-status" className="direction-status" role="status" aria-live="polite">Comprobando acceso profesional…</p>
      <div id="direction-access" className="direction-panel" hidden>
        <p>Para consultar tus indicadores, inicia sesión y verifica el acceso profesional.</p>
        <a href="/admin/clinica/acceso/?next=%2Fadmin%2Fdireccion%2F">Iniciar sesión</a>
      </div>
      <div id="direction-content" hidden>
        <AdminWorkspaceNav active="direccion"/>
        <div className="direction-toolbar">
          <label htmlFor="direction-month">Mes de análisis</label>
          <input type="month" id="direction-month" min="2025-01" />
          <button type="button" id="direction-refresh">Actualizar datos</button>
        </div>
        <p id="direction-period" className="direction-note"/>
        <section className="direction-panel" aria-labelledby="direction-fin-title">
          <div className="direction-section-heading"><h2 id="direction-fin-title">Economía</h2><a href="/admin/economia/">Contabilidad →</a></div>
          <div className="direction-grid">
            {cards.slice(0,4).map(([key,label])=><article key={key} className="direction-metric"><span>{label}</span><strong id={"direction-"+key}>—</strong><small id={"direction-prev-"+key}>Sin comparación</small></article>)}
          </div>
          <p id="direction-fin-note" className="direction-note" role="status">Pendiente de consulta.</p>
          <p className="direction-note">El saldo es de los movimientos anotados: no equivale al beneficio fiscal ni al saldo bancario. Los cobros de facturas y los ingresos externos vigentes se suman sin utilizar el precio de la agenda como ingreso.</p>
        </section>
        <section className="direction-panel" aria-labelledby="direction-act-title">
          <div className="direction-section-heading"><h2 id="direction-act-title">Actividad y captación</h2><a href="/admin/marketing/">Marketing →</a></div>
          <div className="direction-grid">
            {cards.slice(4).map(([key,label])=><article key={key} className="direction-metric"><span>{label}</span><strong id={"direction-"+key}>—</strong><small id={"direction-prev-"+key}>Sin comparación</small></article>)}
          </div>
          <p id="direction-act-note" role="status" className="direction-note">Pendiente de consulta.</p>
          <p className="direction-note">Citas realizadas: por fecha de asistencia. Primeras reservas: por fecha de creación de la reserva y estado actual; las cohortes recientes pueden seguir pendientes. Se excluyen los bloqueos internos.</p>
        </section>
        <section className="direction-panel" aria-labelledby="direction-seo-title">
          <div className="direction-section-heading"><h2 id="direction-seo-title">Visibilidad orgánica</h2><a href="/admin/seo/">SEO y captación →</a></div>
          <p id="direction-seo-period" className="direction-note">Periodo independiente de Search Console (últimos 28 días disponibles).</p>
          <div className="direction-grid">{seo.map(([key,label])=><article key={key} className="direction-metric"><span>{label}</span><strong id={"direction-seo-"+key}>—</strong><small id={"direction-seo-prev-"+key}>Sin comparación</small></article>)}</div>
          <p id="direction-seo-note" className="direction-note" role="status">Pendiente de consulta.</p>
        </section>
        <section className="direction-panel" aria-labelledby="direction-limits">
          <h2 id="direction-limits">Indicadores por consolidar</h2>
          <ul className="direction-list">
            <li><strong>Ocupación:</strong> falta un denominador de horas ofertadas de forma fiable.</li>
            <li><strong>Rentabilidad por hora y servicio:</strong> requiere asignar los ingresos y gastos correctamente y medir el tiempo real de trabajo.</li>
            <li><strong>Conversión por canal:</strong> reservas y búsquedas orgánicas representan poblaciones distintas. No se calcula una tasa ficticia.</li>
          </ul>
        </section>
      </div>
      <Script src="/admin-direccion.js?v=20261216-1" strategy="afterInteractive"/>
    </main>
  );
}
