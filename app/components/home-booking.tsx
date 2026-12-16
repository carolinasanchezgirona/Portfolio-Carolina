"use client";

import {useState} from "react";

export default function HomeBooking({lang="es"}:{lang?:"es"|"ca"}) {
  const [service,setService]=useState<"psicologia"|"neuropsicologia">("psicologia");
  const ca=lang==="ca";
  const bookingPath=ca?"/ca/cita/":"/cita/";
  const destination=bookingPath+(service==="neuropsicologia"?"#neuropsicologia":"");
  return (
    <section className="home-booking-card" aria-labelledby="home-booking-heading" id="reserva">
      <h2 id="home-booking-heading">{ca?"Reserva la teva cita":"Reserva tu cita"}</h2>
      <p className="home-booking-intro">{ca?"Tria el tipus d’atenció i consulta els horaris disponibles.":"Elige el tipo de atención y consulta los horarios disponibles."}</p>
      <form action={destination} method="get" onSubmit={(event)=>{event.preventDefault();window.location.assign(destination);}}>
        <fieldset>
          <legend>{ca?"Tipus de consulta":"Tipo de consulta"}</legend>
          <label className="home-booking-choice"><input type="radio" name="home-service" checked={service==="psicologia"} onChange={()=>setService("psicologia")} /><span>{ca?"Psicologia":"Psicología"}</span><strong>60 €</strong></label>
          <label className="home-booking-choice"><input type="radio" name="home-service" checked={service==="neuropsicologia"} onChange={()=>setService("neuropsicologia")} /><span>{ca?"Neuropsicologia":"Neuropsicología"}</span><strong>75 €</strong></label>
        </fieldset>
        <p className="home-booking-details">{ca?"60 minuts · Presencial i en línia":"60 minutos · Presencial y online"}</p>
        <button className="editorial-btn editorial-btn-primary home-booking-submit" type="submit">{ca?"Veure horaris disponibles":"Ver horarios disponibles"} <span aria-hidden="true">→</span></button>
      </form>
      <p className="home-booking-note">{ca?"Sense pagament anticipat. No cal explicar el motiu de consulta.":"Sin pago anticipado. No necesitas explicar tu motivo de consulta."}</p>
      <noscript><p><a href={bookingPath+(ca?"":"")}>{ca?"Cites de psicologia":"Citas de psicología"}</a> · <a href={bookingPath+"#neuropsicologia"}>{ca?"Cites de neuropsicologia":"Citas de neuropsicología"}</a></p></noscript>
      <style>{`
        .home-booking-card{width:100%;min-width:0;align-self:center;background:#fff;border:1px solid #d6dcd8;border-radius:14px;padding:clamp(18px,2.1vw,28px);box-shadow:0 12px 30px #3047500b;color:#304750}
        .editorial-site .home-booking-card h2{font-family:var(--font-newsreader),Georgia,serif;font-size:clamp(1.65rem,2.4vw,2.1rem);line-height:1.13;font-weight:500;letter-spacing:-.02em;margin:0 0 8px;color:#304750}
        .home-booking-card .home-booking-intro{font-size:.89rem;line-height:1.5;margin:0 0 14px}
        .home-booking-card fieldset{border:0;padding:0;margin:0;display:grid;gap:8px;min-width:0}
        .home-booking-card legend{padding:0;margin:0 0 7px;font-size:.81rem;font-weight:650}
        .home-booking-choice{display:flex;align-items:center;gap:8px;min-height:48px;padding:10px 11px;border:1px solid #aebec1;border-radius:8px;cursor:pointer;font-size:.88rem;line-height:1.35}
        .home-booking-choice:has(input:checked){border-color:#405a65;background:#edf3f1;box-shadow:inset 0 0 0 1px #405a65}
        .home-booking-choice input{width:18px;height:18px;margin:0;flex-shrink:0;accent-color:#405a65}
        .home-booking-choice span{flex:1}
        .home-booking-choice strong{white-space:nowrap;font-weight:650}
        .home-booking-card .home-booking-details,.home-booking-card .home-booking-note{font-size:.78rem;line-height:1.45;color:#405a65;margin:10px 0}
        .home-booking-card .home-booking-note{margin:10px 0 0}
        .home-booking-card .home-booking-submit{width:100%;min-height:48px;display:flex;align-items:center;justify-content:center;gap:8px;border-radius:8px;cursor:pointer;font-family:inherit;font-size:.88rem;line-height:1.35;text-align:center;white-space:normal}
        .home-booking-card :is(button,input,a):focus-visible{outline:2px solid #304750;outline-offset:3px}
        .global-shell .site-public-content .home-editorial-hero.home-hero-with-booking{padding-block:clamp(24px,3vw,44px)}
        .global-shell .site-public-content .home-editorial-hero.home-hero-with-booking .editorial-hero-grid{grid-template-columns:minmax(0,1.15fr) minmax(0,.66fr) minmax(0,1fr);grid-template-areas:"copy photo booking";gap:clamp(16px,2.5vw,36px);width:min(1200px,calc(100% - 64px));align-items:center}
        .home-hero-with-booking .editorial-hero-copy{grid-area:copy}
        .home-hero-with-booking .editorial-photo{grid-area:photo}
        .home-hero-with-booking .home-booking-card{grid-area:booking}
        .global-shell .site-public-content .home-editorial-hero.home-hero-with-booking .home-emotional-heading{font-size:clamp(2rem,3.2vw,3.1rem);line-height:1.06}
        .global-shell .site-public-content .home-editorial-hero.home-hero-with-booking h1.home-professional-heading{margin-bottom:12px}
        .global-shell .site-public-content .home-editorial-hero.home-hero-with-booking .editorial-lead{margin:14px 0 12px;font-size:.98rem;line-height:1.55}
        .global-shell .site-public-content .home-editorial-hero.home-hero-with-booking .editorial-actions{margin-bottom:8px}
        @media(max-width:1000px){
          .global-shell .site-public-content .home-editorial-hero.home-hero-with-booking .editorial-hero-grid{grid-template-columns:minmax(0,1fr) minmax(0,1fr);grid-template-areas:"copy booking" "photo booking";max-width:760px;gap:18px;align-items:start}
          .global-shell .site-public-content .home-editorial-hero.home-hero-with-booking .editorial-photo{max-width:230px;justify-self:start}
        }
        @media(max-width:640px){
          .global-shell .site-public-content .home-editorial-hero.home-hero-with-booking .editorial-hero-grid{grid-template-columns:minmax(0,1fr);grid-template-areas:"copy" "booking" "photo";width:calc(100% - 36px);gap:16px}
          .global-shell .site-public-content .home-editorial-hero.home-hero-with-booking .home-emotional-heading{font-size:clamp(1.85rem,7.5vw,2.4rem)}
          .global-shell .site-public-content .home-editorial-hero.home-hero-with-booking .editorial-lead{font-size:.9rem;margin:10px 0;line-height:1.45}
          .global-shell .site-public-content .home-editorial-hero.home-hero-with-booking .editorial-photo{max-width:340px}
          .home-booking-card{padding:16px}
        }
      `}</style>
    </section>
  );
}
