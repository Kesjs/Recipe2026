/**
 * Dictionnaire de mesures locales converties en grammes
 * Basé sur des moyennes standardisées et des sources de référence
 * 
 * Sources :
 * - USDA FoodData Central
 * - Tableau des équivalences culinaires (Larousse Gastronomique)
 * - Mesures béninoises traditionnelles
 */

export interface LocalMeasurement {
  name: string;
  grams: number;
  description: string;
  reference: string;
}

export const localMeasurements: Record<string, LocalMeasurement[]> = {
  // Tomates
  tomate: [
    { name: "1 petite tomate", grams: 80, description: "Tomate ronde, environ 5cm de diamètre", reference: "USDA FoodData Central" },
    { name: "1 tomate moyenne", grams: 125, description: "Tomate ronde standard", reference: "USDA FoodData Central" },
    { name: "1 grosse tomate", grams: 180, description: "Tomate beefsteak", reference: "USDA FoodData Central" },
  ],
  
  // Oignons
  oignon: [
    { name: "1 petit oignon", grams: 70, description: "Oignon jaune/rouge", reference: "USDA FoodData Central" },
    { name: "1 oignon moyen", grams: 110, description: "Oignon standard", reference: "USDA FoodData Central" },
    { name: "1 gros oignon", grams: 150, description: "Gros oignon jaune", reference: "USDA FoodData Central" },
  ],
  
  // Ail
  ail: [
    { name: "1 gousse d'ail", grams: 3, description: "Gousse moyenne", reference: "USDA FoodData Central" },
    { name: "1 cuillère à café d'ail haché", grams: 5, description: "Ail finement haché", reference: "Larousse Gastronomique" },
  ],
  
  // Cuillères et mesures volumétriques
  general: [
    { name: "1 cuillère à café (rase)", grams: 5, description: "Liquides, poudres légères", reference: "Standard international" },
    { name: "1 cuillère à soupe (rase)", grams: 15, description: "Liquides, poudres légères", reference: "Standard international" },
    { name: "1 verre à eau", grams: 200, description: "Verre standard 200ml", reference: "Mesure culinaire française" },
    { name: "1 tasse", grams: 250, description: "Tasse métrique", reference: "Mesure culinaire française" },
  ],
  
  // Bol (mesure béninoise)
  bol: [
    { name: "1 petit bol", grams: 150, description: "Bol à riz béninois", reference: "Mesure traditionnelle béninoise" },
    { name: "1 bol moyen", grams: 250, description: "Bol standard", reference: "Mesure traditionnelle béninoise" },
    { name: "1 grand bol", grams: 400, description: "Grand bol à soupe", reference: "Mesure traditionnelle béninoise" },
  ],
  
  // Riz et céréales
  riz: [
    { name: "1 tasse de riz cru", grams: 185, description: "Riz blanc non cuit", reference: "USDA FoodData Central" },
    { name: "1 tasse de riz cuit", grams: 158, description: "Riz blanc cuit", reference: "USDA FoodData Central" },
    { name: "1 bol de riz cuit", grams: 200, description: "Portion béninoise standard", reference: "Mesure traditionnelle" },
  ],
  
  // Poissons et viandes
  poisson: [
    { name: "1 filet de poisson", grams: 150, description: "Filet moyen (tilapia, carpe)", reference: "USDA FoodData Central" },
    { name: "1 morceau de poisson", grams: 100, description: "Portion standard", reference: "Mesure culinaire" },
  ],
  
  poulet: [
    { name: "1 cuisse de poulet", grams: 150, description: "Avec os", reference: "USDA FoodData Central" },
    { name: "1 blanc de poulet", grams: 180, description: "Filet sans peau", reference: "USDA FoodData Central" },
  ],
  
  // Huiles et matières grasses
  huile: [
    { name: "1 cuillère à café d'huile", grams: 5, description: "Toutes huiles végétales", reference: "Standard culinaire" },
    { name: "1 cuillère à soupe d'huile", grams: 14, description: "Toutes huiles végétales", reference: "Standard culinaire" },
  ],
};

/**
 * Recherche des mesures locales pour un ingrédient
 * @param ingredientName - Nom de l'ingrédient
 * @returns Liste des mesures disponibles ou null
 */
export function getMeasurementsForIngredient(ingredientName: string): LocalMeasurement[] | null {
  const normalized = ingredientName.toLowerCase().trim();
  
  // Recherche exacte
  if (localMeasurements[normalized]) {
    return localMeasurements[normalized];
  }
  
  // Recherche partielle (si le nom contient un mot-clé)
  for (const [key, measurements] of Object.entries(localMeasurements)) {
    if (normalized.includes(key) || key.includes(normalized)) {
      return measurements;
    }
  }
  
  // Retourner les mesures générales par défaut
  return localMeasurements.general;
}

/**
 * Convertit une mesure locale en grammes
 * @param measurementName - Nom de la mesure (ex: "1 tomate moyenne")
 * @param ingredientName - Nom de l'ingrédient
 * @returns Poids en grammes ou null si non trouvé
 */
export function convertToGrams(measurementName: string, ingredientName: string): number | null {
  const measurements = getMeasurementsForIngredient(ingredientName);
  if (!measurements) return null;
  
  const found = measurements.find(m => 
    m.name.toLowerCase() === measurementName.toLowerCase()
  );
  
  return found ? found.grams : null;
}
