import CatalanService,{catalanMetadata,type CatalanPageData} from "../catalan-service";
const data:CatalanPageData={
  "slug": "neuropsicologia",
  "es": "neuropsicologia",
  "title": "Neuropsicologia clínica a Arenys de Mar i el Maresme",
  "desc": "Avaluació cognitiva, memòria, atenció, funcions executives, deteriorament cognitiu i orientació a famílies.",
  "lead": "Avaluació i intervenció neuropsicològica quan apareixen canvis en la memòria, l’atenció, el llenguatge, la conducta o l’autonomia.",
  "price": "75 € · Primera visita de 60 minuts",
  "booking": "/cita/#neuropsicologia",
  "sections": [
    [
      "Què avalua la neuropsicologia?",
      "La memòria, l’atenció, el llenguatge, les funcions executives, la velocitat de processament i la relació entre aquests processos i el funcionament quotidià."
    ],
    [
      "Quan pot ser útil?",
      "Davant oblits, canvis cognitius, dificultats d’organització o atenció, alteracions associades a malalties neurològiques o dubtes sobre deteriorament cognitiu i demències. També es valora la indicació d’avaluacions de TDAH, TEA i dislèxia en adults."
    ],
    [
      "Com s’interpreten les dificultats?",
      "No totes les queixes cognitives indiquen una malaltia neurodegenerativa. El son, l’estat d’ànim, el dolor, la medicació i altres factors poden influir en el rendiment."
    ],
    [
      "Avaluació i seguiment",
      "Integro entrevista, història clínica, observació, proves estandarditzades i funcionament diari. Les avaluacions completes tenen un pressupost específic; el seguiment i la intervenció es decideixen segons les necessitats."
    ]
  ],
  "links": [
    [
      "Avaluació neuropsicològica",
      "/ca/avaluacio-neuropsicologica/"
    ],
    [
      "Familiars i persones cuidadores",
      "/ca/familiars-i-cuidadors/"
    ],
    [
      "Primera visita",
      "/ca/primera-visita/"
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
