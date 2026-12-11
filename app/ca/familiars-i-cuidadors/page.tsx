import CatalanService,{catalanMetadata,type CatalanPageData} from "../catalan-service";
const data:CatalanPageData={
  "slug": "familiars-i-cuidadors",
  "es": "familiares-y-cuidadores-de-personas-con-demencia",
  "title": "Orientació a familiars i persones cuidadores de persones amb demència",
  "desc": "Acompanyament i orientació davant canvis cognitius, pèrdua d’autonomia i necessitats de suport.",
  "lead": "Comprendre els canvis cognitius d’una persona propera i trobar maneres d’acompanyar-la respectant la seva autonomia i dignitat.",
  "price": "Consulta de neuropsicologia: 75 € · 60 minuts",
  "booking": "/cita/#neuropsicologia",
  "sections": [
    [
      "Quan demanar orientació?",
      "Quan els oblits, la desorientació o els canvis de conducta generen dubtes; quan augmenta la necessitat de suport o es fa difícil adaptar les rutines."
    ],
    [
      "Què podem treballar?",
      "Comprensió del deteriorament cognitiu, comunicació, adaptació de l’entorn, activitats significatives, estratègies de suport i necessitats de la persona cuidadora."
    ],
    [
      "Respecte per la persona",
      "Les recomanacions s’adapten a les capacitats, preferències, història vital i context familiar. No tots els canvis indiquen demència i l’orientació no substitueix una valoració mèdica."
    ],
    [
      "La primera consulta",
      "Explorem la situació i les necessitats concretes per acordar els passos següents. Si hi ha canvis sobtats o un problema urgent, cal contactar amb els serveis sanitaris corresponents."
    ]
  ],
  "links": [
    [
      "Avaluació neuropsicològica",
      "/ca/avaluacio-neuropsicologica/"
    ],
    [
      "Neuropsicologia",
      "/ca/neuropsicologia/"
    ]
  ]
};
export const metadata=catalanMetadata(data);
export default function Page(){return <CatalanService data={data}/>}
