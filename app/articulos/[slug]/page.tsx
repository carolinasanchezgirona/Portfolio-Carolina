import type { Metadata } from "next";
import Script from "next/script";
import { notFound } from "next/navigation";
import { getAutomaticRelatedPage, getPublishedArticle, getPublishedArticles, isArticleVisible } from "../articles-data";
import "../articles.css";

type ArticlePageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  const articles = (await getPublishedArticles()).filter((article) => isArticleVisible(article));
  return articles.map((article) => ({ slug: article.slug }));
}

function formatDate(value: string | null) {
  if (!value) return "";
  return new Intl.DateTimeFormat("es-ES", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Europe/Madrid",
  }).format(new Date(value));
}

function plainText(html: string) {
  return html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
}

function readingMinutes(html: string) {
  const words = plainText(html).split(/\s+/).filter(Boolean).length;
  return words ? Math.max(1, Math.ceil(words / 220)) : 0;
}

function categoryLabel(value: string) {
  return value === "neuropsicologia" ? "Neuropsicología" : "Psicología";
}

function displayArticleTitle(article: { slug: string; title: string }) {
  if (article.slug === "volver-a-la-rutina-sin-intentar-cambiarlo-todo-como-recuperar-habitos-de-forma-sostenible") {
    return "Volver a la rutina: cómo recuperar hábitos de forma sostenible";
  }
  return article.title;
}

const curatedArticleTitles: Record<string, string> = {
  "volver-a-la-rutina-sin-intentar-cambiarlo-todo-como-recuperar-habitos-de-forma-sostenible":
    "Volver a la rutina: hábitos sostenibles",
  "ansiedad-sintomas-fisicos": "Síntomas físicos de ansiedad: por qué aparecen",
  "por-que-no-puedo-dejar-de-darle-vueltas-a-las-cosas":
    "Rumiación: cómo dejar de darle vueltas",
  "culpa-al-poner-limites": "¿Por qué siento culpa al poner límites?",
  "despertarse-tres-madrugada-insomnio": "¿Por qué me despierto a las 3 de la madrugada?",
  "maladaptive-daydreaming-ensonacion-desadaptativa": "Ensoñación desadaptativa (maladaptive daydreaming): qué es",
  "brain-rot-tiktok-atencion": "Brain rot: qué significa y cómo se relaciona con la atención",
  "necesidad-de-aprobacion-cuando-tu-autoestima-depende-demasiado-de-lo-que-piensan-los-demas":
    "Necesidad de aprobación y autoestima",
};

const curatedArticleDescriptions: Record<string, string> = {
  "maladaptive-daydreaming-ensonacion-desadaptativa": "Qué es la ensoñación desadaptativa o maladaptive daydreaming, en qué se diferencia de fantasear y cuándo puede ser útil consultar a un profesional.",
  "despertarse-tres-madrugada-insomnio": "¿Por qué te despiertas a las 3 de la madrugada? Causas posibles, qué hacer al desvelarte y cuándo consultar por insomnio de mantenimiento.",
  "culpa-al-poner-limites": "Por qué puede aparecer culpa al poner límites y cómo comprenderla sin dejar de atender tus necesidades y relaciones.",
  "brain-rot-tiktok-atencion": "Qué significa brain rot, cómo se relaciona con los hábitos digitales y la atención, y por qué no equivale a un diagnóstico clínico.",
};

function articleSeoTitle(article: { slug: string; title: string; seo_title: string | null }) {
  return (
    curatedArticleTitles[article.slug] || article.seo_title || article.title
  ).replace(/\s*\|\s*Carolina Sánchez(?: Girona)?\s*$/i, "");
}

function usefulImageAlt(value: string | null, title: string) {
  if (!value || /chatgpt image/i.test(value)) return `Imagen del artículo: ${title}`;
  return value;
}

function safeCta(value: string | null, label: string | null) {
  const candidate = value?.trim() || "";
  const isSafeUrl =
    (candidate.startsWith("/") && !candidate.startsWith("//")) || candidate.startsWith("https://");

  return {
    url: isSafeUrl ? candidate : "/cita/",
    label: isSafeUrl ? label || "Pedir cita" : candidate || label || "Pedir cita",
  };
}

function normalizeArticleContent(content: string) {
  return content
    .replace(/<h1(\s[^>]*)?>/gi, "<h2$1>")
    .replace(/<\/h1>/gi, "</h2>")
    .replace(
      /<p>\s*→\s*<strong>\s*\[Pedir primera visita\]\s*<\/strong>\s*<\/p>/gi,
      '<p>→ <a href="/cita/"><strong>Pedir primera visita</strong></a></p>',
    );
}

function relatedLabel(path: string) {
  return ({
    "/psicologia/": "Psicología General Sanitaria",
    "/neuropsicologia/": "Neuropsicología",
    "/ansiedad/": "Ansiedad",
    "/duelo/": "Duelo",
    "/deterioro-cognitivo/": "Deterioro cognitivo y memoria",
    "/evaluacion-neuropsicologica/": "Evaluación neuropsicológica",
    "/rumiacion-y-pensamientos-repetitivos/": "Rumiación y pensamientos repetitivos",
    "/ataques-de-panico/": "Ataques de pánico",
    "/depresion/": "Depresión y bajo estado de ánimo",
    "/problemas-de-memoria/": "Problemas de memoria",
    "/alzheimer-primeros-sintomas-y-evaluacion/": "Alzheimer: primeros síntomas y evaluación",
    "/demencias/": "Demencias",
    "/insomnio-y-dificultades-para-dormir/": "Insomnio y dificultades para dormir",
    "/limites-y-relaciones-dificiles/": "Límites y relaciones difíciles",
    "/autoestima-y-autocritica/": "Autoestima y autocrítica",
    "/estres-y-sobrecarga/": "Estrés y sobrecarga",
    "/evaluacion-tdah-adultos/": "Evaluación del TDAH en adultos",
    "/evaluacion-tea-adultos/": "Evaluación del TEA en adultos",
    "/orientacion-tdah-tea-adultos/": "Orientación clínica sobre TDAH y TEA en adultos",
    "/familiares-y-cuidadores-de-personas-con-demencia/": "Orientación para familiares y cuidadores de personas con demencia",
    "/evaluacion-altas-capacidades-adultos/": "Evaluación de altas capacidades en adultos",
    "/evaluacion-dislexia/": "Evaluación de dislexia en adultos",
    "/rehabilitacion-neuropsicologica/": "Rehabilitación neuropsicológica",
    "/estimulacion-cognitiva/": "Estimulación cognitiva",
  } as Record<string, string>)[path] || "Información relacionada";
}

export async function generateMetadata({ params }: ArticlePageProps): Promise<Metadata> {
  const { slug } = await params;
  const article = await getPublishedArticle(slug);
  if (!article || !isArticleVisible(article)) {
    return { title: "Artículo no disponible", robots: { index: false, follow: false } };
  }

  const title = articleSeoTitle(article);
  const description = curatedArticleDescriptions[article.slug] || article.seo_description || article.excerpt || article.subtitle || "Artículo de Psicología y Neuropsicología de Carolina Sánchez Girona.";
  const canonical = `https://carolinasanchezgirona.com/articulos/${encodeURIComponent(article.slug)}/`;
  const imageAlt = usefulImageAlt(article.image_alt, displayArticleTitle(article));

  return {
    title,
    description,
    alternates: { canonical },
    openGraph: {
      type: "article",
      title,
      description,
      url: canonical,
      publishedTime: article.published_at || undefined,
      modifiedTime: article.updated_at || undefined,
      images: article.image_url ? [{ url: article.image_url, alt: imageAlt }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: article.image_url ? [article.image_url] : undefined,
    },
  };
}

export default async function ArticlePage({ params }: ArticlePageProps) {
  const { slug } = await params;
  const article = await getPublishedArticle(slug);
  if (!article || !isArticleVisible(article)) notFound();

  const canonical = `https://carolinasanchezgirona.com/articulos/${encodeURIComponent(article.slug)}/`;
  const displayTitle = displayArticleTitle(article);
  const description = curatedArticleDescriptions[article.slug] || article.seo_description || article.excerpt || article.subtitle || "Artículo de Psicología y Neuropsicología de Carolina Sánchez Girona.";
  const minutes = readingMinutes(article.content);
  const tags = Array.isArray(article.tags) ? article.tags : [];
  const cta = safeCta(article.cta_url, article.cta_label);
  const normalizedContent = normalizeArticleContent(article.content || "");
  const relatedPage = getAutomaticRelatedPage(article);
  const categoryPage = article.category === "neuropsicologia" ? "/neuropsicologia/" : "/psicologia/";
  const categoryPageLabel = article.category === "neuropsicologia" ? "Explorar Neuropsicología" : "Explorar Psicología";

  const schema = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: displayTitle,
    description,
    datePublished: article.published_at || undefined,
    dateModified: article.updated_at || undefined,
    author: {
      "@id": "https://carolinasanchezgirona.com/#carolina-sanchez-girona",
    },
    publisher: {
      "@id": "https://carolinasanchezgirona.com/#consulta",
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": canonical,
    },
    image: article.image_url || "https://carolinasanchezgirona.com/carolina-sanchez-retrato.jpg",
    keywords: tags.length ? tags.join(", ") : undefined,
  };

  return (
    <main className="articles-page">
      <div className="articles-wrap article-detail">
        <a className="article-back" href="/articulos/">← Todos los artículos</a>
        <article>
          <header className="article-header">
            <p className="articles-kicker">{categoryLabel(article.category)}</p>
            <h1>{displayTitle}</h1>
            {article.subtitle ? <p className="article-subtitle">{article.subtitle}</p> : null}
            {article.excerpt ? <p className="article-excerpt">{article.excerpt}</p> : null}
            <div className="article-meta">
              {article.published_at ? <span>Publicado el {formatDate(article.published_at)}</span> : null}
              {minutes ? <span>{minutes} min de lectura</span> : null}
            </div>
            {tags.length ? (
              <div className="article-tags">
                {tags.map((tag) => <span key={tag}>{tag}</span>)}
              </div>
            ) : null}
            {article.image_url ? (
              <figure className="article-figure">
                <img className="article-image" src={article.image_url} alt={usefulImageAlt(article.image_alt, displayTitle)} decoding="async" />
                {article.image_caption ? <figcaption>{article.image_caption}</figcaption> : null}
              </figure>
            ) : null}
          </header>

          <div className="article-reading-layout">
            <div />
            <div className="article-prose" dangerouslySetInnerHTML={{ __html: normalizedContent }} />
          </div>

          <aside className="article-cta">
            <div>
              <span>Siguiente paso</span>
              <strong>¿Necesitas orientación profesional?</strong>
              <p>Consulta de psicología sanitaria y neuropsicología en Arenys de Mar. Atención online cuando esté indicada.</p>
            </div>
            <a href={cta.url}>{cta.label} →</a>
          </aside>

          <aside className="article-related">
            <strong>También puede interesarte</strong>
            <a href={relatedPage}>Ver {relatedLabel(relatedPage)} →</a>
            {relatedPage !== categoryPage ? <a href={categoryPage}>{categoryPageLabel} →</a> : null}
            <a href="/primera-visita/">Cómo es la primera visita →</a>
            <a href="/psicologa-maresme/">Consulta presencial en el Maresme →</a>
          </aside>
        </article>
      </div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <Script src="/articles-live-image.js?v=20261121" strategy="afterInteractive" />
    </main>
  );
}
