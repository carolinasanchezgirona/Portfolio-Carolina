"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import SocialLinks from "./social-links";
import LegalLinks from "./legal-links";
import "./conversion.css";

const administrativeRoutes = [
  "/cita",
  "/admin",
  "/privacidad",
  "/aviso-legal",
  "/cookies",
  "/consentimiento-psicologico",
  "/consentimiento-neuropsicologico",
  "/mi-espacio",
  "/entre-sesiones/app", // App propia: sin cabecera pública, CTAs flotantes ni pie general.
];

function isAdministrativeRoute(pathname: string) {
  return administrativeRoutes.some(
    (route) => pathname === route || pathname === `${route}/` || pathname.startsWith(`${route}/`),
  );
}

function usesGlobalChrome(pathname: string) {
  // La navegación compartida se usa en todas las páginas públicas, salvo el área de ejercicios.
  return pathname !== "/entre-sesiones" && pathname !== "/entre-sesiones/";
}

const serviceGroups = [
  { label: "Psicología", links: [
    {href:"/psicologia/",label:"Psicología sanitaria"},
    {href:"/ansiedad/",label:"Ansiedad y preocupación"},
    {href:"/rumiacion-y-pensamientos-repetitivos/",label:"Rumiación"},
    {href:"/depresion/",label:"Estado de ánimo"},
    {href:"/autoestima-y-autocritica/",label:"Autoestima"},
    {href:"/limites-y-relaciones-dificiles/",label:"Relaciones y límites"},
    {href:"/duelo/",label:"Duelo y pérdidas"},
    {href:"/estres-y-sobrecarga/",label:"Estrés y sobrecarga"},
  ]},
  { label: "Neuropsicología", links: [
    {href:"/neuropsicologia/",label:"Neuropsicología clínica"},
    {href:"/problemas-de-memoria/",label:"Memoria y cambios cognitivos"},
    {href:"/familiares-y-cuidadores-de-personas-con-demencia/",label:"Familiares y cuidadores"},
    {href:"/evaluacion-neuropsicologica/",label:"Evaluación neuropsicológica"},
    {href:"/evaluacion-tdah-adultos/",label:"TDAH en adultos"},
    {href:"/evaluacion-tea-adultos/",label:"TEA en adultos"},
    {href:"/orientacion-tdah-tea-adultos/",label:"¿TDAH, TEA u otra causa?"},
    {href:"/evaluacion-altas-capacidades-adultos/",label:"Altas capacidades"},
    {href:"/evaluacion-dislexia/",label:"Evaluación de dislexia"},
    {href:"/rehabilitacion-neuropsicologica/",label:"Rehabilitación neuropsicológica"},
  ]},
  { label: "Servicios especializados", links: [
    {href:"/consultoria-neuropsicologica-juridica/",label:"Consultoría neuropsicológica"},
    {href:"/residencias/",label:"Residencias y centros"},
    {href:"/profesionales-y-centros/",label:"Colaboración profesional"},
  ]},
];
const servicePaths = serviceGroups.flatMap(group => group.links.map(link => link.href));
const esPaths:Record<string,string> = {"/ca/":"/","/ca/psicologia/":"/psicologia/","/ca/neuropsicologia/":"/neuropsicologia/","/ca/avaluacio-neuropsicologica/":"/evaluacion-neuropsicologica/","/ca/familiars-i-cuidadors/":"/familiares-y-cuidadores-de-personas-con-demencia/","/ca/primera-visita/":"/primera-visita/","/ca/avaluacio-tdah-adults/":"/evaluacion-tdah-adultos/","/ca/avaluacio-tea-adults/":"/evaluacion-tea-adultos/","/ca/avaluacio-altes-capacitats-adults/":"/evaluacion-altas-capacidades-adultos/","/ca/avaluacio-dislexia/":"/evaluacion-dislexia/","/ca/problemes-de-memoria/":"/problemas-de-memoria/","/ca/rehabilitacio-neuropsicologica/":"/rehabilitacion-neuropsicologica/","/ca/tarifes-avaluacions/":"/tarifas-evaluaciones/","/ca/ansietat/":"/ansiedad/","/ca/rumiacio/":"/rumiacion-y-pensamientos-repetitivos/","/ca/atacs-de-panic/":"/ataques-de-panico/","/ca/depressio/":"/depresion/","/ca/dol/":"/duelo/","/ca/ruptures-de-parella/":"/rupturas-de-pareja/","/ca/limits-i-relacions/":"/limites-y-relaciones-dificiles/","/ca/autoestima/":"/autoestima-y-autocritica/","/ca/perfeccionisme/":"/perfeccionismo-y-autoexigencia/","/ca/estres/":"/estres-y-sobrecarga/","/ca/insomni/":"/insomnio-y-dificultades-para-dormir/","/ca/canvis-vitals/":"/cambios-vitales-y-adaptacion/","/ca/ansietat-social/":"/ansiedad-social-y-miedo-al-ridiculo/","/ca/toc/":"/toc-obsesiones-y-compulsiones/","/ca/trauma-psicologic/":"/trauma-psicologico-y-estres-postraumatico/","/ca/avis-legal/":"/aviso-legal/","/ca/privacitat/":"/privacidad/","/ca/galetes/":"/cookies/"};
const caPaths:Record<string,string> = Object.fromEntries(Object.entries(esPaths).map(([ca,es])=>[es,ca]));

function ChevronIcon() {
  return <svg className="site-nav-chevron" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>;
}

function PatientIcon() {
  return <svg className="site-patient-icon" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4" /><path d="M4.5 21v-2a7.5 7.5 0 0 1 15 0v2" /></svg>;
}

function SiteHeader({ pathname }: { pathname: string }) {
  const currentPath = pathname === "/" || pathname.endsWith("/") ? pathname : pathname + "/";
  const caPath = caPaths[currentPath] || "/ca/";
  const currentPage = (href: string) => currentPath === href ? "page" as const : undefined;
  const servicesActive = servicePaths.some(href => currentPath === href);

  return (
    <header className="site-header site-global-header">
      <a className="brand" href="/" aria-label="Carolina Sánchez, volver al inicio">
        <img className="site-brand-monogram" src="/icon.svg" width="46" height="46" alt="" aria-hidden="true" />
        <span className="site-brand-identity">
          <span className="brand-name">Carolina Sánchez</span>
          <span className="brand-sub">Psicóloga · Neuropsicóloga</span>
        </span>
      </a>

      <nav className="nav site-global-nav" aria-label="Navegación principal">
        <details className={"site-nav-group" + (servicesActive ? " is-current" : "")}>
          <summary>Servicios <ChevronIcon /></summary>
          <div className="site-nav-submenu service-nav-balanced">
            {serviceGroups.map(group => <div key={group.label} className="service-nav-category"><strong>{group.label}</strong>{group.links.map(({href,label}) => <a key={href} href={href} aria-current={currentPage(href)}>{label}</a>)}</div>)}
          </div>
        </details>
        <details className="site-nav-group">
          <summary>Recursos <ChevronIcon /></summary>
          <div className="site-nav-submenu">
            <a href="/recursos/" aria-current={currentPage("/recursos/")}>Materiales y cuadernos</a>
            <a href="/articulos/" aria-current={currentPage("/articulos/")}>Artículos</a>
          </div>
        </details>
        <a href="/como-trabajo/" aria-current={currentPage("/como-trabajo/")}>Cómo trabajo</a>
        <a href="/sobre-mi/" aria-current={currentPage("/sobre-mi/")}>Sobre mí</a>
        <a href={caPath} lang="ca" aria-label="Informació en català">Català</a>
      </nav>

      <div className="site-header-actions">
        <a className="site-patient-link" href="/mi-espacio/" aria-label="Acceder a Mi espacio" aria-current={currentPage("/mi-espacio/")}>
          <PatientIcon /><span>Mi espacio</span>
        </a>
        <a className="nav-cta site-booking-cta" href="/cita/">Pedir cita</a>

        <details className="site-mobile-nav">
          <summary>Menú</summary>
          <nav className="site-mobile-nav-panel" aria-label="Navegación móvil">
            <a href="/" aria-current={currentPage("/")}>Inicio</a>
            <details className="site-mobile-nav-section">
              <summary>Servicios <ChevronIcon /></summary>
              <div className="site-mobile-nav-items">
                {serviceGroups.map(group => <div key={group.label} className="service-nav-category"><strong>{group.label}</strong>{group.links.map(({href,label}) => <a key={href} href={href} aria-current={currentPage(href)}>{label}</a>)}</div>)}
              </div>
            </details>
            <details className="site-mobile-nav-section">
              <summary>Recursos <ChevronIcon /></summary>
              <div className="site-mobile-nav-items">
                <a href="/recursos/" aria-current={currentPage("/recursos/")}>Materiales y cuadernos</a>
                <a href="/articulos/" aria-current={currentPage("/articulos/")}>Artículos</a>
              </div>
            </details>
            <a href="/como-trabajo/" aria-current={currentPage("/como-trabajo/")}>Cómo trabajo</a>
            <a href="/sobre-mi/" aria-current={currentPage("/sobre-mi/")}>Sobre mí</a>
            <a href={caPath} lang="ca">Informació en català</a>
            <a className="site-mobile-patient" href="/mi-espacio/">Mi espacio · Acceso de pacientes</a>
            <a className="site-mobile-booking" href="/cita/">Pedir cita</a>
            <a className="site-mobile-whatsapp" href="https://wa.me/34604974857?text=Hola%2C%20quisiera%20consultar%20disponibilidad%20para%20una%20cita." target="_blank" rel="noopener noreferrer">Escribir por WhatsApp (externo)</a>
          </nav>
        </details>
      </div>
    </header>
  );
}

function CrisisNotice() {
  return (
    <aside className="site-crisis-note" aria-label="Información para situaciones de urgencia">
      <div className="site-crisis-note-inner">
        <p>
          Esta web y esta consulta no prestan atención de urgencias. Ante una emergencia, llama al{" "}
          <a href="tel:112">112</a>. Si existe riesgo o ideación suicida, puedes contactar con la línea{" "}
          <a href="tel:024">024</a>.
        </p>
      </div>
    </aside>
  );
}

function SiteFooter() {
  return (
    <footer className="editorial-footer site-global-footer">
      <div className="editorial-wrap site-footer-grid">
        <div className="site-footer-intro">
          <p className="editorial-footer-brand">Carolina Sánchez | Psicóloga</p>
          <p>Psicóloga General Sanitaria · Neuropsicóloga</p>
          <p>Col·legiada COPC núm. 24892</p><p>Registro sanitario: E08768201</p>
          <p>Consulta de Psicología Sanitaria y Neuropsicología</p>
          <p>Arenys de Mar · Atención presencial y online</p>
        </div>

        <nav className="site-footer-column" aria-label="Psicología">
          <p className="site-footer-heading">Psicología</p>
          <a href="/psicologia/">Psicología General Sanitaria</a>
          <a href="/ansiedad/">Ansiedad</a>
          <a href="/duelo/">Duelo y pérdidas</a>
          <a href="/depresion/">Estado de ánimo</a>
          <a href="/autoestima-y-autocritica/">Autoestima</a>
          <a href="/limites-y-relaciones-dificiles/">Relaciones y límites</a>
        </nav>

        <nav className="site-footer-column" aria-label="Neuropsicología">
          <p className="site-footer-heading">Neuropsicología</p>
          <a href="/neuropsicologia/">Neuropsicología</a>
          <a href="/problemas-de-memoria/">Memoria</a>
          <a href="/familiares-y-cuidadores-de-personas-con-demencia/">Familiares y cuidadores</a>
          <a href="/evaluacion-neuropsicologica/">Evaluación neuropsicológica</a>
          <a href="/orientacion-tdah-tea-adultos/">¿TDAH, TEA u otra causa?</a>
          <a href="/consultoria-neuropsicologica-juridica/">Consultoría neuropsicológica</a>
        </nav>

        <nav className="site-footer-column" aria-label="Consulta">
          <p className="site-footer-heading">Consulta</p>
          <a href="/sobre-mi/">Sobre mí</a>
          <a href="/como-trabajo/">Cómo trabajo</a>
          <a href="/primera-visita/">Guía de primera visita</a>
          <a href="/profesionales-y-centros/">Profesionales y centros</a>
          <a href="/ca/" lang="ca">Informació en català</a>
          <a href="/recursos/">Recursos y materiales</a>
          <a href="/articulos/">Artículos</a>
          <a href="/mi-espacio/">Mi espacio</a>
          <a href="/psicologa-arenys-de-mar/">Psicóloga en Arenys de Mar</a>
          <a href="/psicologa-maresme/">Psicóloga en el Maresme</a>
          <a href="/cita/">Pedir cita</a>
        </nav>
      </div>

      <div className="editorial-wrap site-footer-bottom">
        <span>© 2026 Carolina Sánchez Girona</span>
        <LegalLinks />
        <div className="site-footer-contact">
          <a href="mailto:contact@carolinasanchezgirona.com">contact@carolinasanchezgirona.com</a>
          <SocialLinks compact />
        </div>
      </div>
    </footer>
  );
}


const CHRISTMAS_CODE = "NAVIDAD2026";
const CHRISTMAS_EXPIRY = Date.parse("2026-12-31T23:59:59.999+01:00");
const CHRISTMAS_SEEN = "carolina-christmas-2026-seen";
let christmasShownInMemory = false;

function ChristmasPromotion() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [discount, setDiscount] = useState<number | null>(null);
  useEffect(() => {
    let cancelled = false;
    let timer: number | undefined;
    const controller = new AbortController();
    const eligible = () => {
      if (Date.now() > CHRISTMAS_EXPIRY || christmasShownInMemory) return false;
      try { return Date.now() - Number(localStorage.getItem(CHRISTMAS_SEEN) || 0) >= 86400000; }
      catch { return true; }
    };
    const check = async () => {
      if (cancelled || !eligible()) return;
      if (document.querySelector(".analytics-consent")) {
        timer = window.setTimeout(check, 1000);
        return;
      }
      try {
        const response = await fetch("https://grgyvdxkjdstdyumdfyg.supabase.co/rest/v1/rpc/quote_booking_promo", {
          method: "POST",
          headers: { apikey: "sb_publishable_b2MRfP0bPti87V2FXCzHGw_Y9vvcbii", "Content-Type": "application/json" },
          body: JSON.stringify({p_code: CHRISTMAS_CODE, p_service_code: "psicologia_general_sanitaria", p_patient_type: "new"}),
          signal: controller.signal, cache: "no-store"
        });
        if (!response.ok) return;
        const value = Number(await response.json());
        if (!cancelled && eligible() && Number.isFinite(value) && value > 0 && value < 60) {
          if (document.querySelector(".analytics-consent")) { timer = window.setTimeout(check, 1000); return; }
          setDiscount(value);
        }
      } catch { /* Do not show an unverified discount. */ }
    };
    if (eligible()) timer = window.setTimeout(check, 3000);
    return () => { cancelled = true; controller.abort(); if (timer !== undefined) window.clearTimeout(timer); };
  }, []);
  useEffect(() => {
    if (discount === null || !dialogRef.current || Date.now() > CHRISTMAS_EXPIRY) return;
    const dialog = dialogRef.current;
    if (!dialog.open) dialog.showModal();
    christmasShownInMemory = true;
    try { localStorage.setItem(CHRISTMAS_SEEN, String(Date.now())); } catch { /* No persistent storage available. */ }
    const timer = window.setInterval(() => { if (Date.now() > CHRISTMAS_EXPIRY && dialog.open) dialog.close(); }, 1000);
    return () => { window.clearInterval(timer); if (dialog.open) dialog.close(); };
  }, [discount]);
  if (discount === null) return null;
  const money = (value: number) => value.toLocaleString("es-ES", { style: "currency", currency: "EUR", maximumFractionDigits: 2 });
  return (
    <dialog ref={dialogRef} className="christmas-promotion" aria-labelledby="christmas-title" aria-describedby="christmas-description"
      onClick={event => { if (event.target === event.currentTarget) dialogRef.current?.close(); }}>
      <div className="christmas-inner">
        <button className="christmas-close" type="button" aria-label="Cerrar promoción" onClick={() => dialogRef.current?.close()}>×</button>
        <p className="christmas-kicker">ESPECIAL DICIEMBRE</p>
        <svg className="christmas-ornament" viewBox="0 0 220 50" width="220" height="50" aria-hidden="true">
          <g stroke="#92733b" strokeWidth="1.2" fill="none"><path d="M10 26 Q52 3 94 26 M126 26 Q168 3 210 26"/><path d="M22 18 l-4 -8 M34 14 l-2 -9 M48 12 l3 -9 M64 14 l5 -8 M78 18 l8 -7 M198 18 l4 -8 M186 14 l2 -9 M172 12 l-3 -9 M156 14 l-5 -8 M142 18 l-8 -7"/></g>
          <path d="M110 4 L114 18 L128 22 L114 26 L110 40 L106 26 L92 22 L106 18 Z" fill="#92733b"/>
          <circle cx="34" cy="24" r="3" fill="#31594b"/><circle cx="186" cy="24" r="3" fill="#31594b"/>
        </svg>
        <h2 id="christmas-title">Cuidarte también es un regalo</h2>
        <p id="christmas-description">Este diciembre, da el primer paso hacia tu bienestar emocional.</p>
        <p className="christmas-discount">{money(discount)} de descuento</p>
        <p className="christmas-service">En tu primera sesión de psicología</p>
        <div className="christmas-prices"><del>{money(60)}</del><strong>{money(60 - discount)}</strong></div>
        <p className="christmas-code">Introduce el código <strong>{CHRISTMAS_CODE}</strong> al reservar.</p>
        <a className="christmas-cta" href="/cita/">Reserva tu primera visita</a>
        <p className="christmas-terms">Reservas hasta el 31 de diciembre de 2026. Para nuevos pacientes. Un descuento por persona, sujeto a disponibilidad. No acumulable.</p>
        <button className="christmas-dismiss" type="button" onClick={() => dialogRef.current?.close()}>Ahora no</button>
      </div>
      <style>{`
        dialog.christmas-promotion { border:0; border-radius:22px; background:#faf7ef; color:#263d33; width:min(440px,calc(100% - 32px)); max-height:calc(100dvh - 32px); padding:0; margin:auto; overflow:auto; box-shadow:0 20px 70px #0004; text-align:center; }
        dialog.christmas-promotion::backdrop { background:#172a27a6; }
        .christmas-inner { position:relative; padding:24px clamp(20px,5vw,36px) 20px; }
        .christmas-promotion .christmas-close { position:absolute; right:12px; top:10px; min-width:44px; min-height:44px; border:0; background:transparent; color:#263d33; font-size:28px; cursor:pointer; padding:0; }
        .christmas-promotion .christmas-kicker { font:600 11px/1.5 var(--font-inter), sans-serif; letter-spacing:.18em; margin:4px 26px 8px; color:#6b562c; }
        .christmas-promotion .christmas-ornament { display:block; margin:0 auto 2px; max-width:75%; }
        .christmas-promotion h2 { font-family:var(--font-newsreader),Georgia,serif; font-size:clamp(28px,6vw,36px); line-height:1.04; margin:0 0 10px; color:#31594b; }
        .christmas-promotion p { font-family:var(--font-inter),sans-serif; font-size:14px; line-height:1.5; margin:8px 0; }
        .christmas-promotion .christmas-discount { font-weight:750; font-size:clamp(24px,6vw,32px); line-height:1.15; color:#31594b; margin:18px 0 4px; }
        .christmas-promotion .christmas-service { margin:0 0 10px; }
        .christmas-prices { display:flex; align-items:center; justify-content:center; gap:14px; margin:8px 0; }
        .christmas-prices del { font-size:20px; color:#696d65; }
        .christmas-prices strong { font-size:36px; line-height:1.2; color:#31594b; }
        .christmas-promotion .christmas-code { font-size:13px; margin:10px 0 14px; }
        .christmas-promotion .christmas-code strong { letter-spacing:.05em; }
        .christmas-promotion .christmas-cta { display:block; border-radius:9px; background:#31594b; color:#fff; font-weight:650; text-decoration:none; padding:13px 10px; line-height:1.4; }
        .christmas-promotion .christmas-cta:hover { background:#244437; }
        .christmas-promotion .christmas-terms { font-size:11px; color:#555d55; margin:12px 0 0; }
        .christmas-promotion .christmas-dismiss { border:0; background:transparent; color:#31594b; text-decoration:underline; padding:10px; cursor:pointer; }
        .christmas-promotion :focus-visible { outline:3px solid #92733b; outline-offset:3px; }
      `}</style>
    </dialog>
  );
}

export default function SiteShell({ children }: { children: ReactNode }) {
  const pathname = usePathname() || "/";
  const catalan = pathname === "/ca" || pathname.startsWith("/ca/");
  useEffect(()=>{
    document.documentElement.lang = catalan ? "ca" : "es";
    return ()=>{document.documentElement.lang="es";};
  },[catalan]);

  if (pathname === "/ca/cita" || pathname === "/ca/cita/") return <>{children}</>;

  if (catalan) {
    const links=[["Inici","/ca/"],["Psicologia","/ca/psicologia/"],["Neuropsicologia","/ca/neuropsicologia/"],["Avaluació","/ca/avaluacio-neuropsicologica/"],["Familiars","/ca/familiars-i-cuidadors/"],["Primera visita","/ca/primera-visita/"],["Tarifes","/ca/tarifes-avaluacions/"]];
    const current=pathname.endsWith("/")?pathname:pathname+"/";
    return <div lang="ca" className="editorial-site global-shell catalan-shell">
      <a className="skip-link" href="#contenido-principal">Ves al contingut principal</a>
      <header className="catalan-header"><a className="brand" href="/ca/"><strong>Carolina Sánchez</strong><span>Psicòloga · Neuropsicòloga</span></a><a href={esPaths[current]||"/"} lang="es">Castellano</a><a className="editorial-btn editorial-btn-primary" href="/ca/cita/">Demanar cita</a></header>
      <nav className="catalan-nav" aria-label="Navegació principal">{links.map(([label,href])=><a key={href} href={href} aria-current={current===href?"page":undefined}>{label}</a>)}</nav>
      <div id="contenido-principal" className="site-public-content" tabIndex={-1}>{children}</div>
      <footer className="editorial-footer site-global-footer"><div className="editorial-wrap"><p><strong>Carolina Sánchez Girona</strong> · Psicòloga General Sanitària i neuropsicòloga · COPC 24892 · Registre sanitari E08768201</p><p>Carrer Barcelona 8, local, Arenys de Mar · <a href="mailto:contact@carolinasanchezgirona.com">contact@carolinasanchezgirona.com</a></p><nav className="site-legal-links" aria-label="Informació legal"><a href="/ca/avis-legal/">Avís legal</a><a href="/ca/privacitat/">Privacitat</a><a href="/ca/galetes/">Galetes</a></nav></div></footer>
      <aside className="site-crisis-note" aria-label="Informació per a situacions d’urgència"><div className="site-crisis-note-inner"><p>Aquesta consulta no ofereix atenció urgent. En una emergència, truca al <a href="tel:112">112</a>. En cas de risc o ideació suïcida, pots contactar amb el <a href="tel:024">024</a>.</p></div></aside>
    </div>;
  }

  if (isAdministrativeRoute(pathname)) {
    return <>{children}</>;
  }

  if (!usesGlobalChrome(pathname)) {
    return (
      <div className="editorial-site public-page-shell">
        <a className="skip-link" href="#contenido-principal">Saltar al contenido principal</a>
        <div id="contenido-principal" tabIndex={-1}>{children}</div>
        <LegalLinks />
        <CrisisNotice />
      </div>
    );
  }

  return (
    <div className="editorial-site global-shell">
      <a className="skip-link" href="#contenido-principal">Saltar al contenido principal</a>
      <SiteHeader pathname={pathname} />
      <div id="contenido-principal" className="site-public-content" tabIndex={-1}>{children}</div>
      <SiteFooter />
      <CrisisNotice />
      <ChristmasPromotion />
    </div>
  );
}
