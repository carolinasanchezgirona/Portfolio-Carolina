import type { Metadata } from "next";
import Directory from "../../orientacion-sociosanitaria/directory";

const title = "Orientació sociosanitària | Maresme i Barcelona";
const description = "Guia per a pacients i famílies del Maresme i Barcelona. Ajuts, dependència, discapacitat, serveis i associacions de Catalunya i Espanya.";

export const metadata: Metadata = {
  title: { absolute: title }, description,
  alternates: { canonical: "/ca/orientacio-sociosanitaria/", languages: { es: "/orientacion-sociosanitaria/", ca: "/ca/orientacio-sociosanitaria/" } },
  openGraph: { title, description, locale: "ca_ES", url: "https://carolinasanchezgirona.com/ca/orientacio-sociosanitaria/" },
};

export default function Page() {
  return <Directory ca={true} />;
}
