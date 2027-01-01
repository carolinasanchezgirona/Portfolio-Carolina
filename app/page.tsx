import type { Metadata } from "next";
import Image from "next/image";
import SocialLinks from "./components/social-links";
import HomeBooking from "./components/home-booking";
import HomeBlog from "./components/home-blog";
import { ChristmasPromotion } from "./components/site-shell";

export const metadata: Metadata = {
  title: { absolute: "Psicóloga y neuropsicóloga en Arenys de Mar | Carolina Sánchez Girona" },
  description:
    "Psicóloga y neuropsicóloga en Arenys de Mar. Psicología para adultos, ansiedad, duelo, problemas de memoria y deterioro cognitivo. Presencial y online.",
  alternates: { canonical: "/", languages: { es: "/", ca: "/ca/" } },
  openGraph: {
    title: "Carolina Sánchez Girona | Psicóloga y Neuropsicóloga",
    description:
      "Psicología sanitaria y neuropsicología clínica en Arenys de Mar y online.",
    url: "https://carolinasanchezgirona.com/",
    type: "website",
  },
  twitter: {
    card: "summary",
    title: "Carolina Sánchez Girona | Psicóloga y Neuropsicóloga",
    description:
      "Psicología sanitaria y neuropsicología clínica en Arenys de Mar y online.",
  },
};

const Arrow = () => <span aria-hidden="true">↗</span>;

export default function HomePage() {
  return (
    <main className="editorial-site">
      <section className="editorial-hero home-editorial-hero home-hero-with-booking" id="inicio">
        <div className="editorial-wrap editorial-hero-grid">
          <div className="editorial-hero-copy">
            <h1 className="home-professional-heading">Psicóloga sanitaria y neuropsicóloga en Arenys de Mar</h1>
            <p className="editorial-hero-statement home-emotional-heading">Entender lo que te ocurre.<br /><em>Encontrar cómo avanzar.</em></p>
            <p className="editorial-lead">
              Psicoterapia para adultos y neuropsicología clínica, con especial experiencia en evaluación cognitiva, memoria y demencias. Atención presencial en el Maresme y online cuando está indicada.
            </p>
            <div className="editorial-actions">
              <a className="editorial-card-link" href="#orientador">¿No sabes qué consulta necesitas? →</a>
              <a className="editorial-card-link" href="/sobre-mi/">Conoce mi trayectoria clínica y publicaciones →</a>
            </div>
          </div>

          <HomeBooking />

          <figure className="editorial-photo">
            <Image
              className="editorial-photo-image"
              src="/carolina-sanchez-portada-enfoque.webp"
              alt="Carolina Sánchez, psicóloga y neuropsicóloga"
              width={1024}
              height={1536}
              sizes="(max-width: 680px) calc(100vw - 48px), (max-width: 900px) 360px, 420px"
              quality={92}
              priority
              fetchPriority="high"
              unoptimized
            />
          </figure>
        </div>
      </section>

      <ChristmasPromotion />

      <section className="editorial-trust" aria-label="Información profesional y práctica">
        <div className="editorial-wrap editorial-trust-grid">
          <div><strong>COPC 24892</strong><span>Psicóloga General Sanitaria</span><strong style={{marginTop:8}}>E08768201</strong><span>Consulta sanitaria autorizada · <a href="/aviso-legal/" style={{textDecoration:"underline",color:"inherit"}}>Información legal</a></span></div>
          <div><strong>5,0 / 5</strong><span>27 reseñas en Google</span></div>
          <div><strong>Arenys de Mar</strong><span>Consulta presencial</span></div>
          <div><strong>Reserva online</strong><span>Disponibilidad en tiempo real</span></div>
        </div>
      </section>

      <section className="editorial-section" id="areas" aria-labelledby="areas-title">
        <div className="editorial-wrap">
          <div className="editorial-section-head">
            <p className="editorial-section-eyebrow">Áreas de trabajo</p>
            <h2 id="areas-title">¿En qué puedo ayudarte?</h2>
          </div>

          <div className="editorial-service-grid">
            <article className="editorial-service-card editorial-service-teal" id="psicologia">
              <div className="editorial-accent" />
              <p className="editorial-card-kicker">Psicología sanitaria</p>
              <h3>Psicología</h3>
              <p className="editorial-card-hook">Cuando lo que sientes empieza a afectar a tu vida.</p>
              <p className="editorial-card-copy">
                Atención a dificultades de <a href="/ansiedad/">ansiedad</a>, <a href="/depresion/">estado de ánimo</a>,
                <a href="/limites-y-relaciones-dificiles/"> relaciones</a>, <a href="/duelo/">duelo</a> y <a href="/estres-y-sobrecarga/">estrés</a>. Un espacio para
                comprender el malestar y trabajar con objetivos concretos.
              </p>
              <div className="editorial-card-bottom">
                <p className="editorial-card-price">60 € <span>· Sesión de 60 minutos</span></p>
                <a className="editorial-card-link" href="/psicologia/">Conocer psicología →</a>
              </div>
            </article>

            <article className="editorial-service-card editorial-service-coral" id="neuropsicologia">
              <div className="editorial-accent" />
              <p className="editorial-card-kicker">Evaluación e intervención</p>
              <h3>Neuropsicología</h3>
              <p className="editorial-card-hook">Cuando aparecen cambios en la memoria, la atención o la conducta.</p>
              <p className="editorial-card-copy">
                <a href="/evaluacion-neuropsicologica/">Evaluación neuropsicológica</a> de <a href="/problemas-de-memoria/">memoria</a>, atención y funciones ejecutivas,
                así como seguimiento de <a href="/demencias/">demencias</a> y <a href="/familiares-y-cuidadores-de-personas-con-demencia/">orientación a familias y cuidadores</a>. También realizo
                <a href="/evaluacion-tdah-adultos/"> evaluaciones de TDAH en adultos</a> y
                <a href="/evaluacion-tea-adultos/"> evaluaciones de TEA en adultos</a>, según la indicación clínica.
              </p>
              <div className="editorial-card-bottom">
                <p className="editorial-card-price">75 € <span>· Sesión de 60 minutos</span></p>
                <p className="editorial-card-note">Las evaluaciones completas tienen un presupuesto específico. <a href="/tarifas-evaluaciones/">Consultar tarifas</a>.</p>
                <a className="editorial-card-link" href="/neuropsicologia/">Conocer neuropsicología →</a>
              </div>
            </article>
          </div>
          <div style={{marginTop:"1.5rem"}}>
            <article className="editorial-service-card" style={{maxWidth:"100%",border:"1px solid #A0A0A0",background:"#F2EFE7",display:"grid",gridTemplateColumns:"repeat(auto-fit, minmax(min(100%, 360px), 1fr))",alignItems:"center",gap:"clamp(1.5rem,4vw,3rem)"}}>
              <div>
              <div className="editorial-accent" style={{background:"#809DA8"}} />
              <p className="editorial-card-kicker">Asesoramiento técnico especializado</p>
              <h3>Consultoría y peritajes neuropsicológicos</h3>
              <p className="editorial-card-hook">Cuando una cuestión jurídica necesita una valoración rigurosa del funcionamiento cognitivo.</p>
              <p className="editorial-card-copy">Evaluaciones de habilidades decisionales y necesidades de apoyo, deterioro cognitivo, demencias y capacidad testamentaria. Informes y asesoramiento técnico a despachos de abogados, familias y particulares.</p>
              <div className="editorial-card-bottom">
                <p className="editorial-card-note">Presupuesto individual según el alcance del encargo.</p>
                <a className="editorial-card-link" href="/consultoria-neuropsicologica-juridica/">Consultoría neuropsicológica jurídica →</a>
              </div>
              </div>
              <img src="/consultoria-neuropsicologica-hd.webp" width="1448" height="1086" decoding="async" loading="lazy" alt="Fotografía de una balanza dorada y un modelo anatómico del cerebro sobre una mesa de trabajo" style={{display:"block",width:"100%",height:"clamp(260px,32vw,440px)",objectFit:"cover",borderRadius:"18px"}} />
            </article>
          </div>
        </div>
      </section>


      <section className="editorial-section" id="orientador" aria-labelledby="orientador-title">
        <div className="editorial-wrap">
          <div className="editorial-section-head">
            <p className="editorial-section-eyebrow">Encuentra tu punto de partida</p>
            <h2 id="orientador-title">¿Por dónde empezamos?</h2>
            <p>Elige la situación que mejor se aproxima a lo que estás buscando. No necesitas tener un diagnóstico ni explicar aquí tu motivo de consulta.</p>
          </div>
          <div className="captacion-grid two">
            <article className="captacion-card"><h3>Me preocupa mi bienestar emocional</h3><p>Ansiedad, tristeza, relaciones, duelo, estrés o autoestima.</p><a href="/psicologia/">Conocer la atención psicológica →</a><p><a href="/cita/">Consultar horarios de psicología →</a></p></article>
            <article className="captacion-card"><h3>Me preocupa mi memoria o atención</h3><p>Olvidos, dificultades cognitivas o cambios en el funcionamiento diario.</p><a href="/neuropsicologia/">Conocer neuropsicología →</a><p><a href="/cita/#neuropsicologia">Consultar horarios de neuropsicología →</a></p></article>
            <article className="captacion-card"><h3>Me preocupa la memoria de un familiar</h3><p>Cómo actuar ante cambios cognitivos, pérdida de autonomía o una demencia.</p><a href="/familiares-y-cuidadores-de-personas-con-demencia/">Orientación a familiares y cuidadores →</a></article>
            <article className="captacion-card"><h3>No sé qué tipo de consulta necesito</h3><p>Si tienes dudas, puedes consultar cómo funciona la primera visita. Las dificultades de atención y organización pueden tener diferentes causas.</p><a href="#primera-visita">Preparar la primera visita →</a><p><a href="/orientacion-tdah-tea-adultos/">Dudas sobre TDAH, TEA u otras explicaciones →</a></p></article>
          </div>
          <p className="captacion-disclaimer">Esta guía facilita la navegación; no realiza diagnósticos ni recoge respuestas.</p>
        </div>
      </section>

      <section className="editorial-section editorial-about" id="sobre-mi" aria-labelledby="about-title">
        <div className="editorial-wrap editorial-about-grid editorial-about-refined">
          <div className="editorial-about-content">
            <p className="editorial-section-eyebrow">Sobre mí</p>
            <h2 id="about-title">Carolina Sánchez Girona</h2>
            <p className="editorial-role">Psicóloga General Sanitaria · Neuropsicóloga</p>
            <div className="editorial-about-copy">
              <p>
                Trabajo en psicología sanitaria y neuropsicología clínica con personas adultas.
                Atiendo dificultades emocionales y del comportamiento, y realizo evaluaciones
                del funcionamiento cognitivo, incluyendo memoria, atención y funciones ejecutivas.
                Integro la entrevista clínica, la evaluación estructurada y el contexto personal
                para orientar cada intervención.
              </p>
              <p>
                Participo también en divulgación profesional y he publicado en PsiAra,
                la revista del Col·legi Oficial de Psicologia de Catalunya.
              </p>
            </div>
            <div className="captacion-trust-strip" aria-label="Referencias profesionales"><span>Psicóloga General Sanitaria · COPC 24892</span><span>Experiencia en clínica de adultos y demencias</span><span>Publicaciones en PsiAra e ICAB</span></div>
            <a className="editorial-about-more" href="/sobre-mi/">Conocer mi trayectoria profesional →</a>
            <p><a className="editorial-card-link" href="https://psiara.cat/2026/08/05/la-capacitat-per-testar-en-el-dret-civil-catala-des-duna-perspectiva-neuropsicologica/" target="_blank" rel="noopener noreferrer">Leer una publicación profesional en PsiAra →</a></p>
            <SocialLinks className="editorial-about-social" />
          </div>
          <figure className="editorial-about-photo">
            <Image
              src="/carolina-sanchez-sobre-mi.webp"
              alt="Carolina Sánchez sentada en una terraza luminosa rodeada de plantas"
              width={540}
              height={810}
              sizes="(max-width: 680px) min(100vw - 36px, 300px), (max-width: 900px) 320px, 345px"
              loading="lazy"
            />
          </figure>
        </div>
      </section>

      <section className="captacion-section" aria-labelledby="orientacion-title">
        <div className="editorial-wrap">
          <p className="editorial-section-eyebrow">Orientación antes de evaluar</p>
          <h2 id="orientacion-title">Evaluaciones en adultos: entender tu perfil</h2>
          <p className="captacion-intro">La atención, la organización, la comunicación o las capacidades intelectuales pueden plantear preguntas diferentes y, a veces, coexistentes. Una primera entrevista permite orientar qué evaluación tiene sentido, sin dar por hecho un diagnóstico.</p>
          <div className="captacion-grid">
            <article className="captacion-card"><span className="captacion-index">TDAH ADULTO</span><h3>Atención, impulsividad y organización</h3><p>Explorar síntomas persistentes, antecedentes y repercusión funcional sin asumir un diagnóstico de entrada.</p><a href="/evaluacion-tdah-adultos/">Evaluación del TDAH en adultos →</a></article>
            <article className="captacion-card"><span className="captacion-index">TEA ADULTO</span><h3>Comunicación, interacción y perfil sensorial</h3><p>Comprender la trayectoria evolutiva y las características del funcionamiento actual.</p><a href="/evaluacion-tea-adultos/">Evaluación del TEA en adultos →</a></article>
            <article className="captacion-card"><span className="captacion-index">ALTAS CAPACIDADES</span><h3>Perfil intelectual y fortalezas cognitivas</h3><p>Comprender las capacidades intelectuales y sus posibles diferencias internas, en el contexto de la persona.</p><a href="/evaluacion-altas-capacidades-adultos/">Evaluación de altas capacidades en adultos →</a></article>
          </div>
          <p className="captacion-intro">Si tienes dudas sobre varias posibilidades, incluidos TDAH, TEA o altas capacidades, podemos orientar una valoración diferencial. La ansiedad, el sueño y otros factores también pueden influir. <a href="/tarifas-evaluaciones/">Consulta las modalidades y tarifas de evaluación</a> o la <a href="/orientacion-tdah-tea-adultos/">guía de orientación antes de evaluar</a>.</p>
          <div className="captacion-actions"><a className="editorial-btn editorial-btn-primary" href="/cita/#neuropsicologia">Reservar primera visita de neuropsicología →</a><a className="editorial-btn editorial-btn-secondary" href="https://wa.me/34604974857?text=Hola%2C%20quisiera%20consultar%20disponibilidad%20para%20una%20cita." target="_blank" rel="noopener noreferrer">Consultar horarios por WhatsApp</a></div>
          <p className="captacion-disclaimer">El botón abre WhatsApp fuera de esta web. Úsalo exclusivamente para consultar horarios y reservas. No envíes datos clínicos ni informes por este canal.</p>
        </div>
      </section>

      <section className="editorial-section editorial-method" id="como-trabajo" aria-labelledby="metodo-title">
        <div className="editorial-wrap">
          <div className="editorial-section-head">
            <p className="editorial-section-eyebrow">Cómo trabajaremos</p>
            <h2 id="metodo-title">Un proceso claro, adaptado a cada persona.</h2>
            <p className="editorial-method-intro">
              No hay una técnica válida para todo el mundo. Partimos de tu situación, acordamos qué
              queremos trabajar y revisamos qué está cambiando. Estas cinco etapas orientan el proceso;
              no son un recorrido rígido ni implican un número fijo de sesiones.
            </p>
          </div>

          <div className="editorial-method-editorial-layout">
            <figure className="editorial-method-portrait">
              <Image
                src="/carolina-sanchez-como-trabajo.webp"
                alt="Carolina Sánchez trabajando con una libreta"
                width={540}
                height={960}
                sizes="(max-width: 680px) 240px, (max-width: 900px) 270px, 310px"
                loading="lazy"
              />
            </figure>
            <div className="editorial-method-list" aria-label="Cinco etapas del proceso clínico">
              <div className="editorial-method-item">
                <span className="editorial-method-number" aria-hidden="true">01</span>
                <div><h3>Comprender</h3><p>Exploramos el motivo de consulta, tu historia y cómo te afecta en el día a día.</p></div>
              </div>
              <div className="editorial-method-item">
                <span className="editorial-method-number" aria-hidden="true">02</span>
                <div><h3>Definir</h3><p>Integramos la información disponible y acordamos objetivos relevantes y realistas.</p></div>
              </div>
              <div className="editorial-method-item">
                <span className="editorial-method-number" aria-hidden="true">03</span>
                <div><h3>Intervenir</h3><p>Seleccionamos estrategias respaldadas por la evidencia y adaptadas a tus necesidades.</p></div>
              </div>
              <div className="editorial-method-item">
                <span className="editorial-method-number" aria-hidden="true">04</span>
                <div><h3>Medir y ajustar</h3><p>Revisamos los cambios, el funcionamiento cotidiano y lo que todavía necesita atención.</p></div>
              </div>
              <div className="editorial-method-item">
                <span className="editorial-method-number" aria-hidden="true">05</span>
                <div><h3>Consolidar</h3><p>Preparamos el cierre, reforzamos recursos y valoramos el seguimiento si es necesario.</p></div>
              </div>
            </div>
          </div>
          <p className="editorial-method-intro">
            En una evaluación neuropsicológica, el proceso puede finalizar con la devolución de resultados
            y las recomendaciones, sin que sea necesaria una intervención posterior.
          </p>
          <div className="editorial-actions">
            <a className="editorial-btn editorial-btn-secondary" href="/como-trabajo/">Conocer mi forma de trabajar <Arrow /></a>
          </div>
        </div>
      </section>


      <section className="editorial-section home-authored-resources" aria-labelledby="home-authored-resources-title">
        <div className="editorial-wrap home-authored-resources-grid">
          <div className="home-authored-resources-copy">
            <p className="editorial-section-eyebrow">Materiales de creación propia</p>
            <h2 id="home-authored-resources-title">De la práctica clínica al papel.</h2>
            <p className="home-authored-resources-lead">Cuadernos, guías y ejercicios de psicología y neuropsicología que ayudan a llevar lo trabajado en consulta a la vida cotidiana.</p>
            <p className="home-authored-resources-audience">Para personas adultas, familias y profesionales, con explicaciones claras y actividades estructuradas.</p>
            <div className="home-authored-resources-actions">
              <a className="editorial-btn editorial-btn-primary" href="/recursos/">Explorar los recursos <Arrow /></a>
              <a className="editorial-card-link" href="/suscribete/">Recibir nuevos recursos →</a>
            </div>
            <p className="home-authored-resources-note">Materiales de acceso gratuito y colecciones en desarrollo. No sustituyen una valoración individualizada.</p>
          </div>
          <div className="home-resource-showcase">
            <figure className="home-resource-covers">
              <div className="home-resource-covers-grid">
                <img src="/recursos-navidades-con-sentido-portada.svg" alt="Portada de Navidades con sentido" width={220} height={312} loading="lazy" decoding="async" />
                <img className="home-resource-cover-featured" src="https://grgyvdxkjdstdyumdfyg.supabase.co/storage/v1/object/public/resource-covers/1792329595242-portada-mi-cuerpo-mis-criterios.png" alt="Portada de Mi cuerpo, mis criterios" width={280} height={392} loading="lazy" decoding="async" />
                <img src="https://grgyvdxkjdstdyumdfyg.supabase.co/storage/v1/object/public/resource-covers/1789937325267-1000101287.png" alt="Portada de Salir del bucle" width={200} height={280} loading="lazy" decoding="async" />
              </div>
              <figcaption>Una selección de mis materiales originales</figcaption>
            </figure>
            <article className="home-resource-preview" aria-labelledby="home-resource-preview-title">
              <div className="home-resource-preview-icon" aria-hidden="true">
                <svg width="26" height="30" viewBox="0 0 26 30" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M5 1.5h11.5L23 8v20.5H5a2 2 0 0 1-2-2v-23a2 2 0 0 1 2-2Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/><path d="M16 1.5V8h7M8 14h10M8 18.5h10M8 23h6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>
              </div>
              <div className="home-resource-preview-copy">
                <p className="home-resource-preview-label">Muestra gratuita · Estimulación cognitiva</p>
                <h3 id="home-resource-preview-title">Dos ejercicios para imprimir</h3>
                <p>Atención y planificación, con soluciones y criterios de corrección.</p>
                <a className="editorial-card-link" href="/recursos/cuadernos-estimulacion-cognitiva/muestra/">Ver la muestra gratuita →</a>
              </div>
            </article>
          </div>
        </div>
      </section>

      <HomeBlog />

      <section className="editorial-section editorial-reviews" aria-labelledby="google-reviews-title">
        <div className="editorial-wrap editorial-reviews-grid">
          <div>
            <p className="editorial-section-eyebrow">Valoraciones en Google</p>
            <h2 id="google-reviews-title">5,0 de 5 · 27 reseñas</h2>
          </div>
          <div className="editorial-reviews-copy">
            <p>
              Puedes consultar las opiniones publicadas en Google sobre la atención recibida en mi consulta de Arenys de Mar.
            </p>
            <a
              className="editorial-card-link"
              href="https://maps.app.goo.gl/ubCSFYZRgbv7vpqF9"
              target="_blank"
              rel="noopener noreferrer"
            >
              Ver reseñas en Google →
            </a>
          </div>
        </div>
      </section>




      <section className="editorial-section editorial-local" aria-labelledby="local-title">
        <div className="editorial-wrap">
          <div className="editorial-local-heading">
            <p className="editorial-section-eyebrow">Consulta en el Maresme</p>
            <h2 id="local-title">Psicología y neuropsicología en Arenys de Mar.</h2>
          </div>
          <div className="editorial-local-grid">
            <a className="editorial-local-photo" href="/psicologa-arenys-de-mar/" aria-label="Ver fotografías de la consulta en Arenys de Mar">
              <Image src="/consulta-carolina-sanchez-despacho.webp" alt="Interior de la consulta de psicología y neuropsicología de Carolina Sánchez en Arenys de Mar" width={1448} height={1086} sizes="(max-width: 680px) calc(100vw - 36px), (max-width: 900px) 560px, 520px" loading="lazy" />
            </a>
            <div className="editorial-local-copy">
              <p>Mi consulta está en Carrer Barcelona 8, Local, en Arenys de Mar.</p>
              <p>Un espacio para la atención psicológica, la evaluación neuropsicológica y el acompañamiento a personas adultas y familias.</p>
              <a className="editorial-card-link" href="/psicologa-arenys-de-mar/">Ver la consulta y cómo llegar <Arrow /></a>
              <a className="editorial-card-link" href="/psicologa-maresme/">Atención psicológica en el Maresme <Arrow /></a>
            </div>
          </div>
        </div>
      </section>

      <section className="editorial-section editorial-first-visit" id="primera-visita" aria-labelledby="first-visit-home-title">
        <div className="editorial-wrap editorial-first-visit-grid">
          <div className="editorial-first-visit-intro">
            <p className="editorial-section-eyebrow">Antes de venir</p>
            <h2 id="first-visit-home-title">¿Cómo será nuestra primera sesión?</h2>
            <figure className="editorial-first-visit-photo">
              <Image
                src="/consulta-carolina-sanchez-sala-espera.webp"
                alt="Sala de espera de la consulta de Carolina Sánchez en Arenys de Mar"
                width={1086}
                height={1448}
                sizes="(max-width: 900px) calc(100vw - 36px), 45vw"
                loading="lazy"
              />
            </figure>
          </div>
          <div className="editorial-first-visit-copy">
            <p>La primera sesión dura 60 minutos. Hablaremos de lo que te preocupa, revisaremos los antecedentes relevantes y valoraremos los siguientes pasos. Puedes traer informes previos si dispones de ellos.</p>
            <details><summary>¿Necesito un diagnóstico o informes previos?</summary><p>No. Si tienes informes relevantes puedes traerlos; no es necesario tener un diagnóstico para solicitar una primera visita.</p></details>
            <details><summary>¿Cuánto cuesta y cuándo se paga?</summary><p>Psicología: 60 €. Neuropsicología: 75 €. Ambas sesiones duran 60 minutos. No se requiere pago por adelantado; las evaluaciones completas tienen presupuesto específico.</p></details>
            <details><summary>¿Puedo cambiar mi cita?</summary><p>Si necesitas cambiarla o cancelarla, avisa con al menos 24 horas. Si no acudes a la cita sin avisar, deberás abonar el importe de la sesión reservada. Los imprevistos se valoran individualmente.</p></details>
            <a className="editorial-card-link" href="/psicologa-arenys-de-mar/">Cómo llegar <Arrow /></a><p><a className="editorial-card-link" href="/primera-visita/">Guía de la primera visita, para imprimir o guardar en PDF <Arrow /></a></p>
          </div>
        </div>
      </section>

      <section className="editorial-section editorial-closing-cta" aria-labelledby="closing-cta-title">
        <div className="editorial-wrap editorial-closing-cta-inner">
          <div>
            <p className="editorial-section-eyebrow">Reserva</p>
            <h2 id="closing-cta-title">¿Hablamos? Consulta los horarios y elige cuándo quieres venir.</h2>
            <p className="editorial-closing-prices">Psicología: 60 € · Neuropsicología: 75 € · Sesiones de 60 minutos</p>
          </div>
          <a className="editorial-btn editorial-btn-primary" href="/cita/">Pedir cita <Arrow /></a>
        </div>
      </section>

    </main>
  );
}
