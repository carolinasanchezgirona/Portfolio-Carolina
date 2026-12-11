import CatalanService,{catalanMetadata,type CatalanPageData} from "../catalan-service";
const data:CatalanPageData={
  "slug": "avaluacio-tdah-adults",
  "es": "evaluacion-tdah-adultos",
  "title": "Avaluació del TDAH en adults",
  "desc": "Valoració clínica del trastorn per dèficit d’atenció amb hiperactivitat en l’edat adulta.",
  "lead": "Valoració clínica del trastorn per dèficit d’atenció amb hiperactivitat en l’edat adulta.",
  "price": "Avaluació diagnòstica: 450 € · ampliada: 600 €",
  "booking": "/cita/#neuropsicologia",
  "sections": [
    [
      "Quan consultar",
      "Dificultats persistents d’atenció, organització, gestió del temps o impulsivitat amb repercussió funcional. Cal explorar-ne l’evolució des de la infància."
    ],
    [
      "Com es fa la valoració",
      "Entrevista clínica, antecedents evolutius, instruments pertinents, informació contextual quan sigui possible i diagnòstic diferencial. Un qüestionari o una prova cognitiva no estableixen el diagnòstic per si sols."
    ],
    [
      "Resultats i orientació",
      "Informe escrit, devolució de resultats i recomanacions. Si escau, es proposen altres valoracions o derivacions."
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
