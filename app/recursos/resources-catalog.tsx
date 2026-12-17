"use client";

import { useEffect, useState } from "react";
import Image from "next/image";

const SUPABASE_URL = "https://grgyvdxkjdstdyumdfyg.supabase.co";
const KEY = "sb_publishable_b2MRfP0bPti87V2FXCzHGw_Y9vvcbii";
type Resource = {
  id: string;
  title: string;
  slug: string;
  subtitle: string | null;
  description: string | null;
  category: "psicologia" | "neuropsicologia" | "profesionales";
  audience: "general" | "pacientes" | "familias" | "profesionales";
  format_label: string;
  price_cents: number;
  featured: boolean;
  cover_url: string | null;
  cover_alt: string | null;
  href?: string;
  actionLabel?: string;
  kind?: string;
};

const staticResources: Resource[] = [
  {
    id: "local-navidades", title: "Navidades con sentido", slug: "navidades-con-sentido",
    subtitle: "Actividades terapéuticas navideñas para personas con demencia.",
    description: "Guía ilustrada con reminiscencia, estimulación sensorial y actividades adaptadas a distintos niveles de deterioro cognitivo.",
    category: "neuropsicologia", audience: "profesionales", format_label: "Guía PDF · 70 páginas",
    price_cents: 0, featured: true, cover_url: "/recursos-navidades-con-sentido-portada.svg", cover_alt: "Portada de Navidades con sentido",
    href: "https://drive.google.com/file/d/1EeZBdzSEQt7LreQ0W8jmUXFV2zwik5GB/view?usp=drivesdk", actionLabel: "Descargar gratis (PDF)", kind: "guias",
  },
  {
    id: "local-muestra-cognitiva", title: "Atención y planificación", slug: "muestra-estimulacion-cognitiva",
    subtitle: "Dos ejercicios de estimulación cognitiva para imprimir.",
    description: "Muestra de actividades para adultos, con soluciones y criterios de corrección.",
    category: "neuropsicologia", audience: "general", format_label: "Fichas imprimibles",
    price_cents: 0, featured: false, cover_url: "/recursos-coleccion-cognitiva.svg", cover_alt: "Colección de estimulación cognitiva",
    href: "/recursos/cuadernos-estimulacion-cognitiva/muestra/", actionLabel: "Ver muestra gratuita", kind: "fichas",
  },
];

const formats = [
  { id: "cuadernos", label: "Cuadernos terapéuticos", copy: "Procesos de trabajo personal.", image: "/recursos/fotografias/cuadernos.webp" },
  { id: "guias", label: "Guías prácticas", copy: "Comprender y afrontar dificultades.", image: "/recursos/fotografias/guias.webp" },
  { id: "fichas", label: "Fichas y ejercicios", copy: "Actividades breves para imprimir.", image: "/recursos/fotografias/fichas.webp" },
  { id: "audios", label: "Audios terapéuticos", copy: "Prácticas guiadas.", image: "/recursos/fotografias/audios.webp" },
  { id: "interactivos", label: "Actividades interactivas", copy: "Ejercicios cognitivos y emocionales.", image: "/recursos/fotografias/interactivos.webp" },
  { id: "cursos", label: "Minicursos", copy: "Aprendizaje a tu ritmo.", image: "/recursos/fotografias/cursos.webp" },
  { id: "otros", label: "Otros materiales", copy: "Recursos descargables.", image: "/recursos/fotografias/profesionales.webp" },
];

const normalize = (value: string) => value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("es");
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

export default function ResourcesCatalog() {
  const [resources, setResources] = useState<Resource[] | null>(null);
  const [buyingId, setBuyingId] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [audience, setAudience] = useState("all");
  const [price, setPrice] = useState("all");
  const [format, setFormat] = useState("all");

  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("acceso") === "gratis") setPrice("free");
    const select = "id,title,slug,subtitle,description,category,audience,format_label,price_cents,featured,cover_url,cover_alt";
    fetch(
      `${SUPABASE_URL}/rest/v1/digital_resources?select=${encodeURIComponent(select)}&status=eq.published&order=featured.desc,created_at.desc`,
      { headers: { apikey: KEY }, cache: "no-store" },
    )
      .then(async (response) => {
        if (!response.ok) throw new Error("No se han podido cargar los recursos.");
        return response.json();
      })
      .then((rows) => setResources(Array.isArray(rows) ? rows : []))
      .catch(() => {
        setResources([]);
        setMessage("Los recursos no se han podido cargar en este momento.");
      });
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

  const published = resources ?? [];
  const allResources = [
    ...published,
    ...staticResources.filter(item => !published.some(resource => resource.slug === item.slug || normalize(resource.title) === normalize(item.title))),
  ];
  const availableFormats = formats.filter(item => allResources.some(resource => resourceFormat(resource) === item.id));
  const audienceOptions = [
    { id: "pacientes", label: "Uso personal" },
    { id: "familias", label: "Familiares y cuidadores" },
    { id: "profesionales", label: "Profesionales y centros" },
  ];
  const matchesAudience = (resource: Resource, selected: string) =>
    selected === "all" || resource.audience === selected ||
    (selected === "pacientes" && resource.audience === "general") ||
    (selected === "profesionales" && resource.category === "profesionales");
  const tiles = [
    ...availableFormats.map(item => ({ ...item, type: "format" as const })),
    ...[
      { id: "familias", label: "Familiares y cuidadores", copy: "Orientación y acompañamiento.", image: "/recursos/fotografias/familias.webp" },
      { id: "profesionales", label: "Profesionales y centros", copy: "Material para la práctica clínica.", image: "/recursos/fotografias/profesionales.webp" },
    ].filter(item => allResources.some(resource => matchesAudience(resource, item.id))).map(item => ({...item, type: "audience" as const})),
  ];
  const terms = normalize(query).trim().split(/\s+/).filter(Boolean);
  const visible = allResources.filter(resource =>
    (category === "all" || resource.category === category) &&
    matchesAudience(resource, audience) &&
    (format === "all" || resourceFormat(resource) === format) &&
    (price === "all" || (price === "free" ? resource.price_cents === 0 : resource.price_cents > 0)) &&
    terms.every(term => normalize([resource.title,resource.subtitle,resource.description,resource.format_label].filter(Boolean).join(" ")).includes(term))
  );
  function resetFilters() {
    setQuery(""); setCategory("all"); setAudience("all"); setPrice("all"); setFormat("all");
  }
  return (
    <>
      <div className="library-tiles" aria-label="Explorar la biblioteca por colección">
        {tiles.map(tile => {
          const selected = tile.type === "format" ? format === tile.id : audience === tile.id;
          return (
            <button type="button" className="library-tile" key={tile.type + tile.id} aria-pressed={selected}
              onClick={() => {
                resetFilters();
                if (!selected) {
                  if (tile.type === "format") setFormat(tile.id);
                  else setAudience(tile.id);
                }
                document.getElementById("catalogo")?.scrollIntoView({ block: "start" });
              }}>
              <img src={tile.image} alt="" width={400} height={225} loading="lazy" decoding="async" />
              <span className="library-tile-body"><strong>{tile.label}</strong><span>{tile.copy}</span><span className="library-tile-action">{selected ? "Ver todos" : "Explorar"} <span aria-hidden="true">→</span></span></span>
            </button>
          );
        })}
      </div>
      <div className="library-catalog-heading" id="catalogo"><h2>Todos los recursos</h2><p>Encuentra el material que necesitas.</p></div>
      <div className="resource-filter-panel library-filters" aria-label="Filtros de materiales">
        <label className="library-search">Buscar por tema<input type="search" value={query} onChange={event=>setQuery(event.target.value)} placeholder="Ej. memoria, ansiedad" autoComplete="off" maxLength={100}/></label>
        <label>Área<select value={category} onChange={event=>setCategory(event.target.value)}><option value="all">Todas</option><option value="psicologia">Psicología</option><option value="neuropsicologia">Neuropsicología</option><option value="profesionales">Profesionales</option></select></label>
        <label>Destinatario<select value={audience} onChange={event=>setAudience(event.target.value)}><option value="all">Todos</option>{audienceOptions.map(option => <option key={option.id} value={option.id}>{option.label}</option>)}</select></label>
        <label>Formato<select value={format} onChange={event=>setFormat(event.target.value)}><option value="all">Todos</option>{availableFormats.map(item => <option key={item.id} value={item.id}>{item.label}</option>)}</select></label>
        <label>Acceso<select value={price} onChange={event=>setPrice(event.target.value)}><option value="all">Todos</option><option value="free">Gratuitos</option><option value="paid">De pago</option></select></label>
        <button type="button" onClick={resetFilters}>Limpiar filtros</button>
      </div>
      <p className="library-results" role="status" aria-live="polite">{visible.length === 1 ? "1 material encontrado" : visible.length + " materiales encontrados"}{resources === null ? " · Cargando más materiales…" : ""}.</p>
      {!visible.length && <p>No hay materiales que coincidan. Prueba otros filtros.</p>}
      {message ? <p className="resources-catalog-message" role="status">{message}</p> : null}
      <div className="resources-grid">
        {visible.map((resource) => (
          <article key={resource.id} className="resource-card">
            {resource.cover_url ? (
              <div className="resource-card-cover">
                <Image
                  src={resource.cover_url}
                  alt={resource.cover_alt || resource.title}
                  width={560}
                  height={700}
                  sizes="(max-width: 500px) 100vw, (max-width: 700px) 50vw, (max-width: 960px) 33vw, 25vw"
                  unoptimized
                />
              </div>
            ) : (
              <div className="resource-card-accent" />
            )}
            <p className="resource-card-eyebrow">
              {resource.category === "neuropsicologia"
                ? "Neuropsicología"
                : resource.category === "profesionales"
                  ? "Profesionales"
                  : "Psicología"}
            </p>
            <h3>{resource.title}</h3>
            {(resource.subtitle || resource.description) && (
              <>
                <p className="resource-card-preview">{resource.subtitle || resource.description}</p>
                <details className="resource-card-details">
                  <summary>Ver descripción completa</summary>
                  {resource.subtitle && <p className="resource-card-detail-subtitle">{resource.subtitle}</p>}
                  {resource.description && <p className="resource-card-detail-copy">{resource.description}</p>}
                </details>
              </>
            )}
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
    </>
  );
}
