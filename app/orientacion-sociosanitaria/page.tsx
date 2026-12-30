import type { Metadata } from "next";
import Directory from "./directory";

const title = "Orientación sociosanitaria | Maresme y Barcelona";
const description = "Guía para pacientes y familias del Maresme y Barcelona. Ayudas, dependencia, discapacidad, servicios y asociaciones de Cataluña y España.";

export const metadata: Metadata = {
  title: { absolute: title }, description,
  alternates: { canonical: "/orientacion-sociosanitaria/", languages: { es: "/orientacion-sociosanitaria/", ca: "/ca/orientacio-sociosanitaria/" } },
  openGraph: { title, description, locale: "es_ES", url: "https://carolinasanchezgirona.com/orientacion-sociosanitaria/" },
};

export default function Page() {
  return <Directory ca={false} />;
}
