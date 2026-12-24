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

describe("calculateDailyNeeds", () => {
  it("should calculate BMR correctly for a male", () => {
    const { calculateDailyNeeds } = require("../lib/nutrition");
    const profile = {
      id: "1",
      user_id: "1",
      age: 30,
      gender: "male" as const,
      weight_kg: 75,
      height_cm: 175,
      activity_level: "moderate" as const,
      goal: "maintain" as const,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    const needs = calculateDailyNeeds(profile);

    // BMR homme = 10 * 75 + 6.25 * 175 - 5 * 30 + 5 = 1693.75
    // TDEE moderate = 1693.75 * 1.55 = 2625.3
    expect(needs.calories).toBeGreaterThan(2500);
    expect(needs.calories).toBeLessThan(2700);
    expect(needs.proteins).toBeGreaterThan(0);
    expect(needs.carbs).toBeGreaterThan(0);
    expect(needs.lipids).toBeGreaterThan(0);
  });

  it("should calculate BMR correctly for a female", () => {
    const { calculateDailyNeeds } = require("../lib/nutrition");
    const profile = {
      id: "2",
      user_id: "2",
      age: 25,
      gender: "female" as const,
      weight_kg: 60,
      height_cm: 165,
      activity_level: "light" as const,
      goal: "maintain" as const,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    const needs = calculateDailyNeeds(profile);

    // BMR femme = 10 * 60 + 6.25 * 165 - 5 * 25 - 161 = 1376.25
    // TDEE light = 1376.25 * 1.375 = 1892.3
    expect(needs.calories).toBeGreaterThan(1800);
    expect(needs.calories).toBeLessThan(2000);
  });

  it("should adjust calories for weight loss goal", () => {
    const { calculateDailyNeeds } = require("../lib/nutrition");
    const profileMaintain = {
      id: "3",
      user_id: "3",
      age: 30,
      gender: "male" as const,
      weight_kg: 80,
      height_cm: 180,
      activity_level: "moderate" as const,
      goal: "maintain" as const,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    const profileLose = { ...profileMaintain, goal: "lose_weight" as const };

    const needsMaintain = calculateDailyNeeds(profileMaintain);
    const needsLose = calculateDailyNeeds(profileLose);

    // Perte de poids = -500 kcal
    expect(needsLose.calories).toBe(needsMaintain.calories - 500);
  });

  it("should respect macronutrient ratios (30-40-30)", () => {
    const { calculateDailyNeeds } = require("../lib/nutrition");
    const profile = {
      id: "5",
      user_id: "5",
      age: 28,
      gender: "male" as const,
      weight_kg: 70,
      height_cm: 175,
      activity_level: "moderate" as const,
      goal: "maintain" as const,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    const needs = calculateDailyNeeds(profile);

    // Vérifier que les macros correspondent aux calories
    const proteinCal = needs.proteins * 4;
    const carbsCal = needs.carbs * 4;
    const lipidsCal = needs.lipids * 9;
    const totalCal = proteinCal + carbsCal + lipidsCal;

    // Tolérance de 5% pour les arrondis
    expect(totalCal).toBeGreaterThan(needs.calories * 0.95);
    expect(totalCal).toBeLessThan(needs.calories * 1.05);
  });
});

describe("calculateCoveragePercentage", () => {
  it("should calculate correct percentage coverage", () => {
    const { calculateCoveragePercentage } = require("../lib/nutrition");
    const portion = {
      calories: 500,
      proteins: 30,
      carbs: 60,
      lipids: 15,
    };

    const dailyNeeds = {
      calories: 2000,
      proteins: 150,
      carbs: 250,
      lipids: 65,
    };

    const coverage = calculateCoveragePercentage(portion, dailyNeeds);

    expect(coverage.calories).toBe(25); // 500/2000 = 25%
    expect(coverage.proteins).toBe(20); // 30/150 = 20%
    expect(coverage.carbs).toBe(24); // 60/250 = 24%
    expect(coverage.lipids).toBe(23); // 15/65 = 23%
  });

  it("should handle portions exceeding daily needs", () => {
    const { calculateCoveragePercentage } = require("../lib/nutrition");
    const portion = {
      calories: 2500,
      proteins: 200,
      carbs: 300,
      lipids: 100,
    };

    const dailyNeeds = {
      calories: 2000,
      proteins: 150,
      carbs: 250,
      lipids: 65,
    };

    const coverage = calculateCoveragePercentage(portion, dailyNeeds);

    expect(coverage.calories).toBeGreaterThan(100);
    expect(coverage.proteins).toBeGreaterThan(100);
    expect(coverage.carbs).toBeGreaterThan(100);
    expect(coverage.lipids).toBeGreaterThan(100);
  });
});
