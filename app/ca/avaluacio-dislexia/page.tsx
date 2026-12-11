import CatalanService,{catalanMetadata,type CatalanPageData} from "../catalan-service";
const data:CatalanPageData={
  "slug": "avaluacio-dislexia",
  "es": "evaluacion-dislexia",
  "title": "Avaluació de la dislèxia en adults",
  "desc": "Valoració de dificultats persistents en la lectura i l’escriptura.",
  "lead": "Valoració de dificultats persistents en la lectura i l’escriptura.",
  "price": "Primera visita: 75 € · pressupost individualitzat",
  "booking": "/cita/#neuropsicologia",
  "sections": [
    [
      "Quan consultar",
      "Dificultats de lectura, fluïdesa o ortografia que persisteixen des de l’etapa escolar i afecten el funcionament acadèmic, laboral o quotidià."
    ],
    [
      "Història d’aprenentatge",
      "Es recullen els antecedents escolars, les estratègies compensatòries i altres factors que poden explicar les dificultats."
    ],
    [
      "Avaluació",
      "Es trien instruments adequats a la llengua, l’edat i la història educativa. Els resultats s’integren en un informe i es proposen recomanacions segons les necessitats."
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
