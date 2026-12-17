import type { Metadata } from "next";
import ResourcesCatalog from "./resources-catalog";
import { fetchPublishedResources } from "./resource-data";
import "./library.css";

export const metadata: Metadata = {
  title: "Recursos psicológicos y neuropsicológicos",
  description:
    "Recursos prácticos de psicología y neuropsicología sobre ansiedad, rumiación, sueño y funciones cognitivas, elaborados desde la práctica clínica.",
  alternates: { canonical: "/recursos/" },
  openGraph: {
    title: "Recursos psicológicos y neuropsicológicos | Carolina Sánchez",
    description:
      "Cuadernos y materiales prácticos de psicología y neuropsicología para pacientes, familias y profesionales.",
    url: "https://carolinasanchezgirona.com/recursos/",
    type: "website",
  },
};

export default async function RecursosPage() {
  // El catálogo publicado se incorpora al HTML durante la exportación estática.
  // El navegador lo actualiza desde la misma fuente para reflejar cambios posteriores.
  const initialResources = await fetchPublishedResources("force-cache").catch(() => []);
  return (
    <main className="resources-page">
      <section className="resources-hero resources-hero-refined">
        <div className="editorial-wrap resources-hero-grid">
          <div className="resources-hero-copy">
            <p className="editorial-eyebrow">Biblioteca digital · Psicología y neuropsicología</p>
            <h1>Recursos para comprender, practicar y avanzar.</h1>
            <p className="resources-lead">Cuadernos, guías y actividades originales de psicología y neuropsicología para uso personal, familias y profesionales.</p>
            <div className="editorial-actions resources-hero-actions">
              <a className="editorial-btn editorial-btn-primary" href="#destacados-title">Explorar materiales <span aria-hidden="true">↗</span></a>
              <a className="editorial-btn editorial-btn-secondary" href="/recursos/?acceso=gratis#catalogo">Ver recursos gratuitos</a>
            </div>
          </div>
          <aside className="resources-hero-note" aria-label="Selección de portadas de la biblioteca">
            <figure className="resources-library-covers">
              <div className="resources-library-cover-grid resources-library-cover-grid-featured">
                <img src="/recursos-navidades-con-sentido-portada.svg" alt="Portada original de Navidades con sentido" width="220" height="312" decoding="async" />
                <img className="resources-library-cover-primary" src="https://grgyvdxkjdstdyumdfyg.supabase.co/storage/v1/object/public/resource-covers/1792329595242-portada-mi-cuerpo-mis-criterios.png" alt="Portada de Mi cuerpo, mis criterios" width="280" height="392" decoding="async" />
                <img src="https://grgyvdxkjdstdyumdfyg.supabase.co/storage/v1/object/public/resource-covers/1789937325267-1000101287.png" alt="Portada de Salir del bucle" width="200" height="280" decoding="async" />
              </div>
            </figure>
          </aside>
        </div>
      </section>

      <section className="editorial-section" aria-labelledby="destacados-title">
        <div className="editorial-wrap">
          <div className="editorial-section-head resources-heading">
            <h2 id="destacados-title">Explora por temática</h2>
            <p>Encuentra recursos para ti, tu familia o tu práctica profesional.</p>
          </div>
          <ResourcesCatalog initialResources={initialResources} />
        </div>
      </section>

      <section className="editorial-section resources-newsletter-refined" aria-labelledby="newsletter-title">
        <div className="editorial-wrap">
          <div className="resources-newsletter-card">
            <div className="resources-newsletter-art" aria-hidden="true">
              <img className="resources-newsletter-illustration" src="/recursos-boletin.svg" width="180" height="140" alt="" loading="lazy" />
            </div>
            <div className="resources-newsletter-copy">
              <h2 id="newsletter-title">Nuevos recursos, directamente en tu correo.</h2>
              <p>Recibe materiales gratuitos de psicología y neuropsicología y novedades de la consulta.</p>
            </div>
            <div className="resources-newsletter-action">
              <a className="editorial-btn editorial-btn-primary" href="/suscribete/">Suscribirme gratis <span aria-hidden="true">→</span></a>
              <small>Puedes darte de baja cuando quieras.</small>
            </div>
          </div>
        </div>
      </section>

      <section className="editorial-section resources-clinical-note">
        <div className="editorial-wrap">
          <p>Estos materiales tienen finalidad psicoeducativa y de apoyo. No constituyen diagnóstico, tratamiento ni sustituyen una valoración psicológica o neuropsicológica individualizada.</p>
        </div>
      </section>
    </main>
  );
}
