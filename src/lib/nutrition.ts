import { RecipeIngredient } from "@/lib/types";

const round1 = (n: number) => Math.round(n * 10) / 10;

/**
 * Valeurs nutritionnelles PAR PORTION :
 * somme(valeur pour 100 g × quantité en g ÷ 100) ÷ nombre de portions
 */
export function calculateNutrition(recipeIngredients: RecipeIngredient[], servings: number = 4) {
  const total = { calories: 0, proteins: 0, carbs: 0, lipids: 0 };

  for (const item of recipeIngredients) {
    if (!item.ingredients) continue;
    const factor = item.amount_grams / 100;
    total.calories += item.ingredients.calories_per_100g * factor;
    total.proteins += item.ingredients.proteins * factor;
    total.carbs += item.ingredients.carbs * factor;
    total.lipids += item.ingredients.lipids * factor;
  }

  const portions = servings > 0 ? servings : 4;
  return {
    calories: Math.round(total.calories / portions),
    proteins: round1(total.proteins / portions),
    carbs: round1(total.carbs / portions),
    lipids: round1(total.lipids / portions),
  };
}
