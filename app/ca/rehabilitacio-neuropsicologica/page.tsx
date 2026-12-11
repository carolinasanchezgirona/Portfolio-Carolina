import CatalanService,{catalanMetadata,type CatalanPageData} from "../catalan-service";
const data:CatalanPageData={
  "slug": "rehabilitacio-neuropsicologica",
  "es": "rehabilitacion-neuropsicologica",
  "title": "Rehabilitació neuropsicològica",
  "desc": "Intervenció individualitzada davant dificultats cognitives i funcionals.",
  "lead": "Intervenció individualitzada davant dificultats cognitives i funcionals.",
  "price": "Consulta inicial: 75 € · 60 minuts",
  "booking": "/cita/#neuropsicologia",
  "sections": [
    [
      "Objectius",
      "Treballar les dificultats cognitives i la seva repercussió en les activitats quotidianes, potenciant les capacitats preservades."
    ],
    [
      "Intervenció",
      "Estratègies compensatòries, adaptació de rutines i entorn, entrenament de funcions cognitives quan està indicat i activitats significatives."
    ],
    [
      "Seguiment",
      "Els objectius s’acorden amb la persona i es revisen segons l’evolució. No es promet una recuperació determinada."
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
    ],
    [
      "Tarifes",
      "/ca/tarifes-avaluacions/"
    ]
  ]
};
export const metadata=catalanMetadata(data);
export default function Page(){return <CatalanService data={data}/>}
