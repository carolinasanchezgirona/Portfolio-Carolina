import type { Metadata } from "next";
import "../seo-pages.css";

export const metadata: Metadata = {
  title: "Neuropsicología en demencias y Alzheimer en el Maresme",
  description:
    "Evaluación y seguimiento del deterioro cognitivo, Alzheimer y otras demencias. Orientación a familias en Arenys de Mar, Maresme.",
  alternates: { canonical: "/demencias/" },
  openGraph: {
    title: "Demencias y Alzheimer en el Maresme | Carolina Sánchez Girona",
    description:
      "Neuropsicología clínica para evaluación, seguimiento y orientación en demencias y enfermedad de Alzheimer.",
    url: "https://carolinasanchezgirona.com/demencias/",
  },
};

const serviceSchema = {
  "@context": "https://schema.org",
  "@type": "Service",
  "@id": "https://carolinasanchezgirona.com/demencias/#servicio",
  name: "Neuropsicología en demencias y Alzheimer",
  provider: {
    "@id": "https://carolinasanchezgirona.com/#carolina-sanchez-girona",
  },
  areaServed: ["Arenys de Mar", "Maresme", "Barcelona"],
  serviceType: "Evaluación, seguimiento e intervención neuropsicológica en demencias",
  availableChannel: { "@type": "ServiceChannel", serviceLocation: { "@id": "https://carolinasanchezgirona.com/#consulta" } },
  url: "https://carolinasanchezgirona.com/demencias/",
};

export default function DementiaPage() {
  return (
    <main className="editorial-site">
      <header className="site-header">
        <a className="brand" href="/" aria-label="Carolina Sánchez, inicio">
          <span className="brand-name">Carolina Sánchez</span>
          <span className="brand-sub">Psicóloga · Neuropsicóloga</span>
        </a>
        <nav className="nav" aria-label="Navegación principal">
          <a href="/neuropsicologia/">Neuropsicología</a>
          <a href="/evaluacion-neuropsicologica/">Evaluación neuropsicológica</a>
              <a href="/alzheimer-primeros-sintomas-y-evaluacion/">Alzheimer: primeros síntomas y evaluación</a>
              <a href="/estimulacion-cognitiva/">Estimulación cognitiva</a>
              <a href="/familiares-y-cuidadores-de-personas-con-demencia/">Familiares y cuidadores</a>
          <a className="nav-cta" href="/cita/#neuropsicologia">Pedir cita</a>
        </nav>
      </header>

      <section className="seo-hero">
        <div className="editorial-wrap seo-hero-inner">
          <p className="seo-breadcrumbs">
            <a href="/">Inicio</a><span>·</span>
            <a href="/neuropsicologia/">Neuropsicología</a><span>·</span>
            <span>Demencias</span>
          </p>
          <p className="editorial-eyebrow">Neuropsicología · Demencias · Maresme</p>
          <h1>Neuropsicología en demencias y Alzheimer</h1>
          <p className="seo-lead">
            En mi consulta de Arenys de Mar realizo evaluación y seguimiento neuropsicológico de personas con deterioro cognitivo, Alzheimer u otras demencias, y orientación a sus familias. El objetivo es comprender el perfil cognitivo y su repercusión en el funcionamiento cotidiano.
          </p>
          <div className="seo-actions">
            <a className="editorial-btn editorial-btn-primary" href="/cita/#neuropsicologia">Pedir primera visita</a>
            <a className="editorial-btn editorial-btn-secondary" href="#como-ayuda">Cómo puede ayudar</a>
          </div>
        </div>
      </section>

      <div className="editorial-wrap seo-layout">
        <article className="seo-copy">
          <section>
            <h2>La demencia no es un único perfil clínico</h2>
            <p>
              El término demencia describe un síndrome clínico caracterizado por un deterioro cognitivo adquirido que interfiere de forma significativa en la autonomía. Puede aparecer en enfermedades distintas y afectar de manera diferente a memoria, lenguaje, atención, funciones ejecutivas, orientación, conducta y funcionamiento cotidiano.
            </p>
            <p>
              La enfermedad de Alzheimer es una de las causas más frecuentes, pero no es la única. También existen otros cuadros neurodegenerativos y condiciones neurológicas que pueden producir deterioro cognitivo. La valoración neuropsicológica aporta información sobre el patrón de capacidades preservadas y alteradas, siempre integrada con la historia clínica y la valoración médica.
            </p>
          </section>

          <section>
            <h2>Algunos perfiles de demencia pueden ser muy distintos</h2>
            <p>
              Además de la enfermedad de Alzheimer, existen otros perfiles que pueden afectar de forma diferente a la cognición y la autonomía. En el deterioro de origen vascular pueden destacar la lentitud, la atención y las funciones ejecutivas, especialmente cuando existe enfermedad cerebrovascular o antecedentes de ictus.
            </p>
            <p>
              En la demencia con cuerpos de Lewy pueden aparecer fluctuaciones marcadas del rendimiento, dificultades atencionales y visuoespaciales, junto con otros síntomas neurológicos que requieren valoración médica especializada. En la demencia frontotemporal pueden predominar cambios tempranos de conducta, personalidad, lenguaje o funciones ejecutivas antes que los problemas de memoria.
            </p>
            <p>
              Estos patrones no se diagnostican únicamente por una prueba cognitiva. La interpretación requiere integrar evolución, funcionamiento cotidiano, historia médica, exploración neurológica y, cuando corresponde, otras pruebas complementarias.
            </p>
          </section>

          <section id="como-ayuda">
            <h2>Cómo puede ayudar la neuropsicología</h2>
            <h3>Caracterizar el perfil cognitivo</h3>
            <p>
              La exploración permite describir con mayor precisión qué procesos cognitivos presentan dificultades y cuáles permanecen relativamente preservados. Esta información puede complementar la valoración neurológica, geriátrica o psiquiátrica.
            </p>
            <h3>Establecer una línea base y seguir la evolución</h3>
            <p>
              Cuando existe un diagnóstico o una sospecha clínica, disponer de una evaluación inicial permite comparar cambios posteriores y valorar la evolución del funcionamiento cognitivo y funcional.
            </p>
            <h3>Traducir los resultados a la vida diaria</h3>
            <p>
              El objetivo no es quedarse en una puntuación. Los resultados deben ayudar a comprender qué tareas pueden mantenerse, qué apoyos conviene introducir y qué situaciones requieren adaptación o supervisión.
            </p>
          </section>

          <section>
            <h2>Decisiones personales y necesidades de apoyo</h2>
            <p>Si la familia o un profesional jurídico necesita conocer qué decisiones puede adoptar la persona, qué dificultades presenta y con qué apoyos puede participar, existe una valoración específica, diferenciada del seguimiento clínico de la demencia. <a href="/consultoria-neuropsicologica-juridica/#habilidades-decisionales">Consultar evaluación neuropsicológica de habilidades decisionales y necesidades de apoyo.</a></p>
          </section>
          <section>
            <h2>Intervención y estimulación cognitiva</h2>
            <p>
              En fases leves o moderadas puede plantearse intervención cognitiva dirigida a mantener capacidades, favorecer estrategias compensatorias y preservar el mayor nivel posible de autonomía. La selección de actividades debe ajustarse al perfil cognitivo, a la historia de la persona y a objetivos funcionales concretos.
            </p>
            <p>
              La intervención no consiste únicamente en realizar ejercicios de memoria. Puede incluir orientación temporal, planificación de rutinas, uso de ayudas externas, adaptación de tareas cotidianas y trabajo sobre actividades significativas para la persona.
            </p>
          </section>

          <section>
            <h2>Orientación a familiares y cuidadores</h2>
            <p>
              Los cambios cognitivos y conductuales pueden generar incertidumbre, discusiones y sobrecarga familiar. La orientación ayuda a comprender qué dificultades están relacionadas con el deterioro, qué expectativas son realistas y cómo estructurar mejor el entorno.
            </p>
            <p>
              También puede ser útil revisar pautas de comunicación, manejo de rutinas, nivel de supervisión, seguridad en actividades cotidianas y señales que aconsejan una nueva valoración sanitaria.
            </p>
          </section>

          <section>
            <h2>Cuándo puede ser útil una valoración</h2>
            <ul>
              <li>Existe un diagnóstico reciente de enfermedad de Alzheimer u otra demencia.</li>
              <li>Se necesita conocer con mayor detalle el perfil cognitivo actual.</li>
              <li>La familia observa cambios y quiere diferenciar qué capacidades se mantienen y cuáles requieren apoyo.</li>
              <li>Se quiere establecer una línea base para seguimiento posterior.</li>
              <li>Han aparecido cambios funcionales o conductuales que requieren adaptar rutinas y apoyos.</li>
              <li>Se necesita orientación para organizar mejor el cuidado y la autonomía cotidiana.</li>
            </ul>
          </section>

          <section>
            <h2>Relación con deterioro cognitivo y problemas de memoria</h2>
            <p>
              No toda queja de memoria ni todo deterioro cognitivo implica una demencia. Cuando la principal preocupación son olvidos sin un diagnóstico previo, puede ser más útil empezar por la información sobre <a href="/problemas-de-memoria/">problemas de memoria</a> o <a href="/evaluacion-neuropsicologica/">evaluación neuropsicológica</a>.
            </p>
            <div className="seo-callout">
              <strong>El diagnóstico no define por completo el funcionamiento de una persona.</strong>
              <span>La evaluación debe servir para tomar decisiones prácticas y ajustar apoyos a capacidades reales.</span>
            </div>
          </section>
        </article>

        <aside className="seo-sidebar" aria-label="Información práctica">
          <div className="seo-card">
            <h2>Primera visita</h2>
            <ul className="seo-facts">
              <li><span>Duración</span><strong>60 minutos</strong></li>
              <li><span>Tarifa</span><strong>75 €</strong></li>
              <li><span>Ubicación</span><strong>Arenys de Mar</strong></li>
              <li><span>Área</span><strong>Neuropsicología</strong></li>
            </ul>
            <a className="editorial-btn editorial-btn-primary" href="/cita/#neuropsicologia">Consultar disponibilidad</a>
            <p className="seo-local-note">Consulta en Carrer Barcelona 8, local, Arenys de Mar. <a href="/psicologa-arenys-de-mar/">Cómo llegar</a> · <a href="/neuropsicologia/">Neuropsicología en el Maresme</a>.</p>
          </div>
          <div className="seo-card">
            <h3>Áreas relacionadas</h3>
            <div className="seo-related">
              <a href="/neuropsicologia/">Neuropsicología</a>
              <a href="/evaluacion-neuropsicologica/">Evaluación neuropsicológica</a>
              <a href="/problemas-de-memoria/">Problemas de memoria</a>
              <a href="/evaluacion-neuropsicologica/">Evaluación neuropsicológica</a>
            </div>
          </div>
        </aside>
      </div>

      <section className="editorial-section seo-authority">
        <div className="editorial-wrap seo-authority-grid">
          <div>
            <p className="editorial-section-eyebrow">Profesional responsable</p>
            <h2>Carolina Sánchez Girona</h2>
            <p className="editorial-role">Psicóloga General Sanitaria · Neuropsicóloga</p>
          </div>
          <div className="seo-authority-copy">
            <p>
              Mi experiencia profesional está especialmente vinculada al deterioro cognitivo, las demencias y el trabajo con personas mayores y sus familias. Integro evaluación, funcionamiento cotidiano y objetivos clínicos para que la información neuropsicológica tenga utilidad práctica.
            </p>
            <div className="seo-authority-links">
              <a href="/sobre-mi/">Conocer mi trayectoria profesional →</a>
              <a href="/evaluacion-neuropsicologica/">Cómo se realiza una evaluación neuropsicológica →</a>
            </div>
          </div>
        </div>
      </section>

      <footer className="editorial-footer">
        <div className="editorial-wrap editorial-footer-inner">
          <div><p className="editorial-footer-brand">Carolina Sánchez | Psicóloga</p><p>Consulta de Psicología Sanitaria y Neuropsicología</p></div>
          <div><p>Arenys de Mar · Atención online</p><p>© 2026 Carolina Sánchez Girona</p></div>
        </div>
      </footer>

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceSchema) }} />
    </main>
  );
}
