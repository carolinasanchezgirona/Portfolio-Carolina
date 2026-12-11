import CatalanService,{catalanMetadata,type CatalanPageData} from "../catalan-service";
const data:CatalanPageData={
  "slug": "tarifes-avaluacions",
  "es": "tarifas-evaluaciones",
  "title": "Tarifes de les avaluacions neuropsicològiques",
  "desc": "Modalitats i honoraris orientatius d’avaluació en adults.",
  "lead": "Modalitats i honoraris orientatius d’avaluació en adults.",
  "price": "Primera visita de neuropsicologia: 75 € · 60 minuts",
  "booking": "/cita/#neuropsicologia",
  "sections": [
    [
      "Avaluació neuropsicològica",
      "Focalitzada: 350 €. Ampliada: 500 €."
    ],
    [
      "TDAH en adults",
      "Diagnòstica: 450 €. Ampliada: 600 €."
    ],
    [
      "TEA en adults",
      "Clínica: 550 €. Ampliada: 750 €."
    ],
    [
      "Altes capacitats",
      "Perfil intel·lectual: 450 €. Ampliada: 600 €."
    ],
    [
      "Què inclouen",
      "Entrevista, proves pertinents, interpretació, informe i devolució. Tarifes de referència de novembre de 2026; es confirma el pressupost abans d’iniciar l’avaluació. No s’hi inclouen tractaments ni seguiments posteriors."
    ]
  ],
  "links": [
    [
      "Neuropsicologia",
      "/ca/neuropsicologia/"
    ],
    [
      "Avaluació neuropsicològica",
      "/ca/avaluacio-neuropsicologica/"
    ]
  ]
};
export const metadata=catalanMetadata(data);
export default function Page(){return <CatalanService data={data}/>}
