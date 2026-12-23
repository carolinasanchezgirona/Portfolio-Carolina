import type { Metadata } from "next";
import Script from "next/script";
import "../../cita/booking.css";
import "../../cita/booking-quick.css";

export const metadata: Metadata = {
  title: { absolute: "Demanar cita | Carolina Sánchez Girona" },
  description: "Reserva una sessió de psicologia o neuropsicologia amb Carolina Sánchez Girona.",
  alternates: {
    canonical: "/ca/cita/", languages: { es: "/cita/", ca: "/ca/cita/" },
  },
  manifest: "/manifest.webmanifest",
  icons: {
    icon: "/pwa-icon.svg",
    apple: "/pwa-icon.svg",
  },
  appleWebApp: {
    capable: true,
    title: "Cites Carolina",
    statusBarStyle: "default",
  },
};

export default function BookingPage() {
  return (
    <main lang="ca" className="editorial-site booking-page"><a className="skip-link" href="#contenido-principal">Ves al contingut principal</a>
      <header className="site-header booking-header">
        <a className="brand" href="/ca/" aria-label="Carolina Sánchez, inici">
          <span className="brand-name">Carolina Sánchez</span>
          <span className="brand-sub">Psicòloga · Neuropsicòloga</span>
        </a>
        <nav className="nav" aria-label="Navegació de cita">
          <a href="/ca/">Tornar al web</a><a href="/cita/" lang="es">Castellano</a>
        </nav>
      </header>

      <section id="contenido-principal" tabIndex={-1} className="booking-intro">
        <div className="editorial-wrap booking-intro-inner">
          <p className="editorial-eyebrow">Consulta professional · Reserva en línia</p>
          <h1>Demanar cita</h1>
          <p className="booking-lead">Tria el tipus d’atenció, consulta la disponibilitat i reserva la sessió. No hauràs d’explicar el motiu de consulta en aquest formulari.</p>
          <button id="pwa-install" className="text-button" type="button" hidden>Instal·lar cites al mòbil</button>
          <p id="pwa-install-hint" className="form-help" hidden />
        </div>
      </section>

      <section className="editorial-wrap booking-flow" aria-labelledby="booking-heading">
        <section className="booking-panel service-panel">
          <div className="booking-panel-heading">
            <span className="booking-step" aria-hidden="true">01</span>
            <div><p className="booking-kicker">Tipus d’atenció</p><h2 id="booking-heading">Tria el tipus de consulta</h2></div>
          </div>

          <fieldset className="patient-type-fieldset service-type-fieldset">
            <legend>Quin tipus d’atenció necessites?</legend>
            <div className="patient-type-options">
              <label className="patient-type-option"><input type="radio" name="service_code" value="psicologia_general_sanitaria" form="booking-form" defaultChecked /><span><strong>Psicòloga General Sanitària</strong><small>Atenció psicològica per a adults.</small></span></label>
              <label className="patient-type-option"><input type="radio" name="service_code" value="neuropsicologia" form="booking-form" /><span><strong>Neuropsicòloga</strong><small>Avaluació i intervenció neuropsicològica.</small></span></label>
            </div>
          </fieldset>

          <div className="service-fixed"><div><strong id="selected-service-name">Psicologia General Sanitària</strong><small>60 minuts</small></div><b id="selected-service-price">60 €</b></div>
          <p className="form-help">Psicologia General Sanitària: 60 € per 60 minuts. Neuropsicologia: 75 € per 60 minuts. Si arribes des de l’<a href="/ca/avaluacio-tdah-adults/">avaluació de TDAH</a> o <a href="/ca/avaluacio-tea-adults/">TEA en adults</a>, la primera visita de neuropsicologia ja apareix seleccionada. Si has entrat per una altra via, tria Neuropsicòloga. Consulta les modalitats i els honoraris de les avaluacions completes a la <a href="/ca/tarifes-avaluacions/">pàgina de tarifes accessible</a> o al <a href="/tarifas-evaluaciones-adultos.pdf" target="_blank" rel="noopener noreferrer">PDF de tarifes (castellà)</a>. Abans d’iniciar el procés, s’explicarà el pressupost i com s’aplica el pagament d’aquesta primera visita.</p>

          <fieldset className="patient-type-fieldset">
            <legend>És la teva primera visita?</legend>
            <div className="patient-type-options">
              <label className="patient-type-option"><input type="radio" name="patient_type" value="new" form="booking-form" defaultChecked /><span><strong>Primera visita</strong><small>Tria un horari i deixa les teves dades. L’enquadrament i els documents clínics es revisen a la consulta.</small></span></label>
              <label className="patient-type-option"><input type="radio" name="patient_type" value="existing" form="booking-form" /><span><strong>Pacient actual</strong><small>Selecciona aquesta opció si ja has vingut a consulta.</small></span></label>
            </div>
          </fieldset>
        </section>

        <section className="booking-panel availability-panel">
          <div className="booking-panel-heading"><span className="booking-step" aria-hidden="true">02</span><div><p className="booking-kicker">Disponibilitat</p><h2>Tria data i hora</h2></div></div>
          <div id="slots-status" className="booking-status" role="status" aria-live="polite">Consultant disponibilitat…</div>
          <button id="retry-availability" className="text-button" type="button" hidden>Tornar a consultar els horaris</button>
          <p className="form-help">
            No apareixen horaris o necessites ajuda amb la reserva? Pots escriure a{" "}
            <a href="mailto:contact@carolinasanchezgirona.com?subject=Consulta%20sobre%20disponibilidad">contact@carolinasanchezgirona.com</a>.
            També pots <a href="https://wa.me/34604974857?text=Hola%2C%20quisiera%20consultar%20disponibilidad%20para%20una%20cita." target="_blank" rel="noopener noreferrer">obrir WhatsApp</a> fora d’aquest web si necessites orientació sobre horaris o el procés de reserva. No enviïs dades de salut, símptomes ni documents clínics per correu o WhatsApp. Cap d’aquests missatges confirma una cita.
          </p>
          <div id="first-available" className="first-available" hidden />
          <button id="toggle-calendar" className="text-button" type="button" aria-controls="calendar-section" aria-expanded="false" hidden>Triar una altra data</button>
          <div id="calendar-section" className="calendar-section" hidden>
            <div className="calendar-toolbar">
              <button id="calendar-prev" className="calendar-nav" type="button" aria-label="Mes anterior">←</button>
              <h3 id="calendar-title">Calendari</h3>
              <button id="calendar-next" className="calendar-nav" type="button" aria-label="Mes següent">→</button>
            </div>
            <div className="calendar-weekdays" aria-hidden="true"><span>Dl</span><span>Dt</span><span>Dc</span><span>Dj</span><span>Dv</span><span>Ds</span><span>Dg</span></div>
            <div id="calendar-grid" className="calendar-grid" role="group" aria-label="Calendari de cites" />
            <div id="day-times" className="day-times" aria-live="polite" />
          </div>
        </section>

        <form id="booking-form" className="booking-panel booking-form">
          <div className="booking-panel-heading"><span className="booking-step" aria-hidden="true">03</span><div><p className="booking-kicker">Un últim pas</p><h2>A qui confirmem la cita?</h2></div></div>
          <input id="selected-slot" name="starts_at" type="hidden" />
          <div id="selection-summary" className="selection-summary" role="status" aria-live="polite">Encara no has triat cap horari.</div>
          <div className="form-field"><label htmlFor="patient-name">Nom i cognoms</label><input id="patient-name" name="patient_name" type="text" autoComplete="name" maxLength={120} required /></div>
          <div className="form-grid">
            <div className="form-field"><label htmlFor="patient-email">Correu electrònic</label><input id="patient-email" name="patient_email" type="email" autoComplete="email" maxLength={254} required /></div>
            <div className="form-field"><label htmlFor="patient-phone">Telèfon</label><input id="patient-phone" name="patient_phone" type="tel" autoComplete="tel" maxLength={30} required /></div>
          </div>
          <details className="privacy-details"><summary>Codi promocional (opcional)</summary><div className="form-field"><label htmlFor="booking-promo-code">Codi promocional</label><div style={{display:"flex",gap:8,flexWrap:"wrap"}}><input id="booking-promo-code" name="promo_code" type="text" autoComplete="off" maxLength={32} style={{flex:1,minWidth:150,textTransform:"uppercase"}} /><button type="button" id="booking-promo-apply">Aplicar codi</button></div><p id="booking-promo-status" className="form-help" role="status" aria-live="polite">Introdueix el codi si en disposes. Només per a primeres visites de psicologia. No es fa cap cobrament en reservar: abonaràs la tarifa corresponent a la consulta.</p></div></details>
          <p className="form-help">Les dades de contacte són obligatòries. No incloguis informació clínica ni el motiu de consulta en aquest formulari.</p>

          <div className="booking-privacy" role="note" aria-label="Informació bàsica sobre protecció de dades">
            <strong>Protecció de dades.</strong> Responsable: Carolina Sánchez Girona.
            Finalitat: gestionar la teva reserva i comunicar-nos amb tu. Base jurídica: gestió de la teva sol·licitud de cita
            (art. 6.1.b del RGPD). Destinataris: proveïdors tecnològics necessaris i organismes quan hi hagi
            obligació legal; poden existir transferències internacionals amb garanties.
            Pots exercir els teus drets escrivint a{" "}
            <a href="mailto:contact@carolinasanchezgirona.com">contact@carolinasanchezgirona.com</a>.
            Consulta la <a href="/ca/privacitat/" target="_blank" rel="noopener noreferrer">informació de privacitat i accés al text complet (castellà)</a>.
          </div>
          <p className="booking-terms">En confirmar la reserva acceptes les{" "}
            <a href="#cancellation-information">condicions de cancel·lació</a>.
            Si has de canviar o anul·lar la cita, avisa amb un mínim de 24 hores. Si no assisteixes a la cita sense avisar, hauràs d’abonar l’import de la sessió reservada. Els imprevistos es valoraran individualment.
          </p>
          <details id="cancellation-information" className="privacy-details"><summary>Veure les condicions de cancel·lació</summary><p>Si has d’anul·lar o canviar la cita, avisa amb un mínim de 24 hores d’antelació. Si no assisteixes a la cita sense avisar, hauràs d’abonar l’import de la sessió reservada. Aquesta condició s’aplica tant a les primeres visites com als pacients actuals. Les situacions imprevistes es valoraran individualment.</p></details>
          <details className="privacy-details booking-first-visit-help"><summary>És la teva primera visita?</summary><p>Podràs revisar l’enquadrament i el consentiment clínic amb la professional en començar l’atenció. Si tens informes rellevants, els pots portar, però no cal adjuntar-los per demanar cita.</p></details>
          <div id="form-message" className="form-message" role="status" aria-live="polite" />
          <button id="booking-submit" className="booking-submit" type="submit" disabled>Confirmar reserva <span aria-hidden="true">→</span></button>
        </form>
      </section>

      <footer className="editorial-footer booking-footer"><div className="editorial-wrap editorial-footer-inner"><div><p className="editorial-footer-brand">Carolina Sánchez | Psicòloga</p><p>Consulta de Psicologia Sanitària i Neuropsicologia</p><nav className="site-legal-links" aria-label="Informació legal"><a href="/ca/avis-legal/">Avís legal</a><a href="/ca/privacitat/">Privacitat</a><a href="/ca/galetes/">Galetes</a></nav></div><div><p>Arenys de Mar · Atenció en línia</p><p>© 2026 Carolina Sánchez Girona</p></div></div></footer>

      <Script src="/booking.js?v=20261211-a11y" strategy="afterInteractive" />
      <Script src="/booking-calendar.js?v=20261223-noshow" strategy="afterInteractive" />
      <Script src="/pwa.js?v=20261211-ca" strategy="afterInteractive" />
    </main>
  );
}
