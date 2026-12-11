import CatalanService,{catalanMetadata,type CatalanPageData} from "../catalan-service";
const data:CatalanPageData={
  "slug": "psicologia",
  "es": "psicologia",
  "title": "Teràpia psicològica per a adults a Arenys de Mar i en línia",
  "desc": "Atenció psicològica per a adults: ansietat, estat d’ànim, dol, relacions, estrès i autoestima.",
  "lead": "Un espai per comprendre el malestar i treballar cap a canvis que tinguin sentit per a tu.",
  "price": "60 € · 60 minuts · Presencial i en línia",
  "booking": "/cita/",
  "sections": [
    [
      "En què et puc ajudar?",
      "Ansietat i preocupació, pensaments repetitius, tristesa i desmotivació, dol i pèrdues, dificultats relacionals i per posar límits, estrès, sobrecàrrega i autocrítica."
    ],
    [
      "Quan consultar?",
      "Quan el malestar es manté o es repeteix, interfereix en el descans, les decisions, les relacions o el funcionament quotidià. No cal un diagnòstic previ."
    ],
    [
      "Com treballarem?",
      "Explorarem el motiu de consulta, els antecedents i els factors que mantenen les dificultats. Acordarem objectius, seleccionarem estratègies basades en l’evidència i revisarem l’evolució."
    ],
    [
      "Informes psicològics clínics",
      "Quan hi ha una finalitat justificada, es pot valorar un informe clínic segons l’avaluació i la informació disponible. Un informe assistencial no equival a un peritatge independent."
    ]
  ],
  "links": [
    [
      "Primera visita",
      "/ca/primera-visita/"
    ],
    [
      "Neuropsicologia",
      "/ca/neuropsicologia/"
    ]
  ]
};
export const metadata=catalanMetadata(data);
export default function Page(){return <CatalanService data={data}/>}
