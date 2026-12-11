import CatalanService,{catalanMetadata,type CatalanPageData} from "../catalan-service";
const data:CatalanPageData={
  "slug": "avaluacio-altes-capacitats-adults",
  "es": "evaluacion-altas-capacidades-adultos",
  "title": "Avaluació d’altes capacitats en adults",
  "desc": "Exploració del perfil intel·lectual i interpretació dels resultats en el context personal.",
  "lead": "Exploració del perfil intel·lectual i interpretació dels resultats en el context personal.",
  "price": "Perfil intel·lectual: 450 € · ampliada: 600 €",
  "booking": "/cita/#neuropsicologia",
  "sections": [
    [
      "Finalitat",
      "Comprendre el perfil de capacitats i les possibles diferències entre àrees de funcionament intel·lectual."
    ],
    [
      "Exploració",
      "Selecció de proves estandarditzades segons la pregunta clínica i les característiques individuals. S’integren els resultats amb els antecedents i el funcionament quotidià."
    ],
    [
      "Devolució",
      "Informe explicatiu amb resultats, límits de la interpretació i recomanacions. Una puntuació aïllada no descriu tota la persona."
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
