"use client";

import {useState} from "react";
import NextAvailability from "./next-availability";

export default function HomeBooking({lang="es"}:{lang?:"es"|"ca"}) {
  const [service,setService]=useState<"psicologia"|"neuropsicologia">("psicologia");
  const ca=lang==="ca";
  const bookingPath=ca?"/ca/cita/":"/cita/";
  const destination=bookingPath+(service==="neuropsicologia"?"#neuropsicologia":"");
  return (
    <section className="home-booking-card" aria-labelledby="home-booking-heading" id="reserva">
      <h2 id="home-booking-heading">{ca?"Reserva la teva cita":"Reserva tu cita"}</h2>
      <form action={destination} method="get" onSubmit={(event)=>{event.preventDefault();window.location.assign(destination);}}>
        <fieldset>
          <legend className="home-booking-legend">{ca?"Tipus de consulta":"Tipo de consulta"}</legend>
          <label className="home-booking-choice"><input type="radio" name="home-service" checked={service==="psicologia"} onChange={()=>setService("psicologia")} /><span>{ca?"Psicologia":"Psicología"}</span><strong>60 €</strong></label>
          <label className="home-booking-choice"><input type="radio" name="home-service" checked={service==="neuropsicologia"} onChange={()=>setService("neuropsicologia")} /><span>{ca?"Neuropsicologia":"Neuropsicología"}</span><strong>75 €</strong></label>
        </fieldset>
        <p className="home-booking-details">{ca?"60 minuts · Presencial i en línia":"60 minutos · Presencial y online"}</p>
        {service==="neuropsicologia"&&<p className="home-booking-assessment-note">{ca?"75 € per la primera visita. Les avaluacions completes tenen un pressupost específic.":"75 € por la primera visita. Las evaluaciones completas tienen presupuesto específico."} <a href={ca?"/ca/tarifes-avaluacions/":"/tarifas-evaluaciones/"}>{ca?"Veure tarifes":"Ver tarifas"}</a>.</p>}
        <button className="editorial-btn editorial-btn-primary home-booking-submit" type="submit">{ca?"Veure horaris disponibles":"Ver horarios disponibles"} <span aria-hidden="true">→</span></button>
      </form>
      <NextAvailability lang={lang} />
      <p className="home-booking-note">{ca?"Sense pagament anticipat. No cal explicar el motiu de consulta.":"Sin pago anticipado. No necesitas explicar tu motivo de consulta."}</p>
      <noscript><p><a href={bookingPath}>{ca?"Cites de psicologia":"Citas de psicología"}</a> · <a href={bookingPath+"#neuropsicologia"}>{ca?"Cites de neuropsicologia":"Citas de neuropsicología"}</a></p></noscript>
      <style>{`
        /* Portada editorial: una sola superficie, retrato protagonista y reserva separada por una línea. */
        .global-shell .site-public-content .home-editorial-hero.home-hero-with-booking{background:#f8f6f1;padding-block:clamp(28px,4vw,60px)}
        .global-shell .site-public-content .home-editorial-hero.home-hero-with-booking .editorial-hero-grid{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,.94fr) minmax(0,1fr);grid-template-areas:"copy photo booking";gap:clamp(18px,2.4vw,38px);width:min(1360px,calc(100% - clamp(40px,6vw,88px)));max-width:none;align-items:center;margin-inline:auto}
        .home-hero-with-booking .editorial-hero-copy{grid-area:copy}
        .home-hero-with-booking .editorial-photo{grid-area:photo}
        .home-hero-with-booking .home-booking-card{grid-area:booking}
        .global-shell .site-public-content .home-editorial-hero.home-hero-with-booking h1.home-professional-heading{font-size:clamp(.77rem,1.15vw,.92rem);font-weight:550;line-height:1.55;letter-spacing:0;margin:0 0 clamp(14px,2vw,25px)}
        .global-shell .site-public-content .home-editorial-hero.home-hero-with-booking .home-emotional-heading{font-size:clamp(2rem,4.15vw,4.05rem);line-height:1.04;letter-spacing:-.043em;max-width:none;text-wrap:pretty;margin:0}
        .global-shell .site-public-content .home-editorial-hero.home-hero-with-booking .editorial-lead{font-size:clamp(.95rem,1.24vw,1.1rem);line-height:1.62;margin:clamp(18px,2.4vw,32px) 0}
        .global-shell .site-public-content .home-editorial-hero.home-hero-with-booking .editorial-actions{margin:0;align-items:flex-start}
        .home-hero-with-booking .editorial-actions .editorial-card-link{text-decoration:underline;text-underline-offset:5px;font-weight:550;display:inline-flex;align-items:center;min-height:44px}
        .global-shell .site-public-content .home-editorial-hero.home-hero-with-booking .editorial-photo{max-width:none;width:100%;margin:0;justify-self:stretch}
        .global-shell .site-public-content .home-editorial-hero.home-hero-with-booking .editorial-photo-image{display:block;width:100%;height:auto;aspect-ratio:2/3;object-fit:cover;object-position:center 30%;border-radius:clamp(16px,2.7vw,36px) clamp(16px,2.7vw,36px) 0 0;box-shadow:none;border:0}
        .home-booking-card{box-sizing:border-box;width:100%;min-width:0;align-self:stretch;display:flex;flex-direction:column;justify-content:center;background:transparent;border:0;border-left:1px solid #c9d0ce;border-radius:0;padding:clamp(12px,2vw,30px) 0 clamp(12px,2vw,30px) clamp(18px,2.4vw,38px);box-shadow:none;color:#304750}
        .global-shell .site-public-content .home-booking-card h2{font-family:var(--font-newsreader),Georgia,serif;font-size:clamp(1.7rem,2.65vw,2.65rem);line-height:1.12;font-weight:500;letter-spacing:-.025em;margin:0 0 clamp(18px,2.4vw,30px);color:#304750}
        .home-booking-card fieldset{border:0;padding:0;margin:0;display:grid;gap:10px;min-width:0}
        .home-booking-legend{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}
        .home-booking-choice{display:flex;align-items:center;gap:9px;min-height:52px;padding:12px;border:1px solid #aebec1;border-radius:9px;cursor:pointer;font-family:var(--font-inter),system-ui,sans-serif;font-size:clamp(.88rem,1.2vw,1rem);line-height:1.35}
        .home-booking-choice:has(input:checked){border-color:#405a65;background:#e8efee}
        .home-booking-choice input{width:18px;height:18px;margin:0;flex-shrink:0;accent-color:#405a65}
        .home-booking-choice span{flex:1;min-width:0;overflow-wrap:anywhere}
        .home-booking-choice strong{white-space:nowrap;font-weight:650}
        .home-booking-card .home-booking-details,.home-booking-card .home-booking-note{font-size:.84rem;line-height:1.55;color:#405a65;margin:16px 0}
        .home-booking-card .home-booking-note{margin:12px 0 0}
        .home-booking-card .home-booking-assessment-note{font-size:.82rem;line-height:1.55;margin:-6px 0 14px;color:#405a65}
        .home-booking-assessment-note a{text-decoration:underline;text-underline-offset:3px;font-weight:600}
        .home-booking-card .home-booking-submit{width:100%;min-height:50px;display:flex;align-items:center;justify-content:center;gap:8px;border-radius:9px;cursor:pointer;font-family:var(--font-inter),system-ui,sans-serif;font-size:.94rem;line-height:1.35;text-align:center;white-space:normal}
        .home-booking-card :is(button,input,a):focus-visible{outline:2px solid #304750;outline-offset:3px}
        .global-shell .site-public-content .home-editorial-hero.home-hero-with-booking .home-next-availability{font-size:.77rem;line-height:1.5;margin:12px 0 0;color:#405a65}
        .home-booking-card .home-next-availability:empty{display:none}
        @media(min-width:961px){
          .global-shell:has(.home-hero-with-booking) > .site-global-header{padding-block:10px}
          .global-shell:has(.home-hero-with-booking) > .site-global-header .site-brand-monogram{width:46px;height:46px;flex-basis:46px}
        }
        @media(max-width:960px){
          .global-shell .site-public-content .home-editorial-hero.home-hero-with-booking .editorial-hero-grid{grid-template-columns:minmax(0,1.12fr) minmax(0,1fr);grid-template-areas:"copy booking" "photo booking";max-width:780px;gap:24px;align-items:start}
          .global-shell .site-public-content .home-editorial-hero.home-hero-with-booking .home-emotional-heading{font-size:clamp(2.2rem,5.1vw,3.3rem)}
          .global-shell .site-public-content .home-editorial-hero.home-hero-with-booking .editorial-photo{max-width:300px;justify-self:start}
          .global-shell .site-public-content .home-editorial-hero.home-hero-with-booking .editorial-photo-image{aspect-ratio:4/5}
          .home-booking-card{align-self:start;padding-top:8px}
        }
        @media(max-width:640px){
          .global-shell .site-public-content .home-editorial-hero.home-hero-with-booking .editorial-hero-grid{grid-template-columns:minmax(0,1fr);grid-template-areas:"copy" "booking" "photo";width:calc(100% - 40px);gap:22px}
          .global-shell .site-public-content .home-editorial-hero.home-hero-with-booking .home-emotional-heading{font-size:clamp(2.15rem,9vw,3.15rem)}
          .global-shell .site-public-content .home-editorial-hero.home-hero-with-booking .editorial-lead{margin:15px 0 10px}
          .global-shell .site-public-content .home-editorial-hero.home-hero-with-booking .editorial-photo{max-width:360px;justify-self:center}
          .home-booking-card{border-left:0;border-top:1px solid #c9d0ce;padding:22px 0 0}
          .home-booking-card .home-booking-choice{min-height:48px}
        }
`}</style>
    </section>
  );
}
