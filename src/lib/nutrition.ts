import { RecipeIngredient, ActivityLevel, Goal, Gender, DailyNutritionNeeds, UserNutritionProfile } from "./types";

export function calculateNutrition(recipeIngredients: RecipeIngredient[]) {
  let totalCalories = 0;
  let totalProteins = 0;
  let totalCarbs = 0;
  let totalLipids = 0;

  recipeIngredients.forEach((ri) => {
    const factor = ri.amount_grams / 100;
    totalCalories += ri.ingredients.calories_per_100g * factor;
    totalProteins += ri.ingredients.proteins * factor;
    totalCarbs += ri.ingredients.carbs * factor;
    totalLipids += ri.ingredients.lipids * factor;
  });

  return {
    calories: Math.round(totalCalories),
    proteins: Math.round(totalProteins * 10) / 10,
    carbs: Math.round(totalCarbs * 10) / 10,
    lipids: Math.round(totalLipids * 10) / 10,
  };
}

export const DEFAULT_SERVINGS = 4;

/** Valeurs d'une portion : total de la recette divisé par le nombre de portions. */
export function calculatePerServing(
  recipeIngredients: RecipeIngredient[],
  servings: number = DEFAULT_SERVINGS
) {
  const divisor = servings > 0 ? servings : DEFAULT_SERVINGS;
  const total = calculateNutrition(recipeIngredients);
  const round1 = (value: number) => Math.round(value * 10) / 10;

  return {
    calories: Math.round(total.calories / divisor),
    proteins: round1(total.proteins / divisor),
    carbs: round1(total.carbs / divisor),
    lipids: round1(total.lipids / divisor),
  };
}

/**
 * Calcul des besoins caloriques quotidiens selon la formule de Mifflin-St Jeor
 * @param profile - Profil nutritionnel de l'utilisateur
 * @returns Besoins nutritionnels quotidiens
 */
export function calculateDailyNeeds(profile: UserNutritionProfile): DailyNutritionNeeds {
  // Formule de Mifflin-St Jeor pour le métabolisme de base (BMR)
  let bmr: number;
  if (profile.gender === 'male') {
    bmr = 10 * profile.weight_kg + 6.25 * profile.height_cm - 5 * profile.age + 5;
  } else {
    bmr = 10 * profile.weight_kg + 6.25 * profile.height_cm - 5 * profile.age - 161;
  }

  // Facteurs d'activité physique
  const activityMultipliers: Record<ActivityLevel, number> = {
    sedentary: 1.2,      // Peu ou pas d'exercice
    light: 1.375,        // Exercice léger 1-3 jours/semaine
    moderate: 1.55,      // Exercice modéré 3-5 jours/semaine
    active: 1.725,       // Exercice intense 6-7 jours/semaine
    very_active: 1.9,    // Exercice très intense, travail physique
  };

  // Calories totales quotidiennes
  let dailyCalories = bmr * activityMultipliers[profile.activity_level];

  // Ajustement selon l'objectif
  if (profile.goal === 'lose_weight') {
    dailyCalories -= 500; // Déficit de 500 kcal pour perdre ~0.5kg/semaine
  } else if (profile.goal === 'gain_weight') {
    dailyCalories += 500; // Surplus de 500 kcal pour prendre ~0.5kg/semaine
  }

  // Répartition des macronutriments (en grammes)
  // 30% protéines, 40% glucides, 30% lipides
  const proteins = (dailyCalories * 0.30) / 4; // 1g protéine = 4 kcal
  const carbs = (dailyCalories * 0.40) / 4;    // 1g glucide = 4 kcal
  const lipids = (dailyCalories * 0.30) / 9;   // 1g lipide = 9 kcal

  return {
    calories: Math.round(dailyCalories),
    proteins: Math.round(proteins * 10) / 10,
    carbs: Math.round(carbs * 10) / 10,
    lipids: Math.round(lipids * 10) / 10,
  };
}

/**
 * Calcule le pourcentage des besoins quotidiens couverts par une portion
 * @param portionNutrition - Valeurs nutritionnelles d'une portion
 * @param dailyNeeds - Besoins quotidiens de l'utilisateur
 * @returns Pourcentages pour chaque macronutriment
 */
export function calculateCoveragePercentage(
  portionNutrition: { calories: number; proteins: number; carbs: number; lipids: number },
  dailyNeeds: DailyNutritionNeeds
) {
  return {
    calories: Math.round((portionNutrition.calories / dailyNeeds.calories) * 100),
    proteins: Math.round((portionNutrition.proteins / dailyNeeds.proteins) * 100),
    carbs: Math.round((portionNutrition.carbs / dailyNeeds.carbs) * 100),
    lipids: Math.round((portionNutrition.lipids / dailyNeeds.lipids) * 100),
  };
}
