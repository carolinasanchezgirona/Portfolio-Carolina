"use client";

import { useEffect, useState } from "react";
import { fetchPublishedResources, mergeResources, normalize, resourceThemes, themes, type Resource } from "./resource-data";

const formats = [
  { id: "cuadernos", label: "Cuadernos terapéuticos", copy: "Procesos de trabajo personal.", image: "/recursos/fotografias/cuadernos.webp" },
  { id: "guias", label: "Guías prácticas", copy: "Comprender y afrontar dificultades.", image: "/recursos/fotografias/guias.webp" },
  { id: "fichas", label: "Fichas y ejercicios", copy: "Actividades breves para imprimir.", image: "/recursos/fotografias/fichas.webp" },
  { id: "audios", label: "Audios terapéuticos", copy: "Prácticas guiadas.", image: "/recursos/fotografias/audios.webp" },
  { id: "interactivos", label: "Actividades interactivas", copy: "Ejercicios cognitivos y emocionales.", image: "/recursos/fotografias/interactivos.webp" },
  { id: "cursos", label: "Minicursos", copy: "Aprendizaje a tu ritmo.", image: "/recursos/fotografias/cursos.webp" },
  { id: "otros", label: "Otros materiales", copy: "Recursos descargables.", image: "/recursos/fotografias/profesionales.webp" },
];

function resourceFormat(resource: Resource) {
  if (resource.kind) return resource.kind;
  // El formato declarado tiene prioridad; el título sirve de apoyo en registros antiguos.
  for (const value of [resource.format_label, resource.title, resource.subtitle, resource.description?.split(".")[0]]) {
    const text = normalize(value || "");
    if (/\b(audio|audios|mp3|wav|podcast)\b/.test(text)) return "audios";
    if (/interactiv|juego digital/.test(text)) return "interactivos";
    if (/curso|video|taller grabado/.test(text)) return "cursos";
    if (/cuaderno|workbook|programa descargable/.test(text)) return "cuadernos";
    if (/guia|manual/.test(text)) return "guias";
    if (/ficha|ejercicio|registro|actividad|actividades|plantilla|\bjuegos?\b|aventura/.test(text)) return "fichas";
  }
  return "otros";
}

function euro(cents: number) {
  return new Intl.NumberFormat("es-ES", { style: "currency", currency: "EUR" }).format(cents / 100);
}

const audienceOptions = [
  { id: "pacientes", label: "Uso personal" },
  { id: "familias", label: "Familiares y cuidadores" },
  { id: "profesionales", label: "Profesionales y centros" },
];
const matchesAudience = (resource: Resource, selected: string) =>
  selected === "all" || resource.audience === selected ||
  (selected === "pacientes" && resource.audience === "general") ||
  (selected === "profesionales" && resourceThemes(resource).includes("profesionales"));

function Cover({ resource }: { resource: Resource }) {
  const [failed, setFailed] = useState(false);
  return (
    <span className="resource-card-cover">
      {resource.cover_url && !failed ? (
        <img src={resource.cover_url} alt={resource.cover_alt || "Portada de " + resource.title}
          width={560} height={700} loading="lazy" decoding="async" onError={() => setFailed(true)} />
      ) : <span className="library-cover-fallback"><strong>{resource.title}</strong><span>Portada no disponible</span></span>}
    </span>
  );
}

export default function ResourcesCatalog({ initialResources }: { initialResources: Resource[] }) {
  const [resources, setResources] = useState(initialResources);
  const [loading, setLoading] = useState(true);
  const [buyingId, setBuyingId] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [query, setQuery] = useState("");
  const [theme, setTheme] = useState("all");
  const [audience, setAudience] = useState("all");
  const [price, setPrice] = useState("all");
  const [format, setFormat] = useState("all");
  const [order, setOrder] = useState("featured");
  const [selectedResource, setSelectedResource] = useState<string | null>(null);
  const [minimiFailed, setMinimiFailed] = useState(false);

  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("acceso") === "gratis" || window.location.hash === "#recursos-gratuitos") {
      setPrice("free");
    }
    let active = true;
    fetchPublishedResources("no-store")
      .then(rows => { if (active) setResources(rows); })
      .catch(() => { if (active) setMessage("No se ha podido actualizar el catálogo. Se muestra la última versión disponible."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);
  async function startCheckout(resource: Resource) {
    setBuyingId(resource.id);
    setMessage("");
    try {
      const response = await fetch("/api/resources/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resourceId: resource.id }),
      });
      const body = await response.json().catch(() => ({}));
      if (!response.ok || !body?.url) throw new Error(body?.error || "No se ha podido iniciar el pago.");
      window.location.href = body.url;
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "No se ha podido iniciar el pago.");
      setBuyingId(null);
    }
  }

  const allResources = mergeResources(resources).sort((a,b) => Number(b.featured) - Number(a.featured));
  const availableFormats = formats.filter(item => allResources.some(resource => resourceFormat(resource) === item.id));
  const recent = [...allResources].filter(resource => resource.created_at).sort((a,b) => (b.created_at || "").localeCompare(a.created_at || ""));
  const latest = (recent.length ? recent : allResources).slice(0, 3);
  const minimiCover = allResources.find(resource => resourceThemes(resource).includes("minimi"))?.cover_url;
  const terms = normalize(query).trim().split(/\s+/).filter(Boolean);
  const visible = allResources.filter(resource =>
    (theme === "all" || resourceThemes(resource).some(item => item === theme)) &&
    matchesAudience(resource, audience) &&
    (format === "all" || resourceFormat(resource) === format) &&
    (price === "all" || (price === "free" ? resource.price_cents === 0 : resource.price_cents > 0)) &&
    (!selectedResource || resource.id === selectedResource) &&
    terms.every(term => normalize([resource.title,resource.subtitle,resource.description,resource.format_label,...themes.filter(item=>resourceThemes(resource).includes(item.id)).map(item=>item.label)].filter(Boolean).join(" ")).includes(term))
  );
  if (order === "recent") visible.sort((a,b) => (b.created_at || "").localeCompare(a.created_at || ""));
  function resetFilters() {
    setQuery(""); setTheme("all"); setAudience("all"); setPrice("all"); setFormat("all"); setOrder("featured"); setSelectedResource(null);
  }
  function showCatalog() {
    document.getElementById("catalogo")?.scrollIntoView({ block: "start" });
  }
  function quickFilter(kind: "all" | "free" | "recent") {
    resetFilters();
    if (kind === "free") setPrice("free");
    if (kind === "recent") setOrder("recent");
    showCatalog();
  }
  return (
    <>
      <div className="library-tiles" aria-label="Explorar la biblioteca por temática">
        {themes.map(tile => {
          const selected = theme === tile.id;
          const cover = tile.id === "minimi" ? (minimiFailed ? undefined : minimiCover) : tile.image;
          return (
            <button type="button" className={"library-tile library-tile-" + tile.id} key={tile.id} aria-pressed={selected}
              onClick={() => { resetFilters(); if (!selected) setTheme(tile.id); showCatalog(); }}>
              {cover ? <img src={cover} alt="" width={400} height={225} loading="lazy" decoding="async" onError={tile.id === "minimi" ? ()=>setMinimiFailed(true) : undefined} /> : <div className="library-minimi-placeholder" aria-hidden="true">Minimi</div>}
              <span className="library-tile-body"><strong>{tile.label}</strong><span>{tile.copy}</span><span className="library-tile-action">{selected ? "Ver todos" : "Explorar"} <span aria-hidden="true">→</span></span></span>
            </button>
          );
        })}
      </div>
      <section className="library-latest" aria-labelledby="library-latest-title">
        <div className="library-latest-heading"><h2 id="library-latest-title">Últimas incorporaciones</h2><button type="button" onClick={()=>quickFilter("recent")}>Ver novedades →</button></div>
        <div className="library-latest-grid">
          {latest.map(resource => (
            <button type="button" className="library-latest-item" key={resource.id} onClick={()=>{ resetFilters(); setSelectedResource(resource.id); showCatalog(); }}>
              <Cover key={resource.cover_url || resource.id} resource={resource}/>
              <span><strong>{resource.title}</strong><small>{resource.price_cents === 0 ? "Gratuito" : euro(resource.price_cents)}</small><span className="library-tile-action">Ver recurso →</span></span>
            </button>
          ))}
        </div>
      </section>
      <div className="library-catalog-heading" id="catalogo"><h2>Todos los recursos</h2><div className="library-quick-filters" aria-label="Accesos rápidos">
        <button type="button" aria-pressed={theme==="all" && price==="all" && order==="featured" && audience==="all" && format==="all" && !query && !selectedResource} onClick={()=>quickFilter("all")}>Todos</button>
        <button type="button" id="recursos-gratuitos" aria-pressed={price==="free"} onClick={()=>quickFilter("free")}>Gratuitos</button>
        <button type="button" aria-pressed={order==="recent"} onClick={()=>quickFilter("recent")}>Novedades</button>
      </div></div>
      <div className="resource-filter-panel library-filters" aria-label="Filtros de materiales">
        <label className="library-search">Buscar por tema<input type="search" value={query} onChange={event=>{setQuery(event.target.value); setSelectedResource(null);}} placeholder="Ej. memoria, ansiedad" autoComplete="off" maxLength={100}/></label>
        <label>Temática<select value={theme} onChange={event=>{setTheme(event.target.value);setSelectedResource(null);}}><option value="all">Todas</option>{themes.map(item=><option key={item.id} value={item.id}>{item.label}</option>)}</select></label>
        <label>Destinatario<select value={audience} onChange={event=>{setAudience(event.target.value);setSelectedResource(null);}}><option value="all">Todos</option>{audienceOptions.map(option => <option key={option.id} value={option.id}>{option.label}</option>)}</select></label>
        <label>Formato<select value={format} onChange={event=>{setFormat(event.target.value);setSelectedResource(null);}}><option value="all">Todos</option>{availableFormats.map(item => <option key={item.id} value={item.id}>{item.label}</option>)}</select></label>
        <label>Acceso<select value={price} onChange={event=>{setPrice(event.target.value);setSelectedResource(null);}}><option value="all">Todos</option><option value="free">Gratuitos</option><option value="paid">De pago</option></select></label>
        <button type="button" onClick={resetFilters}>Limpiar filtros</button>
      </div>
      <p className="library-results" role="status" aria-live="polite">{visible.length === 1 ? "1 material encontrado" : visible.length + " materiales encontrados"}{loading ? " · Actualizando catálogo…" : ""}.</p>
      {!visible.length && <p>No hay materiales que coincidan. Prueba otros filtros.</p>}
      {message ? <p className="resources-catalog-message" role="status">{message}</p> : null}
      <div className="resources-grid">
        {visible.map(resource => (
          <article key={resource.id} className="resource-card">
            <Cover key={resource.cover_url || resource.id} resource={resource}/>
            <p className="resource-card-eyebrow">{themes.find(item=>item.id===resourceThemes(resource)[0])?.label}</p>
            <h3>{resource.title}</h3>
            {(resource.subtitle || resource.description) ? <p className="resource-card-preview">{resource.subtitle || resource.description?.split(". ")[0]}</p> : null}
            {resource.description ? <details className="library-resource-details resource-card-details"><summary>Ver descripción completa</summary>{resource.subtitle && <p className="resource-card-detail-subtitle">{resource.subtitle}</p>}<p className="resource-card-detail-copy">{resource.description}</p>
              <p><strong>Destinatario:</strong> {audienceOptions.find(item=>item.id===resource.audience)?.label || "Uso personal / general"}</p>
              {resource.slug === "mi-cuerpo-mis-criterios" && <a href="/recursos/mi-cuerpo-mis-criterios/">Más información del cuaderno</a>}
              {resource.slug === "muestra-estimulacion-cognitiva" && <a href="/recursos/cuadernos-estimulacion-cognitiva/">Conocer la colección</a>}
              <p><a href={resource.category === "neuropsicologia" ? "/neuropsicologia/" : resource.category === "profesionales" ? "/profesionales-y-centros/" : "/psicologia/"}>Consultar servicio relacionado</a></p>
            </details> : null}
            <div className="resource-card-meta">
              <span>{resource.format_label}</span>
              <strong>{resource.price_cents === 0 ? "Gratuito" : euro(resource.price_cents)}</strong>
            </div>
            {resource.href ? (
              <a className="editorial-btn editorial-btn-primary resource-buy-button" href={resource.href} {...(resource.href.startsWith("https://") ? { target: "_blank", rel: "noopener noreferrer" } : {})}>{resource.actionLabel || "Ver recurso"}</a>
            ) : resource.price_cents === 0 ? (
              <a className="editorial-btn editorial-btn-primary resource-buy-button" href={`/api/resources/free-download?slug=${encodeURIComponent(resource.slug)}`}>Descargar gratis</a>
            ) : <button
              className="editorial-btn editorial-btn-primary resource-buy-button"
              type="button"
              onClick={() => startCheckout(resource)}
              disabled={buyingId === resource.id}
            >
              {buyingId === resource.id ? "Preparando pago…" : "Comprar y descargar"}
            </button>}
          </article>
        ))}
      </div>
      {(theme === "all" || theme === "cognicion") && !selectedResource && !query && price !== "paid" && (
        <aside className="library-collection">
          <img src="/recursos-coleccion-cognitiva.svg" width="100" height="128" alt="" loading="lazy" />
          <div><h3>Cuadernos de estimulación cognitiva para adultos</h3><p>Colección en preparación. Ya está disponible una muestra gratuita con soluciones.</p></div>
          <a className="editorial-btn editorial-btn-secondary" href="/recursos/cuadernos-estimulacion-cognitiva/">Conocer la colección</a>
        </aside>
      )}
    </>
  );
}
