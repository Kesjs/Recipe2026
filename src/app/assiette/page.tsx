"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import Navbar from "@/components/Navbar";
import { calculateNutrition, calculatePerServing, calculateCoveragePercentage } from "@/lib/nutrition";
import { useNutritionProfile } from "@/hooks/useNutritionProfile";
import type { Ingredient } from "@/lib/types";

type Values = ReturnType<typeof calculateNutrition>;
type Option = { id: string; name: string; image?: string; hint?: string; values: (size: number) => Values };
type Part = "base" | "sauce" | "side";

const BASES = ["Riz blanc cuit", "Igname", "Attiéké", "Banane plantain"];
const SIDES = ["Poulet entier", "Petits poissons", "Oeufs", "Fromage de chèvre"];
const SAUCES = /gboma|crincrin|mafé|ndolé/i;
const PARTS: { key: Part; title: string; sizes: number[]; unit: string }[] = [
  { key: "base", title: "La base", sizes: [150, 250, 350], unit: "g" },
  { key: "sauce", title: "La sauce", sizes: [0.5, 1, 1.5], unit: "portion" },
  { key: "side", title: "L’accompagnement", sizes: [60, 120, 180], unit: "g" },
];
const MACROS = [["proteins", "Protéines"], ["carbs", "Glucides"], ["lipids", "Lipides"]] as const;

const fromFood = (food: Ingredient): Option => ({
  id: food.id,
  name: food.name,
  hint: `${food.calories_per_100g} kcal / 100 g`,
  values: (grams) => calculateNutrition([{ recipe_id: "", ingredient_id: food.id, amount_grams: grams, ingredients: food }]),
});

export default function PlatePage() {
  const { dailyNeeds, loading } = useNutritionProfile();
  const [options, setOptions] = useState<Record<Part, Option[]> | null>(null);
  const [failed, setFailed] = useState(false);
  const [choice, setChoice] = useState<Record<Part, { id: string; size: number }>>({
    base: { id: "", size: 250 }, sauce: { id: "", size: 1 }, side: { id: "", size: 120 },
  });

  useEffect(() => {
    async function load() {
      const { supabase } = await import("@/lib/supabase");
      if (!supabase) return setFailed(true);
      const [foods, recipes] = await Promise.all([
        supabase.from("ingredients").select("*"),
        supabase.from("recipes").select("id,title,image_url,servings,recipe_ingredients(recipe_id,ingredient_id,amount_grams,ingredients(*))"),
      ]);
      if (foods.error || recipes.error) return setFailed(true);
      const pick = (names: string[]) => names.flatMap((n) => (foods.data as Ingredient[]).filter((f) => f.name === n).map(fromFood));
      const sauces: Option[] = (recipes.data as any[]).filter((r) => SAUCES.test(r.title)).map((r) => ({
        id: r.id,
        name: r.title,
        image: r.image_url,
        hint: `${calculatePerServing(r.recipe_ingredients, r.servings).calories} kcal / portion`,
        values: (portions) => {
          const one = calculatePerServing(r.recipe_ingredients, r.servings);
          return { calories: one.calories * portions, proteins: one.proteins * portions, carbs: one.carbs * portions, lipids: one.lipids * portions };
        },
      }));
      setOptions({ base: pick(BASES), sauce: sauces, side: pick(SIDES) });
    }
    load().catch(() => setFailed(true));
  }, []);

  const chosen = PARTS.flatMap(({ key }) => {
    const option = options?.[key].find((o) => o.id === choice[key].id);
    return option ? [{ name: option.name, values: option.values(choice[key].size) }] : [];
  });
  const total = chosen.reduce(
    (sum, c) => ({ calories: sum.calories + c.values.calories, proteins: sum.proteins + c.values.proteins, carbs: sum.carbs + c.values.carbs, lipids: sum.lipids + c.values.lipids }),
    { calories: 0, proteins: 0, carbs: 0, lipids: 0 },
  );
  const coverage = dailyNeeds ? calculateCoveragePercentage(total, dailyNeeds) : null;

  return (
    <div className="min-h-screen bg-naya-cream text-naya-text">
      <Navbar />
      <main className="mx-auto max-w-6xl px-5 pt-28 pb-20">
        <h1 className="text-4xl md:text-5xl font-bold text-naya-green">Composez votre assiette</h1>
        <p className="mt-3 max-w-xl text-lg text-naya-text/70">Une base, une sauce, un accompagnement. Voyez ce que votre repas apporte avant de le servir.</p>
        {failed && <p role="alert" className="mt-8 text-naya-terracotta">Impossible de charger les aliments. Rechargez la page.</p>}
        {!options && !failed && <p className="mt-8 text-naya-text/70">Chargement…</p>}

        {options && (
          <div className="mt-12 grid gap-12 lg:grid-cols-[1fr_22rem]">
            <div>
              {PARTS.map(({ key, title, sizes, unit }, step) => (
                <fieldset key={key} className="mb-6 rounded-naya bg-white p-5 border border-naya-green/10">
                  <legend className="sr-only">{title}</legend>
                  <h2 className="mb-4 flex items-center gap-3 text-2xl font-bold text-naya-green">
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-naya-terracotta text-base text-white font-black">{step + 1}</span>
                    {title}
                  </h2>
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {options[key].map((o) => (
                      <button key={o.id} type="button" aria-pressed={choice[key].id === o.id}
                        onClick={() => setChoice({ ...choice, [key]: { ...choice[key], id: choice[key].id === o.id ? "" : o.id } })}
                        className="overflow-hidden rounded-naya border-2 border-naya-green/10 text-left aria-pressed:border-naya-terracotta aria-pressed:bg-naya-terracotta/5 transition-colors">
                        {o.image && <Image src={o.image} alt={o.name} width={400} height={300} className="aspect-[4/3] w-full object-cover" />}
                        <span className="block p-3">
                          <span className="block font-semibold text-naya-green">{o.name}</span>
                          <span className="text-xs text-naya-text/60">{o.hint}</span>
                        </span>
                      </button>
                    ))}
                  </div>
                  {choice[key].id && (
                    <div className="mt-4 flex gap-2">
                      {sizes.map((size) => (
                        <button key={size} type="button" aria-pressed={choice[key].size === size}
                          onClick={() => setChoice({ ...choice, [key]: { ...choice[key], size } })}
                          className="border border-naya-green/30 px-4 py-2 text-sm rounded-naya aria-pressed:bg-naya-green aria-pressed:text-white transition-colors font-medium">
                          {size.toLocaleString("fr-FR")} {unit}
                        </button>
                      ))}
                    </div>
                  )}
                </fieldset>
              ))}
            </div>

            <aside aria-live="polite" className="h-fit bg-naya-green p-7 text-white rounded-naya lg:sticky lg:top-28 shadow-lg">
              <p className="text-sm opacity-90">{chosen.length ? chosen.map((c) => c.name).join(" + ") : "Votre assiette est vide"}</p>
              <p className="mt-3 text-6xl font-black">{Math.round(total.calories)} <span className="text-2xl font-normal">kcal</span></p>
              {coverage && <p className="mt-1 opacity-90">{coverage.calories} % de vos besoins du jour</p>}
              <dl className="mt-6">
                {MACROS.map(([k, label]) => (
                  <div key={k} className="flex justify-between border-t border-white/20 py-3">
                    <dt className="font-medium">{label}</dt>
                    <dd className="font-semibold">{total[k].toFixed(1)} g{coverage ? ` · ${coverage[k]} %` : ""}</dd>
                  </div>
                ))}
              </dl>
              {!loading && !dailyNeeds && (
                <Link href="/profil" className="mt-3 inline-block underline opacity-90 hover:opacity-100">Renseigner mon profil pour voir ma part des besoins</Link>
              )}
              <p className="mt-5 text-xs opacity-70">Estimation à partir de poids en grammes. Ne remplace pas un avis médical.</p>
            </aside>
          </div>
        )}
      </main>
    </div>
  );
}
