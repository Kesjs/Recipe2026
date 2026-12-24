import { describe, it, expect } from "vitest";
import { calculateNutrition, calculatePerServing } from "../lib/nutrition";
import type { RecipeIngredient } from "../lib/types";

const row = (grams: number, kcal: number, proteins = 0, carbs = 0, lipids = 0): RecipeIngredient => ({
  recipe_id: "r",
  ingredient_id: `i-${kcal}`,
  amount_grams: grams,
  ingredients: { id: `i-${kcal}`, name: "test", calories_per_100g: kcal, proteins, carbs, lipids },
});

// 800 g à 118 kcal/100 g + 150 g à 884 kcal/100 g
const recipe = [row(800, 118, 1.5, 28, 0.2), row(150, 884, 0, 0, 100)];

describe("calculateNutrition", () => {
  it("additionne quantité × valeur pour 100 g / 100", () => {
    expect(calculateNutrition(recipe)).toEqual({ calories: 2270, proteins: 12, carbs: 224, lipids: 151.6 });
  });

  it("renvoie zéro sans ingrédient", () => {
    expect(calculateNutrition([])).toEqual({ calories: 0, proteins: 0, carbs: 0, lipids: 0 });
  });
});

describe("calculatePerServing", () => {
  it("divise le total par le nombre de portions", () => {
    expect(calculatePerServing(recipe, 4)).toEqual({ calories: 568, proteins: 3, carbs: 56, lipids: 37.9 });
  });

  it("garde le total pour une seule portion", () => {
    expect(calculatePerServing(recipe, 1)).toEqual(calculateNutrition(recipe));
  });

  it("utilise 4 portions si la valeur est absente ou invalide", () => {
    expect(calculatePerServing(recipe).calories).toBe(568);
    expect(calculatePerServing(recipe, 0).calories).toBe(568);
  });
});
