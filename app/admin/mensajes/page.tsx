import type { Metadata } from "next";
export const metadata: Metadata = { title: "Mensajería retirada | Dememoria", robots: { index: false, follow: false, nocache: true } };
export default function MessagesPage() { return <main className="admin-messages-page" style={{padding:32}}><h1>Mensajería interna retirada</h1><p>El canal de conversación con pacientes ya no está disponible.</p><a href="/admin/">Volver al panel profesional</a></main>; }
