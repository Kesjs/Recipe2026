import { RecipeIngredient } from "./types";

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
