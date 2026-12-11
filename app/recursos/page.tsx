import type { Metadata } from "next";
import ResourcesCatalog from "./resources-catalog";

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

export default function RecursosPage() {
  return (
    <main className="resources-page">
      <section className="resources-hero resources-hero-refined">
        <div className="editorial-wrap resources-hero-grid">
          <div className="resources-hero-copy">
            <p className="editorial-eyebrow">Materiales propios · Psicología y neuropsicología</p>
            <h1>Materiales para comprender, practicar y avanzar.</h1>
            <p className="resources-lead">Diseño cuadernos, guías y ejercicios desde mi práctica clínica, con una finalidad concreta. Para personas adultas, familias y profesionales.</p>
            <div className="editorial-actions resources-hero-actions">
              <a className="editorial-btn editorial-btn-primary" href="#destacados-title">Explorar materiales <span aria-hidden="true">↗</span></a>
              <a className="editorial-btn editorial-btn-secondary" href="#recursos-gratuitos">Ver recursos gratuitos</a>
            </div>
            <div className="resources-hero-meta" aria-label="Características de los materiales">
              <span>Recursos gratuitos y de pago</span><span>Descarga digital</span>
            </div>
          </div>
          <aside className="resources-hero-note" aria-labelledby="resources-library-title">
            <span>Biblioteca digital · Carolina Sánchez</span>
            <h2 id="resources-library-title">De la práctica clínica al papel.</h2>
            <div className="resources-hero-tags" aria-label="Tipos de recursos">
              <span>Cuadernos</span><span>Guías</span><span>Profesionales</span>
            </div>
            <figure className="resources-library-covers">
              <div className="resources-library-cover-grid resources-library-cover-grid-featured">
                <img src="https://grgyvdxkjdstdyumdfyg.supabase.co/storage/v1/object/public/resource-covers/mineuri-import/busca-las-12-diferencias-adultos.png" alt="Portada de Busca las 12 diferencias" width="200" height="280" decoding="async" />
                <img className="resources-library-cover-primary" src="https://grgyvdxkjdstdyumdfyg.supabase.co/storage/v1/object/public/resource-covers/1792329595242-portada-mi-cuerpo-mis-criterios.png" alt="Portada de Mi cuerpo, mis criterios" width="280" height="392" decoding="async" />
                <img src="https://grgyvdxkjdstdyumdfyg.supabase.co/storage/v1/object/public/resource-covers/mineuri-import/el-dia-en-que-todo-se-volvio-del-reves.png" alt="Portada de El día en que todo se volvió del revés" width="200" height="280" decoding="async" />
              </div>
              <figcaption>Una selección de materiales originales de la biblioteca.</figcaption>
            </figure>
          </aside>
        </div>
      </section>

      <section className="editorial-section resources-free resources-feature-visual" id="recursos-gratuitos" aria-labelledby="navidades-con-sentido-title">
        <div className="editorial-wrap resources-feature-grid resources-feature-card">
          <figure className="resources-feature-cover"><img src="/recursos-navidades-con-sentido-portada.svg" alt="Portada original de Navidades con sentido" width="220" height="312" loading="lazy" decoding="async" /></figure>
          <div className="resources-feature-copy">
            <p className="editorial-section-eyebrow">Nuevo recurso gratuito · Neuropsicología</p>
            <h2 id="navidades-con-sentido-title">Navidades con sentido</h2>
            <p className="resources-feature-subtitle">Actividades terapéuticas navideñas para personas con demencia.</p>
            <p>Guía práctica ilustrada para profesionales y equipos asistenciales. Incluye actividades de reminiscencia, estimulación sensorial, música, manualidades y dinámicas grupales, con propuestas adaptadas a distintos niveles de deterioro cognitivo y fichas imprimibles.</p>
            <p><strong>PDF · 70 páginas · Gratuito</strong></p>
            <a className="editorial-btn editorial-btn-primary" href="https://drive.google.com/file/d/1EeZBdzSEQt7LreQ0W8jmUXFV2zwik5GB/view?usp=drivesdk" target="_blank" rel="noopener noreferrer">Descargar gratis (PDF)</a>
          </div>
        </div>
      </section>

      <section className="editorial-section" aria-labelledby="destacados-title">
        <div className="editorial-wrap">
          <div className="editorial-section-head resources-heading">
            <p className="editorial-section-eyebrow">Recursos</p>
            <h2 id="destacados-title">Psicología aplicada y neuropsicología.</h2>
            <p>
              La biblioteca crecerá priorizando calidad, utilidad clínica y actualización, sin convertir la web en un
              catálogo masivo de materiales.
            </p>
          </div>
          <ResourcesCatalog />
        </div>
      </section>

      <section className="editorial-section resources-newsletter-refined" aria-labelledby="newsletter-title">
        <div className="editorial-wrap">
          <div className="resources-newsletter-card">
            <img className="resources-newsletter-illustration" src="/recursos-boletin.svg" width="180" height="140" alt="" loading="lazy" />
            <div className="resources-newsletter-copy">
              <p className="editorial-section-eyebrow">RECURSOS GRATUITOS POR CORREO</p>
              <h2 id="newsletter-title" >¿Quieres recibir nuevos cuadernos y ejercicios?</h2>
              <p >Suscríbete para recibir recursos de psicología y neuropsicología y novedades de la consulta. Puedes darte de baja cuando quieras.</p>
            </div>
            <a className="editorial-btn editorial-btn-primary" href="/suscribete/" style={{whiteSpace:"normal",textAlign:"center"}}>Quiero recibir recursos gratuitos →</a>
          </div>
        </div>
      </section>

      <section className="editorial-section resources-free resources-feature-visual" aria-labelledby="cuadernos-estimulacion-title">
        <div className="editorial-wrap resources-feature-grid">
          <figure className="resources-feature-cover"><img src="/recursos-coleccion-cognitiva.svg" alt="Representación editorial de la colección de cuadernos de estimulación cognitiva, en preparación" width="280" height="360" loading="lazy" decoding="async" /><figcaption>Propuesta de portada · colección en preparación</figcaption></figure>
          <div className="resources-feature-copy">
            <p className="editorial-section-eyebrow">Nueva colección · Neuropsicología</p>
            <h2 id="cuadernos-estimulacion-title">Cuadernos de estimulación cognitiva para adultos.</h2>
            <p>Una colección original de actividades de atención, memoria y funciones ejecutivas, pensada para personas adultas, profesionales y centros. Los volúmenes comerciales están en preparación; ya puedes consultar una muestra gratuita, imprimible y con soluciones.</p>
            <div className="editorial-actions"><a className="editorial-btn editorial-btn-primary" href="/recursos/cuadernos-estimulacion-cognitiva/">Conocer la colección</a>
            <a className="editorial-btn editorial-btn-secondary" href="/recursos/cuadernos-estimulacion-cognitiva/muestra/">Ver muestra gratuita</a></div>
          </div>
        </div>
      </section>

      <section className="resources-audiences" aria-labelledby="audiences-title">
        <div className="editorial-wrap">
          <div className="editorial-section-head resources-heading">
            <p className="editorial-section-eyebrow">Biblioteca en crecimiento</p>
            <h2 id="audiences-title">Recursos según para quién estén pensados.</h2>
          </div>
          <div className="resources-audience-grid">
            <article><span>01</span><h3>Uso personal</h3><p>Cuadernos de trabajo sobre ansiedad, sueño, duelo, autoestima y regulación emocional.</p></article>
            <article><span>02</span><h3>Neuropsicología</h3><p>Materiales de memoria, atención, funciones ejecutivas y estimulación cognitiva para el día a día.</p></article>
            <article><span>03</span><h3>Profesionales</h3><p>Psicoeducación, registros y hojas de trabajo preparadas para integrar en la práctica clínica.</p></article>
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
