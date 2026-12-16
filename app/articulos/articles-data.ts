import { SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL } from "../lib/supabase-public";

export type PublicArticle = {
  id: string;
  title: string;
  subtitle: string | null;
  slug: string;
  excerpt: string | null;
  content: string;
  category: "psicologia" | "neuropsicologia";
  featured: boolean;
  image_url: string | null;
  image_alt: string | null;
  image_caption: string | null;
  related_page: string | null;
  seo_title: string | null;
  seo_description: string | null;
  tags: string[] | null;
  cta_label: string | null;
  cta_url: string | null;
  published_at: string | null;
  scheduled_at: string | null;
  updated_at: string;
};

const select = "id,title,subtitle,slug,excerpt,content,category,featured,image_url,image_alt,image_caption,related_page,seo_title,seo_description,tags,cta_label,cta_url,published_at,scheduled_at,updated_at";

export async function getPublishedArticles(category?: string): Promise<PublicArticle[]> {
  const filters = [`select=${encodeURIComponent(select)}`, "status=eq.published", "order=published_at.desc.nullslast,updated_at.desc"];
  if (category === "psicologia" || category === "neuropsicologia") filters.push(`category=eq.${category}`);
  const response = await fetch(`${SUPABASE_URL}/rest/v1/articles?${filters.join("&")}`, {
    headers: { apikey: SUPABASE_PUBLISHABLE_KEY },
  });
  if (!response.ok) return [];
  const rows: PublicArticle[] = await response.json();
  // Solo el artículo más reciente visible recibe el diseño destacado.
  // La selección manual histórica de "featured" no altera este orden.
  return rows.filter((article) => isArticleVisible(article))
    .map((article, index) => ({ ...article, featured: index === 0 }));
}

export async function getPublishedArticle(slug: string): Promise<PublicArticle | null> {
  const response = await fetch(`${SUPABASE_URL}/rest/v1/articles?select=${encodeURIComponent(select)}&status=eq.published&slug=eq.${encodeURIComponent(slug)}&limit=1`, {
    headers: { apikey: SUPABASE_PUBLISHABLE_KEY },
  });
  if (!response.ok) return null;
  const rows = await response.json();
  return rows?.[0] ?? null;
}

export function isArticleVisible(article: PublicArticle, now = Date.now()) {
  return !article.published_at || new Date(article.published_at).getTime() <= now;
}

export function getAutomaticRelatedPage(article: PublicArticle) {
  // Destinos revisados para artículos con visibilidad orgánica: orientación, no diagnóstico.
  const curatedRelatedPages: Record<string, string> = {
    "despertarse-tres-madrugada-insomnio": "/insomnio-y-dificultades-para-dormir/",
    "maladaptive-daydreaming-ensonacion-desadaptativa": "/psicologia/",
    "brain-stacking-que-es-propuesta-30-minutos": "/neuropsicologia/",
    "brain-rot-tiktok-atencion": "/neuropsicologia/",
    "rabbit-holes-busqueda-internet-ansiedad": "/ansiedad/",
    "culpa-al-poner-limites": "/limites-y-relaciones-dificiles/",
    "necesidad-de-aprobacion-cuando-tu-autoestima-depende-demasiado-de-lo-que-piensan-los-demas": "/autoestima-y-autocritica/",
    "ansiedad-sintomas-fisicos": "/ansiedad/",
    "fatiga-cognitiva-agotamiento-mental": "/neuropsicologia/",
    "tdah-adultos-diagnostico-diferencial": "/orientacion-tdah-tea-adultos/",
  };
  if (Object.hasOwn(curatedRelatedPages, article.slug)) return curatedRelatedPages[article.slug];
  if (article.related_page && !["/psicologia/", "/neuropsicologia/"].includes(article.related_page)) {
    return article.related_page === "/deterioro-cognitivo/" ? "/evaluacion-neuropsicologica/" : article.related_page;
  }

  const searchable = [article.title, article.subtitle, article.excerpt, ...(article.tags || [])]
    .filter(Boolean)
    .join(" ")
    .toLocaleLowerCase("es");

  if (/rumiaci[oó]n|sobrepensar|pensamientos repetitivos|darle vueltas/.test(searchable)) return "/rumiacion-y-pensamientos-repetitivos/";
  if (/p[aá]nico|crisis de ansiedad|agorafobia/.test(searchable)) return "/ataques-de-panico/";
  if (/ansiedad|preocupaci[oó]n|miedo|incertidumbre/.test(searchable)) return "/ansiedad/";
  if (/duelo|p[eé]rdida|fallecimiento/.test(searchable)) return "/duelo/";
  if (/depresi[oó]n|apat[ií]a|bajo estado de [aá]nimo/.test(searchable)) return "/depresion/";
  if (/alzheimer/.test(searchable)) return "/alzheimer-primeros-sintomas-y-evaluacion/";
  if (/demencia|demencias/.test(searchable)) return "/demencias/";
  if (/memoria|olvidos/.test(searchable)) return "/problemas-de-memoria/";
  if (/deterioro cognitivo/.test(searchable)) return "/evaluacion-neuropsicologica/";
  if (/evaluaci[oó]n neuropsicol[oó]gica|test neuropsicol[oó]gic|perfil cognitivo/.test(searchable)) return "/evaluacion-neuropsicologica/";
  return (article.related_page === "/deterioro-cognitivo/" ? "/evaluacion-neuropsicologica/" : article.related_page) || (article.category === "neuropsicologia" ? "/neuropsicologia/" : "/psicologia/");
}
