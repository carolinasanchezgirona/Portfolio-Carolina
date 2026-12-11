import CatalanService,{catalanMetadata,type CatalanPageData} from "../catalan-service";
const data:CatalanPageData={
  "slug": "avaluacio-neuropsicologica",
  "es": "evaluacion-neuropsicologica",
  "title": "Avaluació neuropsicològica a Arenys de Mar",
  "desc": "Exploració del perfil cognitiu i funcional, interpretació clínica, informe i devolució de resultats.",
  "lead": "Una valoració estructurada per comprendre les capacitats preservades, les dificultats i el seu impacte en la vida quotidiana.",
  "price": "Primera visita: 75 € · Pressupost específic per a l’avaluació completa",
  "booking": "/cita/#neuropsicologia",
  "sections": [
    [
      "Entrevista inicial",
      "Definim la pregunta clínica, els antecedents i la repercussió funcional. Si és pertinent, es recull informació de familiars amb el consentiment adequat."
    ],
    [
      "Exploració cognitiva",
      "Les proves es trien segons la hipòtesi clínica, l’edat, l’escolaritat, la llengua i altres característiques individuals. No s’aplica necessàriament la mateixa bateria a tothom."
    ],
    [
      "Integració i devolució",
      "S’interpreten els resultats dins el context de la persona, amb les limitacions corresponents. L’informe i la devolució orienten les recomanacions i, quan cal, altres derivacions."
    ],
    [
      "Honoraris",
      "Abans d’iniciar l’avaluació completa s’acorda l’abast i el pressupost. La primera visita no garanteix un diagnòstic ni obliga a continuar."
    ]
  ],
  "links": [
    [
      "Neuropsicologia",
      "/ca/neuropsicologia/"
    ],
    [
      "TDAH en adults",
      "/ca/avaluacio-tdah-adults/"
    ],
    [
      "TEA en adults",
      "/ca/avaluacio-tea-adults/"
    ],
    [
      "Altes capacitats",
      "/ca/avaluacio-altes-capacitats-adults/"
    ],
    [
      "Dislèxia",
      "/ca/avaluacio-dislexia/"
    ],
    [
      "Memòria",
      "/ca/problemes-de-memoria/"
    ],
    [
      "Rehabilitació",
      "/ca/rehabilitacio-neuropsicologica/"
    ],
    [
      "Tarifes",
      "/ca/tarifes-avaluacions/"
    ]
  ]
};
export const metadata=catalanMetadata(data);
export default function Page(){return <CatalanService data={data}/>}
