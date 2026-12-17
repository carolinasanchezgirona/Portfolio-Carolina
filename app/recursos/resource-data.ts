const SUPABASE_URL = "https://grgyvdxkjdstdyumdfyg.supabase.co";
const KEY = "sb_publishable_b2MRfP0bPti87V2FXCzHGw_Y9vvcbii";
export type Resource = {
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
  created_at?: string;
};

export const staticResources: Resource[] = [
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


export const normalize = (value: string) => value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("es");
export const themes = [
  { id: "bienestar", label: "Bienestar emocional", copy: "Ansiedad, rumiación, estrés y estado de ánimo.", image: "/recursos/fotografias/cuadernos.webp" },
  { id: "autoestima", label: "Autoestima y relaciones", copy: "Imagen corporal, autocrítica, límites y vínculos.", image: "/recursos/fotografias/guias.webp" },
  { id: "cognicion", label: "Estimulación cognitiva", copy: "Memoria, atención, lenguaje y funciones ejecutivas.", image: "/recursos/fotografias/fichas.webp" },
  { id: "demencias", label: "Demencias y cuidadores", copy: "Actividades adaptadas y orientación familiar.", image: "/recursos/fotografias/familias.webp" },
  { id: "profesionales", label: "Profesionales y centros", copy: "Guías de aplicación y materiales de intervención.", image: "/recursos/fotografias/profesionales.webp" },
  { id: "minimi", label: "Colección Minimi", copy: "Cuadernos creativos de reflexión y bienestar.", image: "" },
] as const;
export type ThemeId = typeof themes[number]["id"];
export function resourceThemes(resource: Resource): ThemeId[] {
  const title = normalize([resource.slug, resource.title, resource.subtitle].filter(Boolean).join(" "));
  const copy = normalize(resource.description || "");
  const result = new Set<ThemeId>();
  if (/minimi/.test(title)) result.add("minimi");
  else if (/navidades-con-sentido|demencia|alzheimer|cuidador|deterioro cognitivo|reminiscencia/.test(title)) result.add("demencias");
  else if (/autoestima|mi-cuerpo|imagen corporal|autocritica|limites|relaciones|vinculos|duelo de pareja/.test(title)) result.add("autoestima");
  else if (resource.category === "neuropsicologia") {
    result.add(/demencia|alzheimer|cuidador/.test(copy) ? "demencias" : "cognicion");
  } else if (resource.category === "psicologia") {
    result.add(/imagen corporal|autoestima|autocritica|limites personales|relaciones de pareja/.test(copy) ? "autoestima" : "bienestar");
  }
  if (resource.audience === "profesionales" || resource.category === "profesionales" || /guia de aplicacion|registro profesional|equipos asistenciales/.test(copy)) result.add("profesionales");
  if (resource.audience === "familias" && resource.category === "neuropsicologia") result.add("demencias");
  if (!result.size) result.add("bienestar");
  return [...result];
}
export function mergeResources(published: Resource[]) {
  return [...published, ...staticResources.filter(item => !published.some(resource => resource.slug === item.slug || normalize(resource.title) === normalize(item.title)))];
}
export async function fetchPublishedResources(cache: RequestCache): Promise<Resource[]> {
  const select = "id,title,slug,subtitle,description,category,audience,format_label,price_cents,featured,cover_url,cover_alt,created_at";
  const response = await fetch(
    `${SUPABASE_URL}/rest/v1/digital_resources?select=${encodeURIComponent(select)}&status=eq.published&order=featured.desc,created_at.desc`,
    { headers: { apikey: KEY }, cache, signal: AbortSignal.timeout(10000) },
  );
  if (!response.ok) throw new Error("No se han podido cargar los recursos.");
  const rows = await response.json();
  if (!Array.isArray(rows)) throw new Error("Respuesta de catálogo no válida.");
  return rows;
}
