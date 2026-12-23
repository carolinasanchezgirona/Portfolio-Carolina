import CatalanService,{catalanMetadata,type CatalanPageData} from "../catalan-service";
const data:CatalanPageData={
  "slug": "primera-visita",
  "es": "primera-visita",
  "title": "Com preparar la teva primera visita",
  "desc": "Informació pràctica sobre la primera visita de psicologia o neuropsicologia a Arenys de Mar.",
  "lead": "No cal que tinguis un diagnòstic ni que preparis un relat perfecte. Parlarem del que et preocupa i de com abordar-ho.",
  "price": "Psicologia: 60 € · Neuropsicologia: 75 € · 60 minuts",
  "booking": "/cita/",
  "sections": [
    [
      "Abans de venir",
      "Si ho vols, pensa què et preocupa i des de quan. Pots portar informes previs o una llista de medicació rellevant. No cal enviar documents clínics per WhatsApp o correu per reservar."
    ],
    [
      "Durant la visita",
      "Revisarem els antecedents rellevants, l’impacte en la vida quotidiana i les opcions de treball. En neuropsicologia valorarem si està indicada una avaluació completa."
    ],
    [
      "Informació pràctica",
      "No cal pagar per avançat en reservar. Les avaluacions completes tenen un pressupost específic. Si has de canviar o anul·lar la visita, avisa amb un mínim de 24 hores. Si no assisteixes a la cita sense avisar, hauràs d’abonar l’import de la sessió reservada. Els imprevistos es valoren individualment."
    ],
    [
      "On som?",
      "Carrer Barcelona 8, local, 08350 Arenys de Mar. Contacte administratiu: 604 974 857. El correu i WhatsApp no són canals d’urgències ni per enviar documentació clínica."
    ]
  ],
  "links": [
    [
      "Psicologia",
      "/ca/psicologia/"
    ],
    [
      "Neuropsicologia",
      "/ca/neuropsicologia/"
    ]
  ]
};
export const metadata=catalanMetadata(data);
export default function Page(){return <CatalanService data={data}/>}
