import type { Metadata } from "next";
import "../seo-pages.css";
import "./consultoria.css";

const url = "https://carolinasanchezgirona.com/consultoria-neuropsicologica-juridica/";

export const metadata: Metadata = {
  title: "Peritajes y consultoría neuropsicológica | Barcelona y Maresme",
  description: "Peritajes neuropsicológicos en Arenys de Mar y Barcelona: demencias, toma de decisiones, necesidades de apoyo y capacidad testamentaria.",
  alternates: { canonical: "/consultoria-neuropsicologica-juridica/" },
  openGraph: {
    title: "Peritajes neuropsicológicos y medidas de apoyo | Carolina Sánchez",
    description: "Evaluación individualizada de habilidades decisionales, deterioro cognitivo, necesidades de apoyo y peritajes neuropsicológicos.",
    url,
    type: "website",
  },
};

const schema = {
  "@context": "https://schema.org",
  "@type": "Service",
  name: "Consultoría y peritajes neuropsicológicos",
  serviceType: "Evaluación neuropsicológica pericial, habilidades decisionales, necesidades de apoyo y consultoría técnica",
  provider: { "@id": "https://carolinasanchezgirona.com/#carolina-sanchez-girona" },
  areaServed: ["Arenys de Mar", "Maresme", "Barcelona", "Cataluña"],
  url,
};

const areas = [
  { title: "Deterioro cognitivo y demencias", description: "Evaluación de memoria, lenguaje, atención y funciones ejecutivas ante enfermedad de Alzheimer, otras demencias o sospecha de trastorno neurocognitivo." },
  { title: "Informes neuropsicológicos", description: "Documentos técnicos que integran entrevista, antecedentes, pruebas estandarizadas, información funcional y limitaciones de la evaluación." },
  { title: "Asesoramiento a profesionales jurídicos", description: "Identificación de preguntas clínicas relevantes, revisión documental y orientación sobre la utilidad y el alcance de posibles valoraciones neuropsicológicas." },
];

const steps = [
  { title: "Análisis de la demanda", description: "Delimitamos las preguntas técnicas y comprobamos la viabilidad del encargo." },
  { title: "Revisión documental", description: "Estudiamos la información clínica y los antecedentes pertinentes y disponibles." },
  { title: "Evaluación individualizada", description: "Seleccionamos entrevistas, pruebas y medidas funcionales; cuando procede, exploramos las decisiones concretas y registramos la respuesta a los ajustes y apoyos." },
  { title: "Integración e informe", description: "Contrastamos hallazgos, factores de confusión y límites de interpretación antes de emitir conclusiones y recomendaciones." },
];

export default function ConsultoriaNeuropsicologicaJuridicaPage() {
  return (
    <main className="editorial-site consultoria-page">
      <section className="seo-hero consultoria-hero">
        <div className="editorial-wrap seo-hero-inner">
          <p className="seo-breadcrumbs"><a href="/">Inicio</a><span>·</span><span>Consultoría neuropsicológica</span></p>
          <div className="consultoria-hero-grid">
            <div className="consultoria-hero-copy">
              <p className="editorial-eyebrow">Neuropsicología clínica · Asesoramiento técnico</p>
              <h1>Consultoría y peritajes neuropsicológicos</h1>
              <p className="seo-lead">Valoraciones cognitivas, funcionales y de las habilidades decisionales para familias, particulares y despachos de abogados. Especialización en deterioro cognitivo, demencias y necesidades de apoyo en Cataluña.</p>
              <div className="seo-actions">
                <a className="editorial-btn editorial-btn-primary" href="mailto:contact@carolinasanchezgirona.com?subject=Consulta%20sobre%20valoraci%C3%B3n%20neuropsicol%C3%B3gica%20jur%C3%ADdica">Solicitar información</a>
                <a className="editorial-btn editorial-btn-secondary" href="#habilidades-decisionales">Valoración de necesidades de apoyo</a>
                <a className="consultoria-text-link" href="/tarifas-consultoria-neuropsicologica.pdf" download>Descargar tarifas (PDF)</a>
              </div>
            </div>
            <figure className="consultoria-hero-photo">
              <img src="/consultoria-neuropsicologica-hd.webp" alt="Balanza de justicia y modelo anatómico de cerebro, como representación de la neuropsicología pericial" width="1448" height="1086" loading="eager" decoding="async" />
            </figure>
          </div>
        </div>
      </section>
      <section id="servicios" className="consultoria-services">
        <div className="editorial-wrap">
          <div className="consultoria-services-intro">
            <div>
              <p className="consultoria-section-kicker">SERVICIOS</p>
              <h2>Dos formas de acompañar cada caso</h2>
            </div>
            <p>Un servicio ajustado a lo que necesitas: una valoración neuropsicológica en el ámbito jurídico o una segunda revisión técnica para orientar decisiones profesionales.</p>
          </div>
          <div className="consultoria-service-grid">
            <article className="consultoria-service-card">
              <div className="consultoria-service-top"><span>Particulares y familias</span></div>
              <h3>Valoración neuropsicológica en el ámbito jurídico</h3>
              <p>Exploración del funcionamiento cognitivo y de su repercusión en situaciones concretas con implicaciones jurídicas.</p>
              <ul>
                <li>Entrevista y revisión de antecedentes</li>
                <li>Evaluación cognitiva, funcional y de decisiones concretas</li>
                <li><a href="#habilidades-decisionales">Necesidades de apoyo y habilidades decisionales</a></li>
                <li>Conclusiones e informe técnico o pericial, según el encargo</li>
              </ul>
              <div className="consultoria-service-price"><strong>Desde 907,50 €</strong><span>IVA incluido · Presupuesto según el encargo</span></div>
              <a href="mailto:contact@carolinasanchezgirona.com?subject=Valoraci%C3%B3n%20neuropsicol%C3%B3gica%20jur%C3%ADdica">Consultar una valoración <span aria-hidden="true">→</span></a>
            </article>
            <article className="consultoria-service-card">
              <div className="consultoria-service-top"><span>Psicólogos y otros profesionales</span></div>
              <h3>Consultoría neuropsicológica preliminar</h3>
              <p>Revisión especializada de documentación para identificar indicadores relevantes y orientar los siguientes pasos del caso.</p>
              <ul>
                <li>Análisis documental y coherencia clínica</li>
                <li>Valoración funcional y viabilidad pericial preliminar</li>
                <li>Documento escrito de conclusiones (1–2 páginas)</li>
              </ul>
              <div className="consultoria-service-price"><strong>Desde 181,50 €</strong><span>IVA incluido · Según la complejidad documental</span></div>
              <a href="mailto:contact@carolinasanchezgirona.com?subject=Consultor%C3%ADa%20para%20profesionales">Solicitar consultoría <span aria-hidden="true">→</span></a>
            </article>
          </div>
          <div className="consultoria-service-footer">
            <span>La revisión preliminar no equivale a una evaluación directa ni a un informe pericial judicial.</span>
            <a href="/tarifas-consultoria-neuropsicologica.pdf" download>Consultar tarifas y condiciones (PDF) <span aria-hidden="true">↗</span></a>
          </div>
        </div>
      </section>
      <section id="habilidades-decisionales" className="consultoria-focus" aria-labelledby="habilidades-decisionales-titulo">
        <div className="editorial-wrap">
          <div className="consultoria-focus-intro">
            <div className="consultoria-focus-copy">
            <h2 id="habilidades-decisionales-titulo">Evaluación neuropsicológica de habilidades decisionales y necesidades de apoyo</h2>
            <p>Ante un deterioro cognitivo o una demencia, es frecuente que surjan dudas sobre la gestión económica, la comprensión de documentos, la elección de vivienda o determinadas decisiones personales. La valoración analiza qué habilidades conserva la persona, qué dificultades presenta en cada acto y si puede decidir con información accesible, tiempo o apoyos ajustados.</p>
            </div>
            <figure className="consultoria-photo"><img src="/images/neuro-familia.webp" alt="Escena ilustrativa de dos mujeres de distintas generaciones conversando sobre decisiones cotidianas" width="706" height="718" loading="lazy" decoding="async" /></figure>
          </div>
            <div className="consultoria-areas-grid">
              <div className="consultoria-area-card"><h3>Medidas de apoyo</h3><p>Exploración por ámbitos y actos concretos, para aportar evidencia técnica a una solicitud de asistencia o a la revisión de medidas existentes, respetando la voluntad y preferencias de la persona.</p></div>
              <div className="consultoria-area-card"><h3>Gestión patrimonial</h3><p>Comprensión de obligaciones y consecuencias, razonamiento ante alternativas y respuesta a ayudas, con atención a riesgos de influencia indebida.</p></div>
              <div className="consultoria-area-card"><h3>Autonomía personal</h3><p>Preferencias, participación en decisiones cotidianas, necesidades de comunicación y funcionamiento instrumental, diferenciando limitaciones cognitivas y físicas.</p></div>
              <div className="consultoria-area-card"><h3>Peritaje testamentario</h3><p>Valoración centrada en el acto y el momento de otorgamiento. En evaluaciones retrospectivas, reconstrucción clínica a partir de documentación y fuentes disponibles, con sus límites. No determina la validez jurídica del testamento.</p></div>
            </div>
            <div className="consultoria-focus-method">
              <figure className="consultoria-photo"><img src="/images/neuro-evaluacion.webp" alt="Material de evaluación neuropsicológica con una tarea de papel y lápiz" width="706" height="718" loading="lazy" decoding="async" /></figure>
              <div className="consultoria-focus-copy">
                <h3>Qué incluye la valoración</h3>
            <ul>
              <li>Delimitación de la pregunta clínica o pericial y revisión documental pertinente.</li>
              <li>Exploración neuropsicológica y funcional, entrevista directa y contraste de fuentes cuando sea adecuado.</li>
              <li>Valoración de comprensión, apreciación, razonamiento y expresión de preferencias en cada decisión; observación de la respuesta a ajustes o apoyos.</li>
              <li>Informe individualizado con hallazgos, capacidades preservadas, necesidades de apoyo, limitaciones y recomendaciones proporcionadas.</li>
            </ul>
              </div>
            </div>
            <div className="seo-callout">
              <strong>Reforma del Código Civil de Cataluña</strong>
              <span>La <a href="https://www.boe.es/eli/es-ct/l/2026/08/03/13" target="_blank" rel="noopener noreferrer">Ley 13/2026, de 3 de agosto</a>, fija el 4 de febrero de 2027 como fecha de entrada en vigor y desarrolla el régimen catalán de apoyos introducido en 2021. Distingue asistencia de acompañamiento, cooperación y representación y regula el plan de asistencia en la solicitud judicial. Se valora el apoyo necesario para cada acto, no una incapacidad global derivada del diagnóstico. La norma aplicable se determina según el caso, su fecha y el régimen transitorio.</span>
            </div>
            <details className="consultoria-question" open>
              <summary>¿El informe decide si la persona puede firmar o administrar sus bienes?</summary>
            <p>No. El informe aporta evidencia clínica y funcional, pero no declara incapacidad jurídica, no determina la validez de un testamento y no sustituye al notario, al tribunal ni al asesoramiento jurídico. En los procedimientos que lo exijan, un informe de parte tampoco sustituye automáticamente al dictamen acordado por el tribunal.</p>
            </details>
            <details className="consultoria-question">
              <summary>Cómo solicitar una valoración</summary>
            <p>La evaluación se presupuesta según el alcance, la documentación y las sesiones necesarias. Para una primera consulta sobre viabilidad, indica únicamente el tipo de encargo y los datos de contacto; no adjuntes documentación clínica o judicial sensible al correo. Si el encargo es viable, acordaremos un canal adecuado.</p>
            </details>
            <p className="consultoria-privacy-note">Para la consulta inicial, no envíes documentación clínica o judicial sensible por correo electrónico.</p>
            <div className="seo-actions">
              <a className="editorial-btn editorial-btn-primary" href="mailto:contact@carolinasanchezgirona.com?subject=Valoraci%C3%B3n%20de%20habilidades%20decisionales%20y%20apoyos">Consultar valoración pericial</a>
              <a className="editorial-btn editorial-btn-secondary" href="/tarifas-consultoria-neuropsicologica.pdf" download>Tarifas y condiciones (PDF)</a>
            </div>
                  </div>
      </section>
      <div className="editorial-wrap seo-layout">
        <article className="seo-copy">
          <section>
            <figure className="consultoria-editorial-photo"><img src="/images/neuro-entrevista.webp" alt="Escena ilustrativa de entrevista clínica entre una profesional y un paciente" width="706" height="718" loading="lazy" decoding="async" /></figure>
            <h2>Valoración rigurosa para preguntas concretas</h2>
            <p>Los cambios en memoria, juicio, lenguaje o funciones ejecutivas pueden tener repercusiones distintas según la situación personal y las decisiones implicadas. Una evaluación neuropsicológica rigurosa ayuda a describir capacidades preservadas, dificultades y su impacto funcional, sin reducir a la persona a un diagnóstico o una puntuación.</p>
            <p>El servicio se dirige a despachos de abogados, otros profesionales jurídicos, familias y particulares. Cada encargo se delimita de manera individual, respetando la independencia técnica, la confidencialidad y los derechos de la persona evaluada.</p>
          </section>
          <section id="ambitos" className="consultoria-section">
            <div className="consultoria-section-heading">
              <p className="consultoria-section-kicker">ÁREAS DE ESPECIALIZACIÓN</p>
              <h2>Otras áreas de actuación</h2>
              <p>Un análisis individualizado de las capacidades cognitivas y funcionales, según las cuestiones concretas del encargo.</p>
            </div>
            <div className="consultoria-areas-grid">
              {areas.map((area) => (
                <div className="consultoria-area-card" key={area.title}>
                  <h3>{area.title}</h3>
                  <p>{area.description}</p>
                </div>
              ))}
            </div>
          </section>
          <section id="proceso" className="consultoria-section">
            <div className="consultoria-section-heading">
              <p className="consultoria-section-kicker">METODOLOGÍA</p>
              <h2>Cómo se desarrolla el trabajo</h2>
              <p>Un proceso estructurado, con criterios clínicos explícitos y conclusiones ajustadas a los datos disponibles.</p>
            </div>
            <ol className="consultoria-process-list">
              {steps.map((step, index) => (
                <li className="consultoria-process-step" key={step.title}>
                  <span className="consultoria-process-number" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
                  <div><h3>{step.title}</h3><p>{step.description}</p></div>
                </li>
              ))}
            </ol>
            <p className="consultoria-process-note">Cuando resulte pertinente, puede realizarse una explicación técnica del informe a quien haya contratado el servicio, dentro del alcance acordado y con las garantías de confidencialidad aplicables.</p>
          </section>
          <section>
            <h2>Rigor, independencia y límites de la evaluación</h2>
            <p>Las conclusiones dependen de la evidencia efectivamente examinada y de la calidad de los datos disponibles. Se consideran las condiciones sensoriales, emocionales y médicas, el nivel educativo y los posibles factores de confusión. Si una cuestión no puede resolverse con suficiente fundamento, se hará constar expresamente.</p>
            <div className="seo-callout">
              <strong>El diagnóstico no determina por sí solo la capacidad jurídica.</strong>
              <span>La neuropsicología aporta evidencia clínica sobre funcionamiento y apoyos. Las decisiones jurídicas corresponden a los órganos competentes.</span>
            </div>
          </section>
          <section>
            <h2>Tarifas y condiciones del servicio</h2>
            <p>Las tarifas se presentan en un documento descargable, con apartados diferenciados para particulares y profesionales. Los presupuestos de las evaluaciones jurídicas dependen del objeto del encargo, la complejidad y las actuaciones necesarias.</p>
            <p>La consultoría preliminar para profesionales se abona por adelantado. El plazo orientativo de entrega es de 3 a 5 días hábiles desde la recepción completa de la documentación. La información inicial puede solicitarse sin remitir documentación clínica sensible por correo electrónico; se acordará un canal adecuado cuando proceda.</p>
            <div className="seo-actions consultoria-prices-action"><a className="editorial-btn editorial-btn-primary" href="/tarifas-consultoria-neuropsicologica.pdf" download>Descargar tarifas (PDF)</a></div>
          </section>
        </article>
        <aside className="seo-sidebar" aria-label="Información práctica">
          <div className="seo-card">
            <h2>Consultoría y peritajes</h2>
            <ul className="seo-facts">
              <li><span>Dirigido a</span><strong>Particulares y profesionales</strong></li>
              <li><span>Especialidad</span><strong>Neuropsicología clínica</strong></li>
              <li><span>Ámbito</span><strong>Barcelona y Maresme</strong></li>
              <li><span>Valoración pericial</span><strong>Desde 907,50 € (IVA incluido)</strong></li>
            </ul>
            <a className="editorial-btn editorial-btn-primary" href="mailto:contact@carolinasanchezgirona.com?subject=Consultor%C3%ADa%20neuropsicol%C3%B3gica%20jur%C3%ADdica">Consultar el caso</a>
            <a className="editorial-btn editorial-btn-secondary" href="/tarifas-consultoria-neuropsicologica.pdf" download>Descargar tarifas (PDF)</a>
            <p className="seo-local-note">Atención presencial en Arenys de Mar y asesoramiento online cuando sea clínicamente apropiado.</p>
          </div>
          <div className="seo-card">
            <h3>Servicios relacionados</h3>
            <div className="seo-related">
              <a href="/evaluacion-neuropsicologica/">Evaluación neuropsicológica</a>
              <a href="/demencias/">Demencias y Alzheimer</a>
              <a href="/profesionales-y-centros/">Colaboración con profesionales</a>
              <a href="/neuropsicologia/">Neuropsicología</a>
              <a href="/sobre-mi/">Trayectoria profesional</a>
            </div>
          </div>
        </aside>
      </div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
    </main>
  );
}
