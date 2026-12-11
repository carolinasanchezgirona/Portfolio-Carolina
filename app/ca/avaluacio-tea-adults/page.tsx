import CatalanService,{catalanMetadata,type CatalanPageData} from "../catalan-service";
const data:CatalanPageData={
  "slug": "avaluacio-tea-adults",
  "es": "evaluacion-tea-adultos",
  "title": "Avaluació de l’autisme (TEA) en adults",
  "desc": "Valoració clínica del neurodesenvolupament, la comunicació social i els patrons de conducta.",
  "lead": "Valoració clínica del neurodesenvolupament, la comunicació social i els patrons de conducta.",
  "price": "Avaluació clínica: 550 € · ampliada: 750 €",
  "booking": "/cita/#neuropsicologia",
  "sections": [
    [
      "Quan consultar",
      "Davant dificultats persistents de comunicació social, patrons repetitius, necessitat de predictibilitat o particularitats sensorials que requereixen una exploració clínica."
    ],
    [
      "Història evolutiva",
      "S’exploren antecedents des de la infància, funcionament actual i estratègies de compensació. La informació de familiars es recull quan és possible i pertinent."
    ],
    [
      "Integració clínica",
      "L’entrevista, l’observació i els instruments individualitzats permeten valorar els criteris i les alternatives diagnòstiques. El procés no garanteix una conclusió determinada."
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
