"use client";

import { useState } from "react";
import { entries } from "./entries";
import styles from "./directory.module.css";

export default function Directory({ ca }: { ca: boolean }) {
  const [condition, setCondition] = useState("");
  const [area, setArea] = useState("");
  const lang = ca ? 1 : 0;
  const groups = ca
    ? ["Ajuts i prestacions", "Serveis assistencials", "Drets i tràmits", "Associacions i xarxes de suport"]
    : ["Ayudas y prestaciones", "Servicios asistenciales", "Derechos y trámites", "Asociaciones y redes de apoyo"];
  const areas = ["Maresme", ca ? "Província de Barcelona" : "Provincia de Barcelona", ca ? "Catalunya" : "Cataluña", ca ? "Espanya" : "España"];
  const options = {
    m: ca ? "Deteriorament cognitiu i demències" : "Deterioro cognitivo y demencias",
    s: ca ? "Salut mental" : "Salud mental",
    d: "TDAH", t: ca ? "Autisme (TEA)" : "Autismo (TEA)",
    l: ca ? "Dislèxia" : "Dislexia",
    a: ca ? "Altes capacitats" : "Altas capacidades",
    c: ca ? "Familiars i persones cuidadores" : "Familiares y cuidadores",
  };
  const results = entries.filter(item =>
    (!condition || item.tags === "*" || item.tags.includes(condition)) &&
    (!area || item.area >= Number(area))
  ).sort((a,b) => a.area - b.area);
  const blocks = groups.map((title,i) => ({
    title, id: ["ajuts","serveis","drets","xarxes"][i],
    items: results.filter(item => item.group === i),
  })).filter(block => block.items.length);
  return <main lang={ca ? "ca" : "es"} className={styles.guide}>
    <h1>{ca ? "Orientació sociosanitària" : "Orientación sociosanitaria"}</h1>
    <p className={styles.lead}>{ca
      ? "Quins ajuts puc demanar? On puc trobar suport per cuidar un familiar? Consulta els serveis del Maresme, de la província de Barcelona, de Catalunya i d’Espanya."
      : "¿Qué ayudas puedo solicitar? ¿Dónde encuentro apoyo para cuidar a un familiar? Consulta los servicios del Maresme, la provincia de Barcelona, Cataluña y España."}</p>
    <div className={styles.filters}>
      <label>{ca ? "Condició o necessitat" : "Condición o necesidad"}
        <select value={condition} onChange={e => setCondition(e.target.value)}>
          <option value="">{ca ? "Totes" : "Todas"}</option>
          {Object.entries(options).map(([key,label]) => <option key={key} value={key}>{label}</option>)}
        </select>
      </label>
      <label>{ca ? "Territori" : "Territorio"}
        <select value={area} onChange={e => setArea(e.target.value)}>
          <option value="">{ca ? "Tots" : "Todos"}</option>
          {areas.map((name,i) => <option key={name} value={i}>{name}</option>)}
        </select>
      </label>
      <button type="button" onClick={() => {setArea(""); setCondition("");}}>{ca ? "Neteja els filtres" : "Quitar filtros"}</button>
    </div>
    <p>{ca ? "Cada territori inclou també els serveis d’àmbit més ampli. El filtre orienta la cerca. Confirma els requisits, els terminis i la disponibilitat amb cada organisme." : "Cada territorio incluye también los servicios de ámbito más amplio. El filtro orienta la búsqueda. Confirma requisitos, plazos y disponibilidad con cada organismo."}</p>
    <p role="status">{results.length} {ca ? "fitxes" : "fichas"}</p>
    <nav aria-label={ca ? "Apartats de la guia" : "Apartados de la guía"}>
      {blocks.map(b => <a key={b.id} href={"#"+b.id}>{b.title}</a>)}
    </nav>
    {blocks.map(b => <section key={b.id} aria-labelledby={b.id}>
      <h2 id={b.id} tabIndex={-1}>{b.title}</h2>
      <div className={styles.grid}>{b.items.map(item => <article key={item.url}>
        <small>{areas[item.area]} · {item.org}</small>
        <h3>{item.title[lang]}</h3>
        <p>{item.body[lang]}</p>
        {item.phone && <a href={"tel:+34"+item.phone.replaceAll(" ","")}>{item.phone}</a>}
        <a href={item.url} referrerPolicy="no-referrer">{ca ? "Consulta " : "Consultar "}{item.org} ↗</a>
        <small>{ca ? "Revisió" : "Revisión"} · <time dateTime={item.reviewed}>{item.reviewed.split("-").reverse().join("/")}</time></small>
      </article>)}</div>
    </section>)}
  </main>;
}
