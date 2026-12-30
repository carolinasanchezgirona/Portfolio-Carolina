export const tdahPrices = { diagnostic: "450 €", extended: "600 €" };
export const teaPrices = { clinical: "550 €", extended: "750 €" };

export const rates = [
  {name:"Evaluación neuropsicológica",items:[["Focalizada","350 €"],["Ampliada","500 €"]]},
  {name:"TDAH en adultos",items:[["Diagnóstica",tdahPrices.diagnostic],["Ampliada",tdahPrices.extended]]},
  {name:"TEA en adultos",items:[["Clínica",teaPrices.clinical],["Ampliada",teaPrices.extended]]},
  {name:"Altas capacidades",items:[["Perfil intelectual","450 €"],["Ampliada","600 €"]]},
] as const;
