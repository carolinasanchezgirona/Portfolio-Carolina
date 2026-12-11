import CatalanService,{catalanMetadata,type CatalanPageData} from "../catalan-service";
const data:CatalanPageData={
  "slug": "problemes-de-memoria",
  "es": "problemas-de-memoria",
  "title": "Problemes de memòria i oblits",
  "desc": "Orientació davant canvis de memòria, atenció o altres funcions cognitives.",
  "lead": "Orientació davant canvis de memòria, atenció o altres funcions cognitives.",
  "price": "Consulta inicial: 75 € · 60 minuts",
  "booking": "/cita/#neuropsicologia",
  "sections": [
    [
      "Quan valorar els oblits",
      "Si apareixen canvis nous o progressius, dificultats repetides per recordar informació o una repercussió en l’autonomia, pot ser útil una valoració."
    ],
    [
      "No tots els oblits són demència",
      "El son, l’ansietat, el dolor, els fàrmacs i altres factors mèdics poden afectar el rendiment cognitiu."
    ],
    [
      "Com t’acompanyo",
      "Entrevista, exploració del perfil cognitiu segons indicació, recomanacions i coordinació amb altres professionals quan cal. Els canvis sobtats requereixen valoració mèdica."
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
