"use client";
export default function CookiePreferences({locale="es"}:{locale?:"es"|"ca"}={}) {
  return <button type="button" className="editorial-btn editorial-btn-primary" onClick={() => window.dispatchEvent(new Event("carolina:cookie-preferences"))}>{locale==="ca"?"Canviar les meves preferències de galetes":"Cambiar mis preferencias de cookies"}</button>;
}
