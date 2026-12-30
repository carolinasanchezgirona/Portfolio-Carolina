import type { MetadataRoute } from "next";
import { getPublishedArticles, isArticleVisible } from "./articulos/articles-data";

const base = "https://carolinasanchezgirona.com";
const staticLastModified = new Date("2026-10-02T09:45:00+02:00");
const refreshedLastModified = new Date("2026-10-08T00:00:00+02:00");
const homepageLastModified = new Date("2026-12-11T13:00:00+01:00");
const seoUpdateLastModified = new Date("2026-12-18T16:30:00+01:00");
const dyslexiaServiceLastModified = new Date("2026-11-09");

export const dynamic = "force-static";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticPages: MetadataRoute.Sitemap = [
    { url: `${base}/`, lastModified: seoUpdateLastModified, changeFrequency: "weekly", priority: 1 },
    { url: `${base}/ca/`, lastModified: seoUpdateLastModified, changeFrequency: "monthly", priority: 0.8 },
    ...["psicologia","neuropsicologia","avaluacio-neuropsicologica","familiars-i-cuidadors","primera-visita","avaluacio-tdah-adults","avaluacio-tea-adults","avaluacio-altes-capacitats-adults","avaluacio-dislexia","problemes-de-memoria","rehabilitacio-neuropsicologica","tarifes-avaluacions","ansietat","rumiacio","atacs-de-panic","depressio","dol","ruptures-de-parella","limits-i-relacions","autoestima","perfeccionisme","estres","insomni","canvis-vitals","ansietat-social","toc","trauma-psicologic","cita"].map(slug=>({url:`${base}/ca/${slug}/`,lastModified:slug==="neuropsicologia"?seoUpdateLastModified:homepageLastModified,changeFrequency:"monthly" as const,priority:0.75})),
    { url: `${base}/primera-visita/`, lastModified: homepageLastModified, changeFrequency: "monthly", priority: 0.75 },
    { url: `${base}/profesionales-y-centros/`, lastModified: homepageLastModified, changeFrequency: "monthly", priority: 0.75 },
    { url: `${base}/tarifas-evaluaciones/`, lastModified: homepageLastModified, changeFrequency: "monthly", priority: 0.7 },
    { url: `${base}/psicologa-arenys-de-mar/`, lastModified: seoUpdateLastModified, changeFrequency: "monthly", priority: 0.95 },
    { url: `${base}/psicologa-maresme/`, lastModified: seoUpdateLastModified, changeFrequency: "monthly", priority: 0.9 },
    { url: `${base}/psicologia/`, lastModified: new Date("2026-11-07T17:00:00+01:00"), changeFrequency: "monthly", priority: 0.9 },
    { url: `${base}/neuropsicologia/`, lastModified: seoUpdateLastModified, changeFrequency: "monthly", priority: 0.9 },
    { url: `${base}/evaluacion-tdah-adultos/`, lastModified: new Date("2026-11-07T17:00:00+01:00"), changeFrequency: "monthly", priority: 0.92 },
    { url: `${base}/evaluacion-tea-adultos/`, lastModified: new Date("2026-11-07T17:00:00+01:00"), changeFrequency: "monthly", priority: 0.92 },
    { url: `${base}/orientacion-tdah-tea-adultos/`, lastModified: new Date("2026-11-07T17:00:00+01:00"), changeFrequency: "monthly", priority: 0.89 },
    { url: `${base}/evaluacion-altas-capacidades-adultos/`, lastModified: new Date("2026-11-04T23:00:00+01:00"), changeFrequency: "monthly", priority: 0.88 },
    { url: `${base}/evaluacion-dislexia/`, lastModified: dyslexiaServiceLastModified, changeFrequency: "monthly", priority: 0.88 },
    { url: `${base}/sobre-mi/`, lastModified: new Date("2026-11-07T17:00:00+01:00"), changeFrequency: "monthly", priority: 0.85 },
    { url: `${base}/como-trabajo/`, lastModified: new Date("2026-11-10T09:00:00+01:00"), changeFrequency: "monthly", priority: 0.84 },
    { url: `${base}/ansiedad/`, lastModified: staticLastModified, changeFrequency: "monthly", priority: 0.82 },
    { url: `${base}/ataques-de-panico/`, lastModified: staticLastModified, changeFrequency: "monthly", priority: 0.82 },
    { url: `${base}/depresion/`, lastModified: staticLastModified, changeFrequency: "monthly", priority: 0.83 },
    { url: `${base}/duelo/`, lastModified: staticLastModified, changeFrequency: "monthly", priority: 0.82 },
    { url: `${base}/rupturas-de-pareja/`, lastModified: staticLastModified, changeFrequency: "monthly", priority: 0.81 },
    { url: `${base}/limites-y-relaciones-dificiles/`, lastModified: staticLastModified, changeFrequency: "monthly", priority: 0.8 },
    { url: `${base}/autoestima-y-autocritica/`, lastModified: staticLastModified, changeFrequency: "monthly", priority: 0.8 },
    { url: `${base}/perfeccionismo-y-autoexigencia/`, lastModified: staticLastModified, changeFrequency: "monthly", priority: 0.8 },
    { url: `${base}/rumiacion-y-pensamientos-repetitivos/`, lastModified: staticLastModified, changeFrequency: "monthly", priority: 0.81 },
    { url: `${base}/estres-y-sobrecarga/`, lastModified: staticLastModified, changeFrequency: "monthly", priority: 0.81 },
    { url: `${base}/insomnio-y-dificultades-para-dormir/`, lastModified: staticLastModified, changeFrequency: "monthly", priority: 0.81 },
    { url: `${base}/cambios-vitales-y-adaptacion/`, lastModified: staticLastModified, changeFrequency: "monthly", priority: 0.8 },
    { url: `${base}/ansiedad-social-y-miedo-al-ridiculo/`, lastModified: staticLastModified, changeFrequency: "monthly", priority: 0.82 },
    { url: `${base}/toc-obsesiones-y-compulsiones/`, lastModified: staticLastModified, changeFrequency: "monthly", priority: 0.82 },
    { url: `${base}/trauma-psicologico-y-estres-postraumatico/`, lastModified: staticLastModified, changeFrequency: "monthly", priority: 0.82 },
    { url: `${base}/evaluacion-neuropsicologica/`, lastModified: seoUpdateLastModified, changeFrequency: "monthly", priority: 0.85 },
    { url: `${base}/consultoria-neuropsicologica-juridica/`, lastModified: new Date("2026-11-06T12:00:00+01:00"), changeFrequency: "monthly", priority: 0.88 },
    { url: `${base}/problemas-de-memoria/`, lastModified: seoUpdateLastModified, changeFrequency: "monthly", priority: 0.86 },
    { url: `${base}/ictus-y-dano-cerebral-adquirido/`, lastModified: staticLastModified, changeFrequency: "monthly", priority: 0.84 },
    { url: `${base}/parkinson-y-cambios-cognitivos/`, lastModified: new Date("2026-11-06T08:00:00+01:00"), changeFrequency: "monthly", priority: 0.83 },
    { url: `${base}/rehabilitacion-neuropsicologica/`, lastModified: staticLastModified, changeFrequency: "monthly", priority: 0.85 },
    { url: `${base}/alzheimer-primeros-sintomas-y-evaluacion/`, lastModified: staticLastModified, changeFrequency: "monthly", priority: 0.86 },
    { url: `${base}/demencias/`, lastModified: seoUpdateLastModified, changeFrequency: "monthly", priority: 0.86 },
    { url: `${base}/estimulacion-cognitiva/`, lastModified: staticLastModified, changeFrequency: "monthly", priority: 0.84 },
    { url: `${base}/familiares-y-cuidadores-de-personas-con-demencia/`, lastModified: seoUpdateLastModified, changeFrequency: "monthly", priority: 0.84 },
    { url: `${base}/articulos/`, lastModified: new Date("2026-10-27T00:00:00+01:00"), changeFrequency: "weekly", priority: 0.88 },
    { url: `${base}/orientacion-sociosanitaria/`, lastModified: new Date("2026-12-30"), changeFrequency: "monthly", priority: 0.8 },
    { url: `${base}/ca/orientacio-sociosanitaria/`, lastModified: new Date("2026-12-30"), changeFrequency: "monthly", priority: 0.8 },
    { url: `${base}/recursos/`, lastModified: staticLastModified, changeFrequency: "weekly", priority: 0.78 },
    { url: `${base}/recursos/cuadernos-estimulacion-cognitiva/`, lastModified: new Date("2026-10-11T12:00:00+02:00"), changeFrequency: "monthly", priority: 0.8 },
    { url: `${base}/recursos/cuadernos-estimulacion-cognitiva/muestra/`, lastModified: new Date("2026-10-11T12:00:00+02:00"), changeFrequency: "monthly", priority: 0.74 },
    { url: `${base}/cita/`, lastModified: staticLastModified, changeFrequency: "daily", priority: 0.9 },
  ];

  const publishedArticles = (await getPublishedArticles()).filter((article) => isArticleVisible(article));
  const articleCategories: MetadataRoute.Sitemap = ["psicologia", "neuropsicologia"]
    .filter((category) => publishedArticles.some((article) => article.category === category))
    .map((category) => ({ url: `${base}/articulos/categoria/${category}/`, lastModified: new Date("2026-10-27T00:00:00+01:00"), changeFrequency: "weekly", priority: 0.7 }));
  const articles = publishedArticles.map((article) => ({
      url: `${base}/articulos/${encodeURIComponent(article.slug)}/`,
      lastModified: article.updated_at ? new Date(article.updated_at) : article.published_at ? new Date(article.published_at) : undefined,
      changeFrequency: "monthly" as const,
      priority: article.featured ? 0.82 : 0.75,
    }));

  return [...staticPages, ...articleCategories, ...articles];
}
