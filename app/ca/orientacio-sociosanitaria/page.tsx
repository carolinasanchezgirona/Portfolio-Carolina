import type { Metadata } from "next";
import Directory from "../../orientacion-sociosanitaria/directory";

const title = "Directori Nacional de Recursos Sociosanitaris";
const description = "Cerca ajuts, serveis i tràmits per necessitat i territori. Prepara una ruta per a la família i consulta fonts oficials.";

export const metadata: Metadata = {
  title: { absolute: title }, description,
  alternates: { canonical: "/ca/orientacio-sociosanitaria/", languages: { es: "/orientacion-sociosanitaria/", ca: "/ca/orientacio-sociosanitaria/" } },
  openGraph: { title, description, locale: "ca_ES", url: "https://carolinasanchezgirona.com/ca/orientacio-sociosanitaria/" },
};

export default function Page() {
  return <Directory ca={true} />;
}

