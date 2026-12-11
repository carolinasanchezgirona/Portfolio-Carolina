import type { Metadata } from "next";
export const metadata: Metadata = { title: "Biblioteca retirada | Dememoria", robots: { index: false, follow: false, nocache: true } };
export default function ClinicalExternalMaterialsPage() {
  return <main className="external-library" style={{padding:32}}>
    <h1>Sección retirada</h1>
    <p>La biblioteca independiente ya no está disponible. Los materiales y las asignaciones existentes se conservan.</p>
    <a href="/admin/clinica/?panel=1&view=patients">Volver a pacientes</a>
  </main>;
}
