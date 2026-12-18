import type { Metadata } from "next";
import "../seo-pages.css";

export const metadata: Metadata = {
  title: "Evaluación neuropsicológica en Arenys de Mar",
  description:
    "Evaluación neuropsicológica en Arenys de Mar de memoria, atención, lenguaje, funciones ejecutivas y funcionamiento cotidiano.",
  alternates: { canonical: "/evaluacion-neuropsicologica/", languages: { es: "/evaluacion-neuropsicologica/", ca: "/ca/avaluacio-neuropsicologica/" } },
  twitter: { card: "summary", title: "Evaluación neuropsicológica en Arenys de Mar | Carolina Sánchez", description: "Evaluación neuropsicológica en Arenys de Mar de memoria, atención, lenguaje, funciones ejecutivas y funcionamiento cotidiano." },
  openGraph: {
    title: "Evaluación neuropsicológica en Arenys de Mar | Carolina Sánchez",
    description: "Evaluación neuropsicológica en Arenys de Mar de memoria, atención, lenguaje, funciones ejecutivas y funcionamiento cotidiano.",
    url: "https://carolinasanchezgirona.com/evaluacion-neuropsicologica/",
  },
};

const serviceSchema = {
  "@context": "https://schema.org",
  "@type": "Service",
  name: "Evaluación neuropsicológica",
  provider: {
    "@id": "https://carolinasanchezgirona.com/#carolina-sanchez-girona",
  },
  areaServed: ["Arenys de Mar", "Maresme", "Barcelona"],
  serviceType: "Evaluación neuropsicológica",
  url: "https://carolinasanchezgirona.com/evaluacion-neuropsicologica/",
};

export default function NeuropsychAssessmentPage() {
  return (
    <main className="editorial-site">
      <header className="site-header">
        <a className="brand" href="/" aria-label="Carolina Sánchez, inicio">
          <span className="brand-name">Carolina Sánchez</span>
          <span className="brand-sub">Psicóloga · Neuropsicóloga</span>
        </a>
        <nav className="nav" aria-label="Navegación principal">
          <a href="/neuropsicologia/">Neuropsicología</a>
          <a href="/psicologa-arenys-de-mar/">Arenys de Mar</a>
          <a className="nav-cta" href="/cita/#neuropsicologia">Pedir cita</a>
        </nav>
      </header>

      <section className="seo-hero">
        <div className="editorial-wrap seo-hero-inner service-hero-grid"><div className="service-hero-copy">
          <p className="seo-breadcrumbs"><a href="/">Inicio</a><span>·</span><a href="/neuropsicologia/">Neuropsicología</a><span>·</span><span>Evaluación</span></p>
          <p className="editorial-eyebrow">Neuropsicología clínica</p>
          <h1>Evaluación neuropsicológica en Arenys de Mar</h1>
          <p className="seo-lead">
            Una evaluación neuropsicológica permite estudiar de forma estructurada el funcionamiento de memoria, atención, lenguaje, funciones ejecutivas y otras capacidades cognitivas, integrando los resultados con la historia y la vida cotidiana de la persona.
          </p>
          <div className="seo-actions">
            <a className="editorial-btn editorial-btn-primary" href="/cita/#neuropsicologia">Pedir primera visita</a>
            <a className="editorial-btn editorial-btn-secondary" href="#proceso">Cómo es la evaluación</a>
          </div>
        </div><figure className="service-hero-visual"><img src="https://images.pexels.com/photos/8430297/pexels-photo-8430297.jpeg?auto=compress&cs=tinysrgb&w=1200" alt="Profesional tomando notas durante una entrevista de evaluación clínica" width="720" height="850" loading="eager" decoding="async" /></figure></div>
      </section>

      <div className="editorial-wrap seo-layout">
        <article className="seo-copy">
          <section>
            <h2>¿Para qué sirve una evaluación neuropsicológica?</h2>
            <p>
              La evaluación ayuda a describir qué capacidades están preservadas, cuáles muestran dificultades y cómo se relacionan esos resultados con el funcionamiento diario. Puede aportar información útil cuando existen quejas cognitivas, cambios observados por la familia, antecedentes neurológicos o necesidad de seguimiento.
            </p>
            <p>
              No debe interpretarse como una batería de tests aislada. Las puntuaciones adquieren significado cuando se comparan con la historia clínica, el nivel previo de funcionamiento, la evolución de los síntomas y otros factores médicos, emocionales o contextuales.
            </p>
          </section>

          <section>
            <h2>Qué funciones pueden explorarse</h2>
            <ul>
              <li>Memoria y aprendizaje, incluyendo quejas de memoria o sospecha de deterioro cognitivo.</li>
              <li>Atención y velocidad de procesamiento.</li>
              <li>Lenguaje y acceso léxico.</li>
              <li>Funciones ejecutivas: planificación, flexibilidad, inhibición y resolución de problemas.</li>
              <li>Habilidades visuoespaciales y visuoconstructivas.</li>
              <li>Aspectos emocionales y conductuales cuando son relevantes para interpretar el rendimiento.</li>
              <li>Repercusión de las dificultades en autonomía y actividades de la vida diaria.</li>
            </ul>
          </section>

          <section>
            <h2>Atención, concentración y funciones ejecutivas</h2>
            <p>
              Las dificultades para concentrarse, organizarse o planificar no identifican por sí solas una causa concreta. La atención incluye procesos como mantener el foco, seleccionar información relevante o alternar entre tareas, mientras que las funciones ejecutivas intervienen en planificación, memoria de trabajo, flexibilidad mental, inhibición y resolución de problemas.
            </p>
            <p>
              El sueño, la ansiedad, la depresión, el estrés, el dolor, la fatiga, la medicación y distintas condiciones neurológicas pueden modificar el rendimiento. Por eso la evaluación debe integrar estas variables y no interpretar un resultado aislado como un diagnóstico, incluido el TDAH.
            </p>
          </section>

          <section id="proceso">
            <h2>Cómo es el proceso de evaluación</h2>
            <h3>Primera entrevista</h3>
            <p>
              Se revisa el motivo de consulta, la evolución de los cambios, antecedentes médicos y neurológicos, medicación, nivel educativo y laboral, funcionamiento cotidiano y documentación disponible. Si es necesario, puede incorporarse información de un familiar con autorización de la persona evaluada.
            </p>
            <h3>Selección y administración de pruebas</h3>
            <p>
              Las pruebas se eligen en función de la pregunta clínica. No existe una batería única válida para todos los casos. El objetivo es obtener la información necesaria sin convertir la evaluación en una aplicación mecánica de instrumentos.
            </p>
            <h3>Integración de resultados</h3>
            <p>
              Se analizan los resultados considerando edad, escolaridad, historia, funcionamiento previo, estado emocional y posibles factores médicos. Cuando existen datos de evaluaciones anteriores, la comparación longitudinal puede aportar información especialmente útil.
            </p>
            <h3>Devolución y recomendaciones</h3>
            <p>
              Los resultados se explican de forma comprensible, destacando fortalezas, dificultades y su posible repercusión funcional. A partir de ahí pueden plantearse recomendaciones de seguimiento, intervención, estrategias compensatorias o coordinación con otros profesionales sanitarios.
            </p>
          </section>

          <section id="informes-para-tramites">
            <p className="editorial-section-eyebrow">Evaluación con una finalidad concreta</p>
            <h2>¿Necesitas un informe para un trámite o procedimiento?</h2>
            <p>Una evaluación neuropsicológica puede documentar el funcionamiento cognitivo y su repercusión en la autonomía. Antes de iniciar el proceso, revisamos quién solicita el informe, para qué se utilizará y qué requisitos documentales existen. No todos los trámites requieren la misma exploración.</p>
            <div className="captacion-grid two">
              <div className="captacion-card">
                <h3>Discapacidad y dependencia</h3>
                <p>Valoración cognitiva y funcional para aportar documentación clínica complementaria en solicitudes o revisiones. El reconocimiento y la resolución corresponden a los organismos competentes.</p>
              </div>
              <div className="captacion-card">
                <h3>Deterioro cognitivo y autonomía</h3>
                <p>Descripción de capacidades preservadas, dificultades, actividades de la vida diaria y posibles necesidades de apoyo, según la pregunta clínica.</p>
              </div>
              <div className="captacion-card">
                <h3>Otros procedimientos</h3>
                <p>Informes para coordinación asistencial u otras necesidades concretas, siempre que la evaluación y el alcance profesional lo permitan.</p>
              </div>
              <div className="captacion-card">
                <h3>Ámbito judicial</h3>
                <p>Los encargos con finalidad pericial o jurídica tienen un procedimiento independiente dentro de <a href="/consultoria-neuropsicologica-juridica/">Consultoría neuropsicológica</a>.</p>
              </div>
            </div>
            <p>Si ya dispones de una evaluación especializada que incluye informe, no se presupone una segunda valoración ni se duplica el mismo documento. Se revisa primero el contenido existente y la finalidad de la solicitud.</p>
            <div className="seo-actions">
              <a className="editorial-btn editorial-btn-primary" href="mailto:contact@carolinasanchezgirona.com?subject=Consulta%20sobre%20informe%20neuropsicol%C3%B3gico">Consultar mi caso</a>
              <a className="editorial-btn editorial-btn-secondary" href="/consultoria-neuropsicologica-juridica/">Ver consultoría jurídica</a>
            </div>
          </section>

          <section>
            <h2>Qué documentación puede ser útil</h2>
            <p>
              Si dispones de informes de neurología, geriatría, psiquiatría, psicología, pruebas de imagen, analíticas relevantes, informes hospitalarios o evaluaciones neuropsicológicas previas, puedes traerlos a la primera visita. También es útil disponer de una lista actualizada de medicación.
            </p>
            <p>
              No es necesario enviar documentación clínica por el formulario de reserva. En la primera entrevista se decidirá qué información resulta pertinente para la evaluación.
            </p>
          </section>

          <section>
            <h2>Evaluación no significa diagnóstico automático</h2>
            <p>
              Un rendimiento bajo en una prueba no equivale por sí solo a un diagnóstico. Sueño, dolor, ansiedad, depresión, fatiga, medicación, alteraciones sensoriales y otras variables pueden influir en los resultados. La interpretación debe integrar todos esos factores y, cuando corresponde, coordinarse con la valoración médica.
            </p>
            <div className="seo-callout">
              <strong>El dato importante no es solo cuánto puntúa una persona.</strong>
              <span>También importa cómo funciona, qué ha cambiado respecto a antes y qué consecuencias tiene ese cambio en su vida diaria.</span>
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
            <p className="seo-local-note">La sesión de neuropsicología dura 60 minutos y cuesta 75 €. Las evaluaciones completas se ofrecen en modalidades según el motivo de consulta.</p>
            <p className="seo-local-note"><a className="editorial-card-link" href="/tarifas-evaluaciones-adultos.pdf" download="Tarifas_evaluaciones_Carolina_Sanchez.pdf" type="application/pdf">Descargar modalidades y tarifas (PDF) →</a></p>
          </div>
          <div className="seo-card">
            <h3>Relacionados</h3>
            <div className="seo-related">
              <a href="/neuropsicologia/">Neuropsicología</a>
              <a href="/evaluacion-dislexia/">Evaluación de dislexia en adultos</a>
              <a href="/evaluacion-altas-capacidades-adultos/">Evaluación de altas capacidades en adultos</a>
              <a href="/ictus-y-dano-cerebral-adquirido/">Ictus y daño cerebral adquirido</a>
              <a href="/parkinson-y-cambios-cognitivos/">Parkinson y cambios cognitivos</a>
              <a href="/rehabilitacion-neuropsicologica/">Rehabilitación neuropsicológica</a>
              <a href="/psicologa-arenys-de-mar/">Consulta en Arenys de Mar</a>
            </div>
          </div>
        </aside>
      </div>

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
