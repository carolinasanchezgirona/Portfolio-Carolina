import type { Metadata } from "next";
import Directory from "./directory";

const title = "Directorio Nacional de Recursos Sociosanitarios";
const description = "Busca ayudas, servicios y trámites por necesidad y territorio. Prepara una ruta para tu familia y consulta fuentes oficiales.";

export const metadata: Metadata = {
  title: { absolute: title }, description,
  alternates: { canonical: "/orientacion-sociosanitaria/", languages: { es: "/orientacion-sociosanitaria/", ca: "/ca/orientacio-sociosanitaria/" } },
  openGraph: { title, description, locale: "es_ES", url: "https://carolinasanchezgirona.com/orientacion-sociosanitaria/" },
};

export default function Page() {
  return <Directory ca={false} />;
}

